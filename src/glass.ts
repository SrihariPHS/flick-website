import { gauss, liquid, quad, silk, wall } from "./shaders"

/* Draws what stands behind the page: the desktop, and the liquid glass that every panel is made of. Each section has its own
   canvas (<Scene>), which scrolls with it. In that section, [data-wall] is a stage that shows the desktop and [data-glass] is
   a piece of glass. A canvas is only drawn again when something on it has moved. */

const PAGE = [0.961, 0.965, 0.973] // --color-room

export type Glass = { press: () => void; stop: () => void }
type Target = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number }
type Scene = { canvas: HTMLCanvasElement; host: HTMLElement; out: CanvasRenderingContext2D; seen: boolean; was: string; full?: Target; a?: Target; b?: Target }

export function startGlass(still: boolean): Glass {
  const phone = matchMedia("(max-width: 759px)").matches
  const board = document.createElement("canvas")
  const gl = board.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" })
  if (!gl) throw new Error("no WebGL")

  const program = (frag: string) => {
    const p = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, quad], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader")
      gl.attachShader(p, s)
    }
    gl.bindAttribLocation(p, 0, "a")
    gl.linkProgram(p)
    const at = new Map<string, WebGLUniformLocation | null>()
    return { p, u: (name: string) => { if (!at.has(name)) at.set(name, gl.getUniformLocation(p, name)); return at.get(name)! } }
  }
  const [paint, stage, blur, glass] = [program(silk), program(wall), program(gauss), program(liquid)]
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

  const smooth = (min: number = gl.LINEAR) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  const target = (w: number, h: number): Target => {
    const tex = gl.createTexture()
    const fb = gl.createFramebuffer()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    smooth()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fb, w, h }
  }
  const free = (s: Scene) => {
    for (const t of [s.full, s.a, s.b]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb) }
    s.full = s.a = s.b = undefined
  }
  const onto = (t: Target | null, w: number, h: number) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t?.fb ?? null); gl.viewport(0, 0, w, h) }
  const use = (t: WebGLTexture, unit = 0) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t) }
  const go = () => gl.drawArrays(gl.TRIANGLES, 0, 3)

  const [aw, ah] = phone ? [1600, 1000] : [2560, 1600]
  const art = target(aw, ah)
  gl.useProgram(paint.p)
  onto(art, aw, ah)
  go()
  use(art.tex)
  gl.generateMipmap(gl.TEXTURE_2D)
  smooth(gl.LINEAR_MIPMAP_LINEAR)

  const scenes: Scene[] = [...document.querySelectorAll<HTMLCanvasElement>("canvas[data-scene]")].map((canvas) => ({ canvas, host: canvas.parentElement!, out: canvas.getContext("2d", { alpha: false })!, seen: false, was: "" }))

  // Flick itself, on the first screen: one clear drop that keeps near your pointer, a little behind it and never on top of it.
  const lens = { x: 0, y: 0, set: false }
  const mouse = { x: -1, y: -1 }
  let pressed = 9
  let whole = still ? 1 : 0
  /** Less detail if this computer can't keep up. */
  let detail = Math.min(devicePixelRatio, phone ? 2 : innerWidth > 1800 ? 1.5 : 2)

  const draw = (s: Scene, dt: number) => {
    const r = s.host.getBoundingClientRect()
    if (!r.width) return
    const px = Math.min(detail, Math.sqrt(6e6 / (r.width * r.height)))
    const [w, h] = [Math.round(r.width * px), Math.round(r.height * px)]
    const at: number[] = [], how: number[] = []
    const throwOut = pressed < 0.12 ? 0 : Math.exp(-(pressed - 0.12) * 2.2) * Math.sin(Math.min(1, (pressed - 0.12) / 0.22) * 1.57)
    const down = pressed < 0.16 ? pressed / 0.16 : Math.exp(-(pressed - 0.16) * 3.6)

    s.host.querySelectorAll<HTMLElement>("[data-wall]").forEach((el) => {
      const b = el.getBoundingClientRect()
      const [x, y, zoom] = el.dataset.wall!.split(" ").map(Number)
      at.push((b.left + b.width / 2 - r.left) * px, (b.top + b.height / 2 - r.top) * px, (b.width / 2) * px, (b.height / 2) * px)
      how.push(x, y, zoom, parseFloat(getComputedStyle(el).borderTopLeftRadius) * px)
    })

    const box: number[] = [], opt: number[] = []
    const groups = new Map<string, number>()
    const panes = [...s.host.querySelectorAll<HTMLElement>("[data-glass]"), ...(s.host.id ? document.querySelectorAll<HTMLElement>(`[data-glass-in="${s.host.id}"]`) : [])]
    const add = (b: { left: number; top: number; width: number; height: number }, round: number, group: number, frost: number, white: number) => {
      if (b.width < 2 || b.height < 2 || box.length >= 56 || b.top > r.bottom || b.top + b.height < r.top) return
      box.push((b.left + b.width / 2 - r.left) * px, (b.top + b.height / 2 - r.top) * px, (b.width / 2) * px, (b.height / 2) * px)
      opt.push(Math.min(round, b.width / 2, b.height / 2) * px, group, frost, white)
    }
    const list = panes.map((el) => ({ el, name: el.dataset.glass || el.dataset.group || "" }))
    list.sort((a, b) => a.name.localeCompare(b.name)) // the ones that run together have to be next to each other
    for (const { el, name } of list) {
      if (name && !groups.has(name)) groups.set(name, groups.size + 1)
      const b = el.getBoundingClientRect()
      const scale = el.offsetWidth ? b.width / el.offsetWidth : 1
      const round = getComputedStyle(el).borderTopLeftRadius // a share of the width while motion is stretching it
      add(b, round.includes("%") ? (parseFloat(round) / 100) * b.width : parseFloat(round) * scale, name ? groups.get(name)! : 0, 1, Number(el.dataset.white ?? 0.5))
    }
    const home = s.host.matches("[data-drop-room]") ? s.host : null
    const drop = home?.querySelector<HTMLElement>("[data-drop]")
    const rest = home?.querySelector<HTMLElement>("[data-drop-rest]")
    if (home && drop && rest) {
      const b = home.getBoundingClientRect()
      const q = rest.getBoundingClientRect()
      const size = (phone ? 30 : 38) * (1 - 0.16 * down + 0.12 * throwOut) * whole
      // Only beside the letter: over the headline or the buttons it would be in the way.
      const desk = rest.closest("[data-desk]")!.getBoundingClientRect()
      const over = !still && !phone && mouse.x > desk.left && mouse.x < desk.right && mouse.y > desk.top && mouse.y < desk.bottom
      const to = over ? { x: Math.min(b.width - 60, mouse.x - b.left + 74), y: Math.min(b.height - 60, mouse.y - b.top + 58) } : { x: q.left + q.width / 2 - b.left, y: q.top + q.height / 2 - b.top }
      if (!lens.set) Object.assign(lens, to, { set: true })
      const k = Math.min(1, dt * 2.1)
      lens.x += (to.x - lens.x) * k
      lens.y += (to.y - lens.y) * k
      drop.style.transform = `translate(${lens.x.toFixed(2)}px, ${lens.y.toFixed(2)}px) scale(${(whole * (1 - 0.14 * down)).toFixed(3)})`
      add({ left: b.left + lens.x - size, top: b.top + lens.y - size, width: size * 2, height: size * 2 }, size, 0, 0, 0.1)
    }

    // Nothing has moved: leave the picture as it is.
    const now = [w, h, ...at.map((v) => v.toFixed(1)), ...box.map((v) => v.toFixed(1)), ...opt.map((v) => v.toFixed(2))].join()
    if (now === s.was) return
    s.was = now

    if (s.full?.w !== w || s.full.h !== h) {
      free(s)
      s.full = target(w, h)
      const small = [Math.max(1, Math.round(r.width / 3)), Math.max(1, Math.round(r.height / 3))] as const
      s.a = target(...small)
      s.b = target(...small)
      s.canvas.width = w
      s.canvas.height = h
    }
    if (board.width < w || board.height < h) { board.width = Math.max(board.width, w); board.height = Math.max(board.height, h) }

    gl.useProgram(stage.p)
    onto(s.full, w, h)
    use(art.tex)
    gl.uniform2f(stage.u("res"), w, h)
    gl.uniform3fv(stage.u("page"), PAGE)
    gl.uniform1i(stage.u("n"), at.length / 4)
    if (at.length) { gl.uniform4fv(stage.u("box"), at); gl.uniform4fv(stage.u("crop"), how) }
    go()

    gl.useProgram(blur.p)
    const { w: sw, h: sh } = s.a!
    gl.uniform1f(blur.u("sigma"), 8)
    for (const [from, to, x, y] of [[s.full, s.a, 1 / sw, 0], [s.a, s.b, 0, 1 / sh]] as [Target, Target, number, number][]) {
      onto(to, sw, sh)
      use(from.tex)
      gl.uniform2f(blur.u("dir"), x, y)
      go()
    }

    gl.useProgram(glass.p)
    // The board can be bigger than this scene; it is drawn in the corner that is copied below.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, board.height - h, w, h)
    use(s.full.tex, 0)
    use(s.b!.tex, 1)
    gl.uniform1i(glass.u("sharp"), 0)
    gl.uniform1i(glass.u("soft"), 1)
    gl.uniform2f(glass.u("res"), w, h)
    gl.uniform1f(glass.u("px"), px)
    gl.uniform1i(glass.u("n"), box.length / 4)
    if (box.length) { gl.uniform4fv(glass.u("box"), box); gl.uniform4fv(glass.u("how"), opt) }
    go()
    s.out.drawImage(board, 0, 0, w, h, 0, 0, w, h)
  }

  let raf = 0
  let last = performance.now()
  let slow = 0
  const frame = (t: number) => {
    const gap = t - last
    const dt = Math.min(0.05, gap / 1000)
    last = t
    pressed += dt
    if (whole < 1) whole = Math.min(1, whole + (1 - whole) * dt * 1.7 + dt * 0.02)
    slow = Math.max(0, slow + (gap > 24 && gap < 200 ? 1 : -0.5))
    if (slow > 30 && detail > 1) { detail = Math.max(1, detail * 0.8); slow = 0 }
    for (const s of scenes) if (s.seen) draw(s, dt)
  }
  const loop = (t: number) => { raf = requestAnimationFrame(loop); frame(t) }
  const wake = () => { cancelAnimationFrame(raf); last = performance.now(); if (!document.hidden) raf = requestAnimationFrame(loop) }

  const io = new IntersectionObserver((all) => all.forEach((e) => {
    const s = scenes.find((x) => x.host === e.target)!
    s.seen = e.isIntersecting
    if (!s.seen) { free(s); s.was = "" }
  }), { rootMargin: "120px 0px" })
  scenes.forEach((s) => io.observe(s.host))
  const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY } }
  addEventListener("pointermove", onMove, { passive: true })
  document.addEventListener("visibilitychange", wake)
  document.documentElement.classList.add("liquid")
  wake()
  return {
    press: () => { if (!still) pressed = 0 },
    stop: () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      removeEventListener("pointermove", onMove)
      document.removeEventListener("visibilitychange", wake)
      document.documentElement.classList.remove("liquid")
      scenes.forEach(free)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}
