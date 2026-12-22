import { gauss, liquid, quad, silk, wall } from "./shaders"

/* Draws what stands behind the page: the desktop, and the liquid glass that every panel is made of. Each section has its own
   canvas (<Scene>), which scrolls with it. In that section, [data-wall] is a stage that shows the desktop and [data-glass] is
   a piece of glass. A canvas is only drawn again when something on it has moved. */

const PAGE = [0.937, 0.945, 0.957] // --color-room

export type Glass = { stop: () => void }
type Target = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number }
type Scene = { canvas: HTMLCanvasElement; host: HTMLElement; out: CanvasRenderingContext2D; seen: boolean; was: string; full?: Target; a?: Target; b?: Target }

export function startGlass(): Glass {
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

  /** Less detail if this computer can't keep up. */
  let detail = Math.min(devicePixelRatio, phone ? 2 : innerWidth > 1800 ? 1.5 : 2)

  const draw = (s: Scene) => {
    const r = s.host.getBoundingClientRect()
    if (!r.width) return
    const px = Math.min(detail, Math.sqrt(6e6 / (r.width * r.height)))
    const [w, h] = [Math.round(r.width * px), Math.round(r.height * px)]
    const at: number[] = [], how: number[] = []

    s.host.querySelectorAll<HTMLElement>("[data-wall]").forEach((el) => {
      const b = el.getBoundingClientRect()
      const [x, y, zoom] = el.dataset.wall!.split(" ").map(Number)
      at.push((b.left + b.width / 2 - r.left) * px, (b.top + b.height / 2 - r.top) * px, (b.width / 2) * px, (b.height / 2) * px)
      how.push(x, y, zoom, parseFloat(getComputedStyle(el).borderTopLeftRadius) * px)
    })

    const box: number[] = [], opt: number[] = []
    for (const el of s.host.querySelectorAll<HTMLElement>("[data-glass]")) {
      const b = el.getBoundingClientRect()
      if (b.width < 2 || b.height < 2 || box.length >= 56 || b.top > r.bottom || b.bottom < r.top) continue
      const scale = el.offsetWidth ? b.width / el.offsetWidth : 1
      const css = getComputedStyle(el).borderTopLeftRadius // a share of the width while motion is stretching it
      const round = css.includes("%") ? (parseFloat(css) / 100) * b.width : parseFloat(css) * scale
      box.push((b.left + b.width / 2 - r.left) * px, (b.top + b.height / 2 - r.top) * px, (b.width / 2) * px, (b.height / 2) * px)
      opt.push(Math.min(round, b.width / 2, b.height / 2) * px, Number(el.dataset.white ?? 0.5))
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
    if (box.length) { gl.uniform4fv(glass.u("box"), box); gl.uniform2fv(glass.u("how"), opt) }
    go()
    s.out.drawImage(board, 0, 0, w, h, 0, 0, w, h)
  }

  let raf = 0
  let last = performance.now()
  let slow = 0
  const frame = (t: number) => {
    const gap = t - last
    last = t
    slow = Math.max(0, slow + (gap > 24 && gap < 200 ? 1 : -0.5))
    if (slow > 30 && detail > 1) { detail = Math.max(1, detail * 0.8); slow = 0 }
    for (const s of scenes) if (s.seen) draw(s)
  }
  const loop = (t: number) => { raf = requestAnimationFrame(loop); frame(t) }
  const wake = () => { cancelAnimationFrame(raf); last = performance.now(); if (!document.hidden) raf = requestAnimationFrame(loop) }

  const io = new IntersectionObserver((all) => all.forEach((e) => {
    const s = scenes.find((x) => x.host === e.target)!
    s.seen = e.isIntersecting
    if (!s.seen) { free(s); s.was = "" }
  }), { rootMargin: "120px 0px" })
  scenes.forEach((s) => io.observe(s.host))
  document.addEventListener("visibilitychange", wake)
  document.documentElement.classList.add("liquid")
  wake()
  return {
    stop: () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", wake)
      document.documentElement.classList.remove("liquid")
      scenes.forEach(free)
      gl.getExtension("WEBGL_lose_context")?.loseContext()
    },
  }
}
