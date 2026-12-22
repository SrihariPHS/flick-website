import { quad, silk, sky, wall } from "./shaders"

/* Draws what stands behind the page: the sky, and the desktop in each [data-wall]. Each section has its own canvas (<Scene>), which
   scrolls with it, and is only drawn again when something on it has moved. The glass in front is plain CSS blur. */

/** The sky from the top of the page to the bottom: ice, a breath lighter through the middle, and a little deeper at the end. index.css has the same. */
export const day = ["#eef9ff", "#e8f6fe", "#ebf8fd", "#f1f9fc", "#f5fafc", "#f2f8fc", "#eaf6fd", "#def3fe"]
const rgb = day.flatMap((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255))

export type Glass = { stop: () => void }
type Target = { tex: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number }
type Scene = { canvas: HTMLCanvasElement; host: HTMLElement; out: CanvasRenderingContext2D; seen: boolean; was: string; sky?: string; air?: Target }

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
  const [paint, stage, air] = [program(silk), program(wall), program(sky)]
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
  const target = (w: number, h: number, fine = false): Target => {
    const tex = gl.createTexture()
    const fb = gl.createFramebuffer()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, fine ? gl.RGB10_A2 : gl.RGBA8, w, h, 0, gl.RGBA, fine ? gl.UNSIGNED_INT_2_10_10_10_REV : gl.UNSIGNED_BYTE, null)
    smooth()
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    return { tex, fb, w, h }
  }
  const free = (s: Scene) => {
    for (const t of [s.air]) if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb) }
    s.air = undefined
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

  // The sky keeps its place when a question opens and the page grows, so the colours don't slide.
  let tall = 1, wide = 0
  const measure = () => { if (innerWidth !== wide) { wide = innerWidth; tall = document.documentElement.scrollHeight } }

  const draw = (s: Scene) => {
    const r = s.host.getBoundingClientRect()
    if (!r.width) return
    const px = Math.min(detail, Math.sqrt(6e6 / (r.width * r.height)))
    const [w, h] = [Math.round(r.width * px), Math.round(r.height * px)]
    const from = r.top + scrollY
    const at: number[] = [], how: number[] = []

    s.host.querySelectorAll<HTMLElement>("[data-wall]").forEach((el) => {
      const b = el.getBoundingClientRect()
      const [x, y, zoom] = el.dataset.wall!.split(" ").map(Number)
      at.push((b.left + b.width / 2 - r.left) * px, (b.top + b.height / 2 - r.top) * px, (b.width / 2) * px, (b.height / 2) * px)
      how.push(x, y, zoom, parseFloat(getComputedStyle(el).borderTopLeftRadius) * px)
    })

    // Nothing has moved: leave the picture as it is.
    const now = [w, h, Math.round(from), tall, ...at.map((v) => v.toFixed(1))].join()
    if (now === s.was) return
    s.was = now

    if (!s.air || s.canvas.width !== w || s.canvas.height !== h) {
      free(s)
      s.air = target(Math.ceil(r.width / 4), Math.ceil(r.height / 4), true)
      s.sky = ""
      s.canvas.width = w
      s.canvas.height = h
    }
    if (board.width < w || board.height < h) { board.width = Math.max(board.width, w); board.height = Math.max(board.height, h) }

    const above = `${Math.round(from)} ${tall}`
    if (s.sky !== above) {
      s.sky = above
      gl.useProgram(air.p)
      onto(s.air!, s.air!.w, s.air!.h)
      gl.uniform2f(air.u("size"), r.width, r.height)
      gl.uniform1f(air.u("from"), from)
      gl.uniform1f(air.u("tall"), tall)
      gl.uniform3fv(air.u("day"), rgb)
      go()
    }

    gl.useProgram(stage.p)
    // The board can be bigger than this scene; it is drawn in the corner that is copied below.
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, board.height - h, w, h)
    use(s.air!.tex, 1)
    use(art.tex)
    gl.uniform1i(stage.u("art"), 0)
    gl.uniform1i(stage.u("page"), 1)
    gl.uniform2f(stage.u("res"), w, h)
    gl.uniform1i(stage.u("n"), at.length / 4)
    if (at.length) { gl.uniform4fv(stage.u("box"), at); gl.uniform4fv(stage.u("crop"), how) }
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
    measure()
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
