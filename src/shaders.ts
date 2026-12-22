export const quad = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`

/** The desktop: wide curves of plain colour, one in front of another, from ice down to the blue of the icon. The furthest are out of
    focus and the nearest is sharp, which is all that makes the depth. Nothing on them shines. */
export const silk = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
float grain(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
vec3 tone(float k){
  vec3 c=mix(vec3(.835,.949,1.),vec3(.675,.898,1.),smoothstep(0.,.34,k));
  c=mix(c,vec3(.443,.824,1.),smoothstep(.26,.68,k));
  return mix(c,vec3(.243,.749,.976),smoothstep(.60,1.,k));
}
void main(){
  vec2 p=vec2(uv.x*1.6,uv.y); vec3 c=tone(.10*(1.-p.y));
  for(int i=0;i<6;i++){
    float n=float(i), k=(n+1.)/6.; vec2 mid=vec2(.8+.74*cos(n*2.13+.35),-1.50-.06*n); float r=2.31-.085*n;
    float d=r-length(p-mid), soft=mix(.010,.0008,smoothstep(.1,.6,k));
    // Each one is a step deeper than what it stands in front of, and deepens a little more towards its foot.
    c=mix(c,tone(k*.92+.12*smoothstep(0.,.5,d)),smoothstep(-soft,soft,d));
  }
  o=vec4(clamp(c+(grain(gl_FragCoord.xy)-.5)/170.,0.,1.),1.);
}`

/** The colour behind the page, which changes as you go down it. `from` is how far down the page this part starts. */
export const sky = `#version 300 es
precision highp float;
uniform vec2 size; uniform float from, tall; uniform vec3 day[8]; in vec2 uv; out vec4 o;
void main(){
  vec2 p=vec2(uv.x*size.x,(1.-uv.y)*size.y+from); float k=clamp(p.y/tall,0.,1.)*7.; int i=int(min(k,6.));
  vec3 c=mix(day[i],day[i+1],smoothstep(0.,1.,k-float(i)));
  o=vec4(c,1.);
}`

/** That sky, with a piece of the desktop in each stage. Positions are in pixels from the top left. */
export const wall = `#version 300 es
precision highp float;
uniform vec2 res; uniform sampler2D page; uniform int n; uniform vec4 box[8]; uniform vec4 crop[8]; uniform sampler2D art;
in vec2 uv; out vec4 o;
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*res; vec3 c=texture(page,uv).rgb;
  for(int i=0;i<n;i++){
    vec2 q=p-box[i].xy, b=box[i].zw, e=abs(q)-b+crop[i].w;
    float d=length(max(e,0.))+min(max(e.x,e.y),0.)-crop[i].w;
    vec2 t=q/(max(b.x/1.6,b.y)*2.*vec2(1.6,1.))*crop[i].z+crop[i].xy; t.y=1.-t.y;
    vec3 a=textureGrad(art,t,dFdx(t),dFdy(t)).rgb;
    c=mix(c,a,clamp(.5-d,0.,1.));
  }
  o=vec4(c,1.);
}`
