export const quad = `#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`

/** The desktop: pale silk that deepens into Flick's blue. Painted once, then used as a picture. */
export const silk = `#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
float grain(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
void main(){
  vec2 p=vec2(uv.x*1.6,uv.y);
  float a=-.46; p=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-vec2(.8,.5));
  // How far into the blue: pale at the top left, where words go, and full at the bottom right.
  float g=smoothstep(-.35,1.15,uv.x*.62+(1.-uv.y)*.78-.12);
  vec3 c=mix(vec3(.93,.965,1.),vec3(.60,.81,1.),g);
  for(int i=0;i<8;i++){
    float n=float(i);
    float y=p.y+.66-n*.175+.15*sin(p.x*1.6+n*1.13)+.06*sin(p.x*3.1-n*2.1)+.012*sin(p.x*9.+n*3.)+p.x*(.15-.045*n);
    y=-y+.12; // the crest is above, the cloth falls away below it
    float w=.42+.08*sin(n*2.4+p.x*1.6), t=clamp(y/w,0.,1.), on=smoothstep(0.,.0028,y);
    float k=clamp(g+.10*sin(n*2.3+p.x*1.4),0.,1.);
    vec3 crest=mix(vec3(1.),vec3(.80,.93,1.),k*.6), belly=mix(vec3(.76,.89,1.),vec3(.05,.42,.96),k*k*.95+.05*k), hem=mix(vec3(.88,.95,1.),vec3(.25,.65,1.),k);
    vec3 f=mix(crest,belly,smoothstep(0.,.42,pow(t,.72)));
    f=mix(f,hem,smoothstep(.45,1.,t)*.75);
    f+=.05*sin(t*46.+sin(p.x*4.+n)*2.)*exp(-t*5.)*(1.-k*.5);        // fine creases near the crest
    f=mix(f,vec3(1.),exp(-t*42.)*.9);
    c*=1.-(1.-on)*exp(y*13.)*vec3(.30,.20,.08)*(.35+.65*k);
    c=mix(c,f,on*(1.-smoothstep(.55,1.,t)));
  }
  o=vec4(clamp(c+(grain(gl_FragCoord.xy)-.5)/140.,0.,1.),1.); // the grain keeps the long gradients from banding
}`

/** The plain page, with a piece of that desktop in each stage. Positions are in pixels from the top left. */
export const wall = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 page; uniform int n; uniform vec4 box[3]; uniform vec4 crop[3]; uniform sampler2D art;
in vec2 uv; out vec4 o;
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*res; vec3 c=page;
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
   shape by one over the distance to its edge, a little more for red than for blue. There it is one circle; here the
   shape is any set of rounded boxes, and boxes in the same group run together like drops. */
export const liquid = `#version 300 es
precision highp float;
#define MAX 14
uniform vec2 res; uniform float px, haze; uniform sampler2D sharp, soft; uniform int n; uniform vec4 box[MAX]; uniform vec4 how[MAX];
in vec2 uv; out vec4 o;
float one(vec2 p, vec4 b, float r){ vec2 q=abs(p-b.xy)-b.zw+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float run(float a, float b, float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float field(vec2 p, int a, int b){ float d=1e5; for(int i=a;i<b;i++) d=run(d,one(p,box[i],how[i].x),30.*px); return d; }
vec3 see(vec2 p, float frost){ vec2 t=vec2(p.x,res.y-p.y)/res; return mix(texture(sharp,t).rgb,texture(soft,t).rgb,frost); }
void main(){
  vec2 p=vec2(uv.x,1.-uv.y)*res; vec3 c=see(p,0.);
  int a=0;
  for(int z=0;z<MAX;z++){
    if(a>=n) break;
    int b=a+1; for(int i=a+1;i<n;i++){ if(how[i].y!=how[a].y||how[a].y==0.) break; b=i+1; }
    float frost=how[a].z, white=how[a].w, d=field(p,a,b);
    if(d<90.*px){
      float s=field(p-vec2(0.,16.*px),a,b);
      c*=1.-(1.-smoothstep(-34.*px,46.*px,s))*(frost>.5?.13:.17)*vec3(1.,.86,.66)*step(-1.,d);
      if(d<1.){
        float e=1.5; vec2 g=vec2(field(p+vec2(e,0.),a,b)-field(p-vec2(e,0.),a,b),field(p+vec2(0.,e),a,b)-field(p-vec2(0.,e),a,b)); g/=max(length(g),1e-4);
        float r=min(box[a].z,box[a].w), in_=max(-d,1.);
        // Clear glass bends all the way in, as a lens does. Frosted glass bends at its edge.
        float push=frost>.5 ? min(420.*px*px/in_,58.*px) : min(r*r*.075/in_*smoothstep(0.,1.,1.-in_/r)+r*.05,r*.95);
        vec2 off=-g*push;
        vec3 v=vec3(see(p+off*1.2,frost).r,see(p+off,frost).g,see(p+off*.8,frost).b);
        float rim=exp(-in_/(13.*px));
        v=mix(v,vec3(1.),white*(1.-.62*rim));
        v+=(1.-v)*.16*exp(-in_/(30.*px))*max(0.,dot(g,vec2(-.6,-.8)));
        float line=1.-smoothstep(.35*px,1.35*px,abs(d+1.1*px)), lit=dot(g,normalize(vec2(-.6,-.8)));
        v=mix(v,vec3(1.),line*(.3+.7*lit*lit));
        c=mix(c,v,clamp(.5-d,0.,1.));
      }
    }
    a=b;
  }
  o=vec4(c,1.);
}`
