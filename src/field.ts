import * as THREE from "three"
import { page } from "./page"
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js"

/* Everything behind the page, on one canvas: a dark room that never moves, and Flick's mark in thick glass, which is the light in it. */

export type Tone = "blue" | "red" | "green" | "night"
const tones: Record<Tone, [string, string, string, string]> = {
  blue: ["#030917", "#0a2c86", "#1f7bf2", "#8fdcff"],
  red: ["#120306", "#6d0d1c", "#e0323a", "#ffc0a6"],
  green: ["#02100c", "#064a38", "#12a474", "#b4f5cf"],
  night: ["#020409", "#0f1a3c", "#3f5fae", "#c4d6ff"],
}

const frag = `
uniform vec2 res, at; uniform float power; uniform vec3 c0, c1, c2, c3;
varying vec2 vUv;
float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  float asp=res.x/res.y;
  vec2 q=(vUv-at)*vec2(asp,1.); float d=length(q);
  // Light leaves the glass in soft shafts that fade into the room.
  float a=atan(q.y,q.x);
  float shaft=.72+.5*n(vec2(a*2.6,1.))*smoothstep(.12,.6,d)+.16*n(vec2(a*9.,4.))*smoothstep(.2,.7,d);
  vec3 col=c0;
  // Two lights that belong to the room: low on the left, high on the right.
  col=mix(col,c1,.55*exp(-pow(length((vUv-vec2(-.05,-.12))*vec2(asp*.62,1.))*1.5,2.)));
  col=mix(col,c1,.42*exp(-pow(length((vUv-vec2(1.05,1.1))*vec2(asp*.7,1.))*1.7,2.)));
  col=mix(col,c1,clamp(exp(-d*d*1.9)*shaft*power,0.,1.));
  col=mix(col,c2,clamp(exp(-d*d*6.5)*shaft*power*.95,0.,1.));
  col=mix(col,c3,clamp(exp(-d*d*30.)*power*.7,0.,1.));
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(h(floor(vUv*res))-.5)/110.;
}`

/** The mark from Flick's icon (Icon.swift), on the same 1024 grid. */
function pointer() {
  const s = new THREE.Shape()
  s.moveTo(475, 537)
  s.bezierCurveTo(474, 565, 501, 575, 521, 556)
  s.lineTo(681, 404)
  s.bezierCurveTo(701, 385, 692, 364, 667, 361)
  s.lineTo(623, 356)
  s.bezierCurveTo(615, 355, 611, 352, 614, 345)
  s.lineTo(647, 269)
  s.bezierCurveTo(666, 223, 598, 194, 578, 240)
  s.lineTo(546, 317)
  s.bezierCurveTo(543, 324, 540, 325, 534, 319)
  s.lineTo(500, 289)
  s.bezierCurveTo(480, 271, 456, 284, 458, 311)
  s.closePath()
  return s
}
function ray() {
  const s = new THREE.Shape()
  s.absarc(140 + 24.5, 0, 24.5, Math.PI / 2, (Math.PI * 3) / 2, false)
  s.absarc(255 - 24.5, 0, 24.5, -Math.PI / 2, Math.PI / 2, false)
  s.closePath()
  return s
}

/** What the glass reflects: a blue room with a few long white lights in it. */
function studio() {
  const room = new THREE.Scene()
  room.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec3 d;void main(){float k=smoothstep(-.9,.9,d.y);gl_FragColor=vec4(mix(vec3(.004,.02,.09),vec3(.05,.22,.62),k),1.);}",
  })))
  const light = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    room.add(m)
  }
  light(-7, 9, 6, 9, 2.2, 9)
  light(10, 4, 5, 1.4, 11, 6)
  light(-11, -1, 3, 1, 9, 4)
  light(2, -10, 4, 9, 1, 2.5)
  light(0, 6, -10, 14, 4, 3)
  return room
}

export type Field = { tone: (t: Tone) => void; press: () => void; stop: () => void }

export function startField(canvas: HTMLCanvasElement, still: boolean): Field {
  const phone = matchMedia("(max-width: 759px)").matches
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
  renderer.toneMapping = THREE.NoToneMapping
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60)
  camera.position.z = 12

  const now = tones.blue.map((c) => new THREE.Color(c))
  let goal = tones.blue.map((c) => new THREE.Color(c))
  const uniforms = {
    res: { value: new THREE.Vector2(1, 1) }, at: { value: new THREE.Vector2(0.74, 0.55) }, power: { value: 1 },
    c0: { value: now[0] }, c1: { value: now[1] }, c2: { value: now[2] }, c3: { value: now[3] },
  }
  // Drawn as an ordinary far plane, so the glass in front has something to bend.
  const back = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShaderMaterial({ uniforms, fragmentShader: frag, vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", depthWrite: false }),
  )
  back.position.z = -8
  scene.add(back)

  const pm = new THREE.PMREMGenerator(renderer)
  const env = pm.fromScene(studio(), 0.02).texture
  scene.environment = env
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#f2fbff", transmission: 1, roughness: 0.025, thickness: 1.9, ior: 1.46, dispersion: phone ? 0 : 2.2,
    attenuationColor: now[2], attenuationDistance: 2.6, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25,
  })
  // A second, frosted mark inside the clear one. It carries the light, and the shell bends it.
  const core = new THREE.MeshPhysicalMaterial({ color: "#eaf8ff", emissive: now[2], emissiveIntensity: 0.55, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, envMapIntensity: 0.9 })
  const K = 1 / 118
  const solid = (s: THREE.Shape, x: number, y: number, inner = false) => {
    const g = new THREE.ExtrudeGeometry(s, inner
      ? { depth: 12, bevelThickness: 13, bevelSize: 12, bevelOffset: -25, bevelSegments: phone ? 5 : 10, curveSegments: 20 }
      : { depth: 44, bevelThickness: 32, bevelSize: 21, bevelOffset: -8, bevelSegments: phone ? 8 : 18, curveSegments: phone ? 14 : 30 })
    g.translate(-x, -y, inner ? -6 : -22)
    g.scale(K, K, K)
    return toCreasedNormals(g, 0.5)
  }
  const mark = new THREE.Group()
  const piece = (s: THREE.Shape, x: number, y: number) => {
    const g = new THREE.Group()
    g.add(new THREE.Mesh(solid(s, x, y), glass), new THREE.Mesh(solid(s, x, y, true), core))
    mark.add(g)
    return g
  }
  const arrow = piece(pointer(), 495, 553)
  const rays = [0, 1, 2, 3, 4, 5].map((i) => {
    const m = piece(ray(), 0, 0)
    m.rotation.z = (i * Math.PI) / 4
    return m
  })
  // Where each ray floats before the mark comes together: further out, nearer or deeper, and turned.
  const loose = [[0.35, 1.5, 0.5, -0.5], [0.5, -1.9, -0.5, 0.6], [0.1, 1.0, 0.7, 0.3], [0.55, -1.2, -0.4, -0.7], [0.15, 2.0, 0.5, 0.5], [0.4, -0.7, -0.7, 0.4]]
  scene.add(mark)
  const key = new THREE.DirectionalLight("#ffffff", 3)
  key.position.set(-4, 6, 8)
  const rim = new THREE.DirectionalLight("#9fdcff", 4)
  rim.position.set(6, -3, -4)
  scene.add(key, rim)

  let w = 0
  let h = 0
  const size = () => {
    const r = canvas.getBoundingClientRect()
    w = r.width
    h = r.height
    renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : w > 1800 ? 1.25 : 1.6))
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    const tall = 2 * Math.tan((14 * Math.PI) / 180) * 20
    back.scale.set(tall * camera.aspect, tall, 1)
    uniforms.res.value.set(w, h)
  }

  const at = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return
    at.x = (e.clientX / w - 0.5) * 2
    at.y = (e.clientY / h - 0.5) * 2
  }
  let shown = scrollY / innerHeight
  let clock = 20
  let pressed = still ? 9 : -0.55
  let through = shown > 0.5
  let settled = 0
  const spot = new THREE.Vector3()

  const smooth = (v: number, a: number, b: number) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  /** Draws a frame, and says whether anything in it is still moving. */
  const draw = (dt: number) => {
    clock += dt
    const to = Math.min(1.3, scrollY / h)
    shown = still ? to : shown + (to - shown) * Math.min(1, dt * 3.2)
    let turning = 0
    now.forEach((c, i) => { turning += Math.abs(c.r - goal[i].r) + Math.abs(c.g - goal[i].g) + Math.abs(c.b - goal[i].b); c.lerp(goal[i], still ? 1 : Math.min(1, dt * 3.2)) })

    lean.x += (at.x - lean.x) * Math.min(1, dt * 2.6)
    lean.y += (at.y - lean.y) * Math.min(1, dt * 2.6)
    // Scrolling puts the mark together in the middle. It clicks once, and then the page goes through it.
    if (!still && shown > 0.5 !== through) { through = !through; if (through) pressed = 0 }
    pressed += dt
    const down = pressed < 0 ? 0 : pressed < 0.12 ? pressed / 0.12 : Math.exp(-(pressed - 0.12) * 5)
    const out = pressed < 0.1 ? 0 : Math.exp(-(pressed - 0.1) * 2.8) * Math.sin(Math.min(1, (pressed - 0.1) / 0.14) * 1.57)
    const born = drawnOnce ? 1 : smooth(pressed, -0.5, 0.5)
    if (pressed > 0.6) drawnOnce = true

    const view = 2 * Math.tan((14 * Math.PI) / 180) * 12
    const wide = view * camera.aspect
    const fit = phone ? Math.min(0.46, wide / 7) : Math.min(0.94, wide / 11)
    // Its second place, above Get Flick, is an ordinary box in the page that it stays inside.
    const perch = page.perch?.getBoundingClientRect()
    const low = !!perch && perch.bottom > -h * 0.3 && perch.top < h * 1.3
    const mid = low ? 1 : smooth(shown, 0.03, 0.46)
    const fly = still || low ? 0 : smooth(shown, 0.58, 1.04)
    const sway = Math.sin(clock * 0.6)
    if (low) {
      const s = ((perch.height / h) * view) / 5.1
      mark.position.set(((perch.left + perch.width / 2) / w - 0.5) * wide, (0.5 - (perch.top + perch.height / 2) / h) * view + s * 0.55, 0)
      mark.scale.setScalar(s * (1 - down * 0.08))
      mark.rotation.set(0.1 + lean.y * 0.3 + down * 0.14, -0.3 + lean.x * 0.55 + sway * 0.05, 0)
    } else {
      const home = { x: wide * (phone ? 0.17 : 0.245), y: view * (phone ? 0.27 : 0.07) }
      mark.position.set(home.x * (1 - mid) - 0.1 * mid, home.y * (1 - mid) + 0.4 * mid + 0.7 * fly + sway * 0.06 * (1 - mid), fly * fly * 12.4)
      mark.scale.setScalar(fit * (0.72 + 0.28 * born) * (1 + mid * 0.12) * (1 - down * 0.08))
      mark.rotation.set((0.2 * (1 - mid) + lean.y * 0.24) * (1 - fly) + down * 0.12, (-0.62 * (1 - mid) + lean.x * 0.34 + sway * 0.05) * (1 - fly) + (1 - born) * -1.1, 0.06 * (1 - mid) - mid * 0.04)
    }
    mark.visible = low || (still ? shown < 0.5 : shown < 1.03)
    const apart = still ? 0.6 * (1 - mid) : 1 - mid
    rays.forEach((r, i) => {
      const [far, z, rx, ry] = loose[i]
      const d = far * apart * 1.5 + out * 0.44 + fly * 1.2 - (1 - born) * 1.2
      const bob = Math.sin(clock * 0.7 + i * 1.7) * 0.07 * apart
      r.position.set(Math.cos(r.rotation.z) * d, Math.sin(r.rotation.z) * d + bob, z * apart * born)
      r.rotation.x = rx * apart
      r.rotation.y = ry * apart
    })
    arrow.position.z = apart * 0.5 - down * 0.35
    core.emissiveIntensity = 0.5 + down * 0.9 + out * 0.5

    spot.copy(mark.position)
    spot.y -= 0.35 * mark.scale.x
    spot.project(camera)
    uniforms.at.value.set(spot.x * 0.5 + 0.5, spot.y * 0.5 + 0.5)
    uniforms.power.value = (low ? 0.62 : 1 - smooth(shown, 0.62, 1.1) * 0.94) * (0.35 + 0.65 * born) * (1 + down * 0.35 + out * 0.2)
    renderer.render(scene, camera)
    settled = mark.visible || turning > 0.004 ? 0 : settled + 1
  }
  let drawnOnce = still

  let raf = 0
  let last = performance.now()
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop)
    // Below the first screen only the slow streaks are left, and thirty frames a second is plenty for those.
    // With the mark away nothing here moves, so nothing is drawn.
    const box = page.perch?.getBoundingClientRect()
    if (settled > 2 && scrollY > h * 1.05 && !(box && box.top < h * 1.3)) return void (last = t)
    draw(Math.min(0.06, (t - last) / 1000))
    last = t
  }
  const wake = () => {
    cancelAnimationFrame(raf)
    last = performance.now()
    if (still) draw(0.016)
    else if (!document.hidden) raf = requestAnimationFrame(loop)
  }
  const onSize = () => {
    size()
    settled = 0
    draw(0.001)
  }
  const onScroll = () => {
    if (!still) return
    draw(0.016)
  }
  size()
  wake()
  const ro = new ResizeObserver(onSize)
  ro.observe(canvas)
  addEventListener("pointermove", onMove, { passive: true })
  addEventListener("scroll", onScroll, { passive: true })
  document.addEventListener("visibilitychange", wake)
  return {
    tone: (t) => {
      goal = tones[t].map((c) => new THREE.Color(c))
      settled = 0
      if (still) draw(0.016)
    },
    press: () => { if (!still) pressed = 0 },
    stop: () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      removeEventListener("pointermove", onMove)
      removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", wake)
      env.dispose()
      pm.dispose()
      renderer.dispose()
    },
  }
}
