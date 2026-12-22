import * as THREE from "three"
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js"

/* Everything behind the page, on one canvas: light streaking past, and Flick's mark as a thick piece of glass that bends it. */

export type Tone = "blue" | "red" | "green" | "night"
const tones: Record<Tone, [string, string, string, string]> = {
  blue: ["#0a3a9f", "#1766d8", "#35b2f7", "#d3f1ff"],
  red: ["#7d0f1e", "#c9252f", "#ff7a62", "#ffe1d4"],
  green: ["#054a3a", "#0a7a58", "#4fd08f", "#dcffe6"],
  night: ["#030817", "#0b1a3d", "#24478f", "#8fb6f5"],
}

const frag = `
uniform vec2 res; uniform float t, calm; uniform vec3 c0, c1, c2, c3;
varying vec2 vUv;
float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec2 p=(vUv-.5)*vec2(res.x/res.y,1.);
  float a=.56; p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  float bend=n(p*vec2(.9,1.3)+vec2(t*.03,2.))-.5;
  p.y+=bend*.34;
  float broad=n(p*vec2(.75,2.3)+vec2(-t*.07,1.));
  float mid=n(p*vec2(1.0,8.)+vec2(-t*.13,7.));
  float fine=n(p*vec2(1.5,31.)+vec2(-t*.24,3.));
  float hair=n(p*vec2(2.4,120.)+vec2(-t*.34,9.));
  float v=broad*.62+mid*.27+fine*.1+hair*.04;
  vec3 col=mix(c0,c1,smoothstep(.22,.5,v));
  col=mix(col,c2,smoothstep(.47,.74,v)*(1.-calm*.72));
  float glint=smoothstep(.62,.86,broad*.55+fine*.3+mid*.3);
  col=mix(col,c3,glint*(.62-calm*.55));
  // Text sits on the left of the first screen and over the middle after it.
  col=mix(col,c0,(1.-smoothstep(.0,.62,vUv.x))*.42*(1.-calm)+calm*.26);
  col+=(h(vUv*res+t)-.5)*.018;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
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
    fragmentShader: "varying vec3 d;void main(){float k=smoothstep(-.9,.9,d.y);gl_FragColor=vec4(mix(vec3(.02,.12,.5),vec3(.32,.72,1.),k),1.);}",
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
    res: { value: new THREE.Vector2(1, 1) }, t: { value: 20 }, calm: { value: 0 },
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
    color: "#eaf8ff", transmission: 1, roughness: 0.04, thickness: 2.1, ior: 1.42, dispersion: phone ? 0 : 0.8,
    attenuationColor: now[2], attenuationDistance: 3.4, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.15,
  })
  const K = 1 / 118
  const solid = (s: THREE.Shape, x: number, y: number) => {
    const g = new THREE.ExtrudeGeometry(s, { depth: 34, bevelThickness: 26, bevelSize: 17, bevelOffset: -9, bevelSegments: phone ? 7 : 14, curveSegments: phone ? 14 : 28 })
    g.translate(-x, -y, -17)
    g.scale(K, K, K)
    return toCreasedNormals(g, 0.5)
  }
  const mark = new THREE.Group()
  const arrow = new THREE.Mesh(solid(pointer(), 495, 553), glass)
  mark.add(arrow)
  const raySolid = solid(ray(), 0, 0)
  const rays = [0, 1, 2, 3, 4, 5].map((i) => {
    const m = new THREE.Mesh(raySolid, glass)
    m.rotation.z = (i * Math.PI) / 4
    mark.add(m)
    return m
  })
  scene.add(mark)
  const key = new THREE.DirectionalLight("#ffffff", 2.4)
  key.position.set(-4, 6, 8)
  scene.add(key)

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
  let calm = shown > 0.6 ? 1 : 0
  let since = 0
  let clock = 20
  let pressed = still ? 9 : -0.55
  let through = shown > 0.42

  const smooth = (v: number, a: number, b: number) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
    return k * k * (3 - 2 * k)
  }
  const draw = (dt: number) => {
    // The streaks drift by themselves, very slowly. Scrolling never moves them.
    clock += dt
    uniforms.t.value = 20 + clock * 0.38
    const to = Math.min(1.3, scrollY / h)
    shown = still ? to : shown + (to - shown) * Math.min(1, dt * 3.4)
    calm += ((to > 0.6 ? 1 : 0) - calm) * (still ? 1 : Math.min(1, dt * 1.6))
    uniforms.calm.value = calm
    now.forEach((c, i) => c.lerp(goal[i], still ? 1 : Math.min(1, dt * 3.2)))

    lean.x += (at.x - lean.x) * Math.min(1, dt * 3)
    lean.y += (at.y - lean.y) * Math.min(1, dt * 3)
    // Scrolling brings the glass to the middle, where it presses once, and then the page goes through it.
    if (!still && shown > 0.42 !== through) { through = !through; if (through) pressed = 0 }
    pressed += dt
    // A press: down quickly, up slowly, and the rays jump out as it lands.
    const down = pressed < 0 ? 0 : pressed < 0.11 ? pressed / 0.11 : Math.exp(-(pressed - 0.11) * 7)
    const out = pressed < 0.09 ? 0 : Math.exp(-(pressed - 0.09) * 3.4) * Math.sin(Math.min(1, (pressed - 0.09) / 0.12) * 1.57)
    const born = pressed < 0.09 && !drawnOnce ? 0 : 1
    if (pressed > 0.09) drawnOnce = true

    const view = 2 * Math.tan((14 * Math.PI) / 180) * 12
    const wide = view * camera.aspect
    const fit = phone ? Math.min(0.5, wide / 6.4) : Math.min(0.98, wide / 10.6)
    const mid = smooth(shown, 0.04, 0.5)
    const fly = still ? 0 : smooth(shown, 0.5, 1.02)
    const home = { x: wide * (phone ? 0.2 : 0.25), y: view * (phone ? 0.27 : 0.055) }
    mark.position.set(home.x * (1 - mid) - 0.1 * mid, home.y * (1 - mid) + (0.35 * mid + 0.75 * fly) + Math.sin(clock * 0.7) * 0.05 * (1 - mid), fly * fly * 12.4)
    mark.scale.setScalar(fit * (1 + mid * 0.16) * (1 - down * 0.07))
    mark.rotation.set(-0.12 * (1 - mid) + lean.y * 0.2 * (1 - fly) + down * 0.1, (-0.34 + Math.sin(clock * 0.45) * 0.05) * (1 - mid) + mid * (1 - fly) * 0.16 + lean.x * 0.3 * (1 - fly), 0.02 - mid * 0.1)
    mark.visible = still ? shown < 0.5 : shown < 1.01
    rays.forEach((r) => {
      const d = born ? out * 0.42 + fly * 1.1 : -0.9
      r.position.set(Math.cos(r.rotation.z) * d, Math.sin(r.rotation.z) * d, 0)
      r.scale.setScalar(born ? 1 : 0.001)
    })
    renderer.render(scene, camera)
  }
  let drawnOnce = still

  let raf = 0
  let last = performance.now()
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop)
    // Below the first screen only the slow streaks are left, and thirty frames a second is plenty for those.
    if (!mark.visible && scrollY > h * 1.01 && t - since < 32) return
    since = t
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
