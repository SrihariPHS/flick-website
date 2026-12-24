/**
 * Draws a set of curved blades in 3D, then puts them behind a real Gaussian blur.
 *
 * Each blade is twelve numbers (see BLADE). The page moves by changing those numbers, so any shape
 * can turn into any other without the blades crossing or collapsing on the way.
 */
export const BLADE = 12 // x y z angle | bend length width twist | hue curl ripple dim

const quad = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`

const head = `#version 300 es
precision highp float;`

// One step of a Gaussian: nine samples taken as five by reading between texels.
const blurF = `${head}
in vec2 uv; out vec4 o; uniform sampler2D t; uniform vec2 d;
void main(){ o=texture(t,uv)*.2270270270;
 o+=(texture(t,uv+d*1.3846153846)+texture(t,uv-d*1.3846153846))*.3162162162;
 o+=(texture(t,uv+d*3.2307692308)+texture(t,uv-d*3.2307692308))*.0702702703; }`

const mixF = `${head}
in vec2 uv; out vec4 o;
uniform sampler2D s0,s1,s2,s3,s4; uniform vec2 res; uniform float blur,seed,fade;
uniform vec3 g0,g1,g2,g3; uniform vec4 glow,glow2; // the ground, and two soft lights in it: x, y, reach, strength
uniform vec4 box,lens; uniform sampler2D lut; uniform float turn,tint,place,calm; // one pane of glass, in pixels: middle and half its size | corner, rim, how soft, how much body | place: 0 fills a canvas of its own, above 0 is laid over the scene that strongly | calm: 1 at rest, 0 while it moves
float n(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
vec4 at(vec2 p,float r){ // r: 0 sharp, 4 softest
  if(r<1.) return mix(texture(s0,p),texture(s1,p),r);
  if(r<2.) return mix(texture(s1,p),texture(s2,p),r-1.);
  if(r<3.) return mix(texture(s2,p),texture(s3,p),r-2.);
  return mix(texture(s3,p),texture(s4,p),min(r-3.,1.)); }
vec3 view(vec2 p,float r){
  vec2 q=(p-.5)*vec2(res.x/res.y,1.); float y=clamp(p.y,0.,1.);
  vec3 g=mix(g0,g1,y*y*(3.-2.*y));
  float l=length(q-glow.xy)/glow.z, m=length(q-glow2.xy)/glow2.z;
  g=mix(g,g2,glow.w*exp(-l*l)); g=mix(g,g3,glow2.w*exp(-m*m));
  vec4 c=at(p,clamp(r,0.,4.))*fade; return g*(1.-c.a)+c.rgb; }
float edge(vec2 p,vec2 b,float r){ vec2 d=abs(p)-b+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }
void main(){
  vec3 col; float a=1.;
  if(box.z>0.){
    // Clear glass with a rounded rim. Near the rim the surface turns away, so it shows what lies further in,
    // and each colour bends by a slightly different amount.
    vec2 p=gl_FragCoord.xy-box.xy; float d=edge(p,box.zw,lens.x);
    vec2 k=vec2(1.,0.), nor=normalize(vec2(edge(p+k.xy,box.zw,lens.x)-edge(p-k.xy,box.zw,lens.x),edge(p+k.yx,box.zw,lens.x)-edge(p-k.yx,box.zw,lens.x))+1e-5);
    float t=clamp(1.+d/lens.y,0.,1.), bend=(1.-sqrt(max(0.,1.-t*t)))*calm, soft=mix(lens.z,.35,smoothstep(.45,.9,t));
    // The very edge is so steep that it looks right across the scene, so a thin, crisp band of far-off colour runs round every pane.
    // That is what shows where the glass ends: nothing is drawn round it.
    float steep=bend*bend*bend;
    vec2 in0=box.xy+p*.965, off=-nor*(lens.y*2.1*bend+res.y*.42*steep);
    vec3 c=vec3(view((in0+off*.90)/res,blur+soft).r,view((in0+off)/res,blur+soft).g,view((in0+off*1.10)/res,blur+soft).b);
    const vec3 L=vec3(.2126,.7152,.0722); float y=dot(c,L); c=clamp(mix(vec3(y),c,1.22),.004,1.);
    // Clear in the middle and thick at the rim, like a real pane: where the glass is thicker the colour behind it gets deeper
    // and richer, which is what shows its shape on plain ground. No line round it, no white and no shadow.
    // Concentrate colour on the turns, leaving the straight edges quieter.
    float corner=abs(2.*nor.x*nor.y);
    float thick=t*t*(.46+.54*corner);
    vec3 clear=pow(c,vec3(mix(.80,1.16,smoothstep(.62,.86,y)))), deep=pow(c,vec3(mix(.80,2.7,smoothstep(.45,.86,y))));
    // Dark or strong colour is let through lighter, so words on the glass can always be read, and keeps its own light and shade.
    float want=.60+.22*y, g=clamp(log(want)/log(clamp(y,.02,.985)),.34,.80);
    vec3 lift=pow(c,vec3(g)), pale=texture(lut,vec2(tint,turn)).rgb; float yl=dot(lift,L), yp=dot(pale,L);
    lift=mix(lift,pale,clamp((.60-yl)/max(yp-yl,.05),0.,.7));
    col=mix(clear,lift,lens.w*(1.-smoothstep(.55,.78,y)));
    col=mix(col,deep,thick*.05);
    // On plain ground the glass can come out the same colour as the page, and then you can't see where it ends. Wherever the two are
    // that close, the glass takes a richer shade of its own colour, a little all over and a little more in a thin band at the edge.
    float yo=dot(view(gl_FragCoord.xy/res,max(blur,3.)),L), yc=clamp(dot(col,L),.02,.97), near=1.-smoothstep(.06,.24,yc/max(yo,.02)-1.);
    float aim=yo*mix(place>0.?1.:.945,.895,smoothstep(.82,.97,t)*calm);
    col=mix(col,pow(clamp(col,.004,1.),vec3(clamp(log(clamp(aim,.02,.97))/log(yc),1.,2.4))),near);
    // Laid over the scene, it reaches the screen a frame after the page does. So while it moves it is only softness with no edge,
    // the page's own tint shows the shape, and the bent rim comes in as it settles.
    if(place>0.) a=place*(1.-smoothstep(mix(-30.,-.7,calm),mix(10.,.7,calm),d));
  } else col=view(uv,blur);
  col+=(n(gl_FragCoord.xy+seed)-.5)*.016;
  o=vec4(col,a); }`

/** A pane of glass on the page. The scene behind it is bent and copied into its own canvas, so it always moves exactly with the page. */
export type Pane = { x: number; y: number; w: number; h: number; corner: number; rim: number; soft: number; body: number; /** Its own canvas, or nothing if it is drawn into the scene. */ to: CanvasRenderingContext2D | null; shown: number; calm: number }

export type Look = {
  blur: number; fade: number; glow: number[]; glow2: number[]; ground: number[][]; tilt: [number, number]; roll: number
  /** How far a change of colour has got, 0 to 1. */
  turn?: number
}
export type Stage = { draw(blades: Float32Array, look: Look, seconds: number, panes: Pane[]): void; palette(rgb: Uint8Array, rows?: number): void; pace(ms: number): void; size(): [number, number]; free(): void }

export function makeStage(canvas: HTMLCanvasElement, opts: { count: number; along: number; across: number; vert: string; frag: string; maxDpr?: number; bothEnds?: boolean; even?: boolean; /** Sheets are drawn from back to front in the order given, so they lie over one another and never cut through. */ stacked?: boolean; /** Where in the colours the palest one sits: it lifts very dark areas under a pane. */ tint: number }): Stage | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const program = (v: string, f: string) => {
    const p = gl.createProgram()!
    for (const [kind, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as const) {
      const s = gl.createShader(kind)!; gl.shaderSource(s, src); gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    const at: Record<string, WebGLUniformLocation | null> = {}
    return { p, u: (n: string) => (at[n] ??= gl.getUniformLocation(p, n)) }
  }
  const blade = program(opts.vert, opts.frag), blur = program(quad, blurF), last = program(quad, mixF)

  // the blade, as a grid; more points near the tip, where it turns fastest
  const grid: number[] = [], index: number[] = []
  for (let i = 0; i <= opts.along; i++) for (let j = 0; j <= opts.across; j++) { const s = i / opts.along; grid.push(opts.even ? s : opts.bothEnds ? 0.5 - 0.5 * Math.cos(Math.PI * s) : 1 - (1 - s) ** 1.5, (j / opts.across) * 2 - 1) }
  const row = opts.across + 1
  for (let i = 0; i < opts.along; i++) for (let j = 0; j < opts.across; j++) { const a = i * row + j; index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1) }
  const bladeVao = gl.createVertexArray()!; gl.bindVertexArray(bladeVao)
  const buffer = (kind: number, data: ArrayBufferView, use: number) => { const b = gl.createBuffer()!; gl.bindBuffer(kind, b); gl.bufferData(kind, data, use); return b }
  buffer(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(blade.p, 'uvIn'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const inst = buffer(gl.ARRAY_BUFFER, new Float32Array(opts.count * BLADE), gl.DYNAMIC_DRAW)
  for (const [k, name] of ['p', 'q', 'r'].entries()) {
    const l = gl.getAttribLocation(blade.p, name); if (l < 0) continue
    gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, BLADE * 4, k * 16); gl.vertexAttribDivisor(l, 1)
  }
  buffer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(index), gl.STATIC_DRAW)
  const quadVao = gl.createVertexArray()!; gl.bindVertexArray(quadVao)
  buffer(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  for (const q of [blur, last]) { const l = gl.getAttribLocation(q.p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0) }

  const lut = gl.createTexture()!
  const texture = () => {
    const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t)
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
    return t
  }
  type Layer = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number }
  let layers: Layer[] = [], spare: Layer[] = [], msaa: WebGLFramebuffer | null = null, bits: WebGLRenderbuffer[] = [], W = 0, H = 0
  const layer = (w: number, h: number): Layer => {
    const t = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    const f = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0)
    return { t, f, w, h }
  }
  const drop = () => { for (const l of [...layers, ...spare]) { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f) } bits.forEach((b) => gl.deleteRenderbuffer(b)); if (msaa) gl.deleteFramebuffer(msaa) }
  let quality = 1, slow = 0, easy = 0, patience = 150, raised = false
  const fit = () => {
    // Soft colour gains nothing from a very dense screen, so the drawing stays under a fixed number of pixels.
    const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, opts.maxDpr ?? 1.5, Math.sqrt(2.6e6 / Math.max(1, cw * ch))) * quality
    const w = Math.max(16, Math.round(cw * dpr)), h = Math.max(16, Math.round(ch * dpr))
    if (w === W && h === H) return
    W = canvas.width = w; H = canvas.height = h; drop()
    layers = [layer(w, h)]; spare = []
    for (let i = 1; i <= 4; i++) { const a = Math.max(2, w >> i), b = Math.max(2, h >> i); layers.push(layer(a, b)); spare.push(layer(a, b)) }
    msaa = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, msaa); bits = []
    for (const [fmt, slot] of [[gl.RGBA8, gl.COLOR_ATTACHMENT0], [gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]] as const) {
      const b = gl.createRenderbuffer()!; bits.push(b); gl.bindRenderbuffer(gl.RENDERBUFFER, b)
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, 4, fmt, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, slot, gl.RENDERBUFFER, b)
    }
  }

  return {
    /** Told how long each frame took. A device that keeps falling behind gets a smaller drawing, and the full one back once it has kept up for a while, waiting longer each time that turns out too soon. */
    pace(ms) {
      if (ms > 120) return
      slow = Math.max(0, slow + (ms > 21 ? 1 : -0.6))
      easy = ms < 19 ? easy + 1 : Math.max(0, easy - 4)
      if (slow > 40 && quality > 0.6) { quality *= 0.8; slow = easy = 0; if (raised) patience *= 2; raised = false }
      else if (easy > patience && quality < 1) { quality = Math.min(1, quality / 0.8); slow = easy = 0; raised = true }
    },
    size: () => [canvas.clientWidth, canvas.clientHeight],
    palette(rgb, rows = 1) {
      gl.bindTexture(gl.TEXTURE_2D, lut)
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, rgb.length / 4 / rows, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, rgb)
    },
    draw(blades, look, seconds, panes) {
      fit()
      const aspect = W / H
      gl.bindFramebuffer(gl.FRAMEBUFFER, msaa); gl.viewport(0, 0, W, H)
      if (!opts.stacked) gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.useProgram(blade.p); gl.bindVertexArray(bladeVao)
      gl.bindBuffer(gl.ARRAY_BUFFER, inst); gl.bufferSubData(gl.ARRAY_BUFFER, 0, blades)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, lut); gl.uniform1i(blade.u('lut'), 0)
      gl.uniform1f(blade.u('turn'), look.turn ?? 1); gl.uniform1f(blade.u('aspect'), aspect); gl.uniform1f(blade.u('time'), seconds); gl.uniform3f(blade.u('tilt'), look.tilt[0], look.tilt[1], look.roll)
      gl.drawElementsInstanced(gl.TRIANGLES, index.length, gl.UNSIGNED_SHORT, 0, opts.count)
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, msaa); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, layers[0].f)
      gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST)
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(quadVao); gl.useProgram(blur.p); gl.uniform1i(blur.u('t'), 0)
      for (let i = 1; i < layers.length; i++) {
        const from = layers[i - 1], a = spare[i - 1], b = layers[i]
        gl.viewport(0, 0, b.w, b.h)
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.f); gl.bindTexture(gl.TEXTURE_2D, from.t); gl.uniform2f(blur.u('d'), 1 / b.w, 0); gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.bindTexture(gl.TEXTURE_2D, a.t); gl.uniform2f(blur.u('d'), 0, 1 / b.h); gl.drawArrays(gl.TRIANGLES, 0, 3)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(last.p)
      layers.forEach((l, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, l.t); gl.uniform1i(last.u('s' + i), i) })
      gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D, lut); gl.uniform1i(last.u('lut'), 5); gl.activeTexture(gl.TEXTURE0); gl.uniform1f(last.u('turn'), look.turn ?? 1); gl.uniform1f(last.u('tint'), opts.tint)
      gl.uniform2f(last.u('res'), W, H); gl.uniform1f(last.u('blur'), look.blur); gl.uniform1f(last.u('fade'), look.fade); gl.uniform1f(last.u('seed'), (seconds * 60) % 97)
      gl.uniform4fv(last.u('glow'), look.glow); gl.uniform4fv(last.u('glow2'), look.glow2); look.ground.forEach((g, i) => gl.uniform3fv(last.u('g' + i), g))
      const k = W / canvas.clientWidth
      const own = panes.length > 0 && !!panes[0].to
      const clean = () => { gl.uniform4f(last.u('box'), 0, 0, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3) }
      gl.uniform1f(last.u('place'), 0); gl.uniform1f(last.u('calm'), 1)
      if (!own) clean()
      if (panes.length) {
        // Every pane is drawn where it stands, then copied out in one go, then the clean picture is drawn over the lot.
        // Without canvases of their own, they are laid over the clean picture and stay there.
        gl.enable(gl.SCISSOR_TEST); if (!own) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA) }
        const by = own ? 1 : 11, cut = panes.map((p) => { const x0 = Math.max(0, Math.floor(p.x * k) - by), y0 = Math.max(0, Math.floor(p.y * k) - by), x1 = Math.min(W, Math.ceil((p.x + p.w) * k) + by + 1), y1 = Math.min(H, Math.ceil((p.y + p.h) * k) + by + 1); return { p, x0, y0, w: x1 - x0, h: y1 - y0 } }).filter((c) => c.w > 0 && c.h > 0)
        for (const { p, x0, y0, w, h } of cut) {
          gl.scissor(x0, H - y0 - h, w, h); if (!own) { gl.uniform1f(last.u('place'), p.shown); gl.uniform1f(last.u('calm'), p.calm) }
          gl.uniform4f(last.u('box'), (p.x + p.w / 2) * k, H - (p.y + p.h / 2) * k, (p.w / 2) * k, (p.h / 2) * k); gl.uniform4f(last.u('lens'), p.corner * k, p.rim * k, p.soft, p.body)
          gl.drawArrays(gl.TRIANGLES, 0, 3)
        }
        for (const { p, x0, y0, w, h } of cut) {
          if (!p.to) continue
          const c = p.to.canvas, cw = Math.max(1, Math.round(p.w * k)), ch = Math.max(1, Math.round(p.h * k))
          if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch }
          p.to.drawImage(canvas, x0, y0, w, h, x0 - Math.round(p.x * k), y0 - Math.round(p.y * k), w, h)
        }
        gl.disable(gl.SCISSOR_TEST); gl.disable(gl.BLEND)
      }
      if (own) clean()
    },
    free: drop,
  }
}
