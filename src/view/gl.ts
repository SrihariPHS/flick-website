/* A photograph with real distance in it. Near things move more than far ones, mist drifts between the ridges, and anything
   marked as a lens is a clear pane: it bends what is behind it at its edge and leaves the middle untouched. */
const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`
const FRAG = `#version 300 es
precision highp float;
uniform sampler2D pic, far, front; uniform vec2 res; uniform vec4 fit; uniform vec2 shift; uniform float time, cut, haze; uniform vec4 lens[2]; uniform float round_[2]; uniform vec3 air;
out vec4 o;
float h(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ return n(p)*.5+n(p*2.03+7.)*.27+n(p*4.1+3.)*.15+n(p*8.3)*.08; }
vec2 at(vec2 px){ vec2 u=px/res; u=u*fit.zw+fit.xy; vec2 q=u; for(int i=0;i<4;i++) q=u+shift*(texture(far,q).r-.35); return q; }
vec3 see(vec2 q){ vec3 c=texture(pic,q).rgb; if(haze>0.){ float d=texture(far,q).r; float band=smoothstep(.02,.22,d)*(1.-smoothstep(.34,1.,d)); float m=smoothstep(.42,.86,fbm(vec2(q.x*3.2-time*.012,q.y*7.+time*.004))); c=mix(c,air,band*m*haze); } return c; }
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
void main(){
  vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
  vec2 q=at(px); vec3 c;
  if(cut>0.){ float a=texture(front,q).r; o=vec4(see(q)*a,a); return; }
  c=see(q);
  for(int i=0;i<2;i++){ if(lens[i].z<=0.) continue; vec2 b=lens[i].zw*.5,m=lens[i].xy+b,p=px-m; float r=round_[i],d=box(p,b,r); if(d>0.) continue;
    vec2 g=normalize(vec2(box(p+vec2(1,0),b,r)-box(p-vec2(1,0),b,r),box(p+vec2(0,1),b,r)-box(p-vec2(0,1),b,r))+1e-5);
    float w=min(r*.62,min(b.x,b.y)*.3), t=clamp(1.+d/w,0.,1.), k=1.-sqrt(1.-t*t*.985); vec2 v=-g*k*w*.42;
    vec2 mid=m+p*.965;
    c=vec3(see(at(mid+v*.94)).r,see(at(mid+v)).g,see(at(mid+v*1.07)).b);
  }
  c+=(h(gl_FragCoord.xy)-.5)/200.;
  o=vec4(c,1.);
}`

export type Draw = { fit: number[]; shift: number[]; time: number; lens: number[]; round: number[]; haze: number; air: number[] }
const image = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src })

/** One drawing per canvas, however often it is asked for. */
const made = new WeakMap<HTMLCanvasElement, ReturnType<typeof develop>>()
export const photograph = (canvas: HTMLCanvasElement, name: string, cut: boolean, small: boolean) => { if (!made.has(canvas)) made.set(canvas, develop(canvas, name, cut, small)); return made.get(canvas)! }
async function develop(canvas: HTMLCanvasElement, name: string, cut: boolean, small: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: cut, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' })
  if (!gl) return null
  const [pic, far, front] = await Promise.all([image(`./view/${name}${small ? '-s' : ''}.webp`), image(`./view/${name}-far.webp`), cut ? image(`./view/${name}-front.webp`) : null])
  const make = (kind: number, code: string) => { const s = gl.createShader(kind)!; gl.shaderSource(s, code); gl.compileShader(s); return s }
  const prog = gl.createProgram()!; gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
  const u = (k: string) => gl.getUniformLocation(prog, k)
  ;[['pic', pic], ['far', far], ['front', front]].forEach(([k, img], i) => {
    if (!img) return
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img as HTMLImageElement); gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.uniform1i(u(k as string), i)
  })
  gl.uniform1f(u('cut'), cut ? 1 : 0)
  const at = { res: u('res'), fit: u('fit'), shift: u('shift'), time: u('time'), haze: u('haze'), air: u('air'), lens: u('lens'), round: u('round_') }
  return {
    ratio: pic.naturalWidth / pic.naturalHeight,
    draw(d: Draw) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at.res, canvas.width, canvas.height); gl.uniform4fv(at.fit, d.fit); gl.uniform2fv(at.shift, d.shift); gl.uniform1f(at.time, d.time); gl.uniform1f(at.haze, d.haze); gl.uniform3fv(at.air, d.air); gl.uniform4fv(at.lens, d.lens); gl.uniform1fv(at.round, d.round)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}
