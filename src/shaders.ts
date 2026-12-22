export const quad = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`

/** The desktop: curved sheets of clear glass, one behind another, over Flick's blue. Painted once, then used as a picture. */
export const silk = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
float grain(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
// The light behind everything: a pale sky that deepens towards the floor, with one glow low on the right.
vec3 light(vec2 p){
  float g=(1.-p.y)+.08*(p.x-.8);
  vec3 c=mix(vec3(.93,.96,.995),vec3(.70,.85,1.),smoothstep(.14,.52,g));
  c=mix(c,vec3(.22,.53,.98),smoothstep(.46,.86,g));
  c=mix(c,vec3(.03,.22,.70),smoothstep(.84,1.2,g));
  vec2 q=(p-vec2(1.16,.36))*vec2(.9,1.5);
  return mix(c,vec3(.80,.92,1.),.7*exp(-dot(q,q)*5.));
}
void main(){
  vec2 p=vec2(uv.x*1.6,uv.y); vec3 c=light(p);
  // Furthest first. Each sheet is a wide arc: it bends the light just inside its edge, and is thicker there.
  for(int i=0;i<5;i++){
    float n=float(i); vec2 mid=vec2(.8+.62*cos(n*2.4+.5),-1.34-.1*n); float r=2.02-.17*n;
    vec2 v=p-mid; float d=r-length(v); if(d<-.002) continue;
    vec2 out1=normalize(v); float on=smoothstep(0.,.0013,d), near=exp(-d*5.5);
    vec3 s=light(p+out1*(.30*near)-vec2(0.,.035*(1.-near)));
    s=mix(s,vec3(1.),.20*exp(-d*16.));
    s*=1.-.05*smoothstep(.05,.4,d);
    c=mix(c,s,on*.93);
    float lit=pow(clamp(dot(out1,normalize(vec2(-.42+.2*n,1.))),0.,1.),26.);
    c=mix(c,vec3(1.),exp(-abs(d-.0014)*820.)*(.22+.72*lit));
  }
  o=vec4(clamp(c+(grain(gl_FragCoord.xy)-.5)/140.,0.,1.),1.);
}`

/** The sky behind the page, from morning at the top to evening at the bottom. `from` is how far down the page this part starts. */
export const sky = `#version 300 es
precision highp float;
uniform vec2 size; uniform float from, tall; uniform vec3 day[8]; in vec2 uv; out vec4 o;
vec2 turn(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453)*2.-1.; }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.); return .5+.8*mix(mix(dot(turn(i),f),dot(turn(i+vec2(1,0)),f-vec2(1,0)),u.x),mix(dot(turn(i+vec2(0,1)),f-vec2(0,1)),dot(turn(i+vec2(1,1)),f-vec2(1,1)),u.x),u.y); }
float cloud(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*noise(p); p=mat2(1.6,1.1,-1.1,1.6)*p+7.3; a*=.5; } return s; }
void main(){
  vec2 p=vec2(uv.x*size.x,(1.-uv.y)*size.y+from); float k=clamp(p.y/tall,0.,1.)*7.; int i=int(min(k,6.));
  vec3 c=mix(day[i],day[i+1],smoothstep(0.,1.,k-float(i)));
  // Two layers of soft cloud, wide and low, thinning out to clear sky between them.
  vec2 q=vec2(p.x-size.x*.5,p.y)/vec2(760.,330.);
  float a=cloud(q+.9*vec2(cloud(q*.6+3.),cloud(q*.6+9.))), b=cloud(q*vec2(.45,.7)+vec2(11.,4.));
  c=mix(c,vec3(1.),smoothstep(.44,.72,a)*smoothstep(.40,.60,b)*.5);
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

/** One direction of a true Gaussian. Pairs of samples are read at once, between two pixels. */
export const gauss = `#version 300 es
precision highp float;
uniform sampler2D from; uniform vec2 dir; uniform float sigma; in vec2 uv; out vec4 o;
void main(){
  vec4 c=texture(from,uv); float sum=1.;
  for(float i=1.;i<sigma*3.;i+=2.){
    float a=exp(-.5*i*i/(sigma*sigma)), b=exp(-.5*(i+1.)*(i+1.)/(sigma*sigma)), w=a+b; vec2 s=dir*(i+b/w);
    c+=(texture(from,uv+s)+texture(from,uv-s))*w; sum+=2.*w;
  }
  o=c/sum;
}`

/* Liquid glass. The bending is Muggleee's (github.com/Muggleee/liquid-glass, MIT): light is pushed along the way out of the
   shape by one over the distance to its edge, a little more for red than for blue. There it is one circle; here each
   shape is a rounded box, cut thin, so only a fine line at the edge bends and there is no shadow under it. */
export const liquid = `#version 300 es
precision highp float;
#define MAX 14
uniform vec2 res; uniform float px; uniform sampler2D sharp, soft; uniform int n; uniform vec4 box[MAX]; uniform vec3 how[MAX];
in vec2 uv; out vec4 o;
float grain(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
float one(vec2 p, vec4 b, float r){ vec2 q=abs(p-b.xy)-b.zw+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 see(vec2 p){ return texture(soft,vec2(p.x,res.y-p.y)/res).rgb; }
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*res; vec3 c=texture(sharp,uv).rgb;
  for(int i=0;i<n;i++){
    vec4 b=box[i]; float r=how[i].x, d=one(p,b,r);
    if(d>1.) continue;
    vec2 e=vec2(1.5,0.), g=vec2(one(p+e,b,r)-one(p-e,b,r),one(p+e.yx,b,r)-one(p-e.yx,b,r)); g/=max(length(g),1e-4);
    float deep=max(-d,1.), push=min(150.*px*px/deep,34.*px);
    vec3 v=vec3(see(p-g*push*1.2).r,see(p-g*push).g,see(p-g*push*.8).b);
    v=mix(v,vec3(1.),how[i].y*(1.-.45*exp(-deep/(3.5*px))));
    // A hairline of light, brightest at the top left and picked up again at the far corner.
    float lit=dot(g,normalize(vec2(-.5,-.85))), line=1.-smoothstep(.2*px,1.*px,abs(d+.8*px));
    v=mix(v,vec3(1.),line*(.35+.65*lit*lit));
    c=mix(c,v,clamp(.5-d,0.,1.)*how[i].z);
  }
  o=vec4(c+(grain(gl_FragCoord.xy)-.5)/170.,1.);
}`
