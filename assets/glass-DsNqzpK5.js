var e=[`#eef9ff`,`#e8f6fe`,`#ebf8fd`,`#f1f9fc`,`#f5fafc`,`#f2f8fc`,`#eaf6fd`,`#def3fe`].flatMap(e=>[1,3,5].map(t=>parseInt(e.slice(t,t+2),16)/255));function t(){let t=matchMedia(`(max-width: 759px)`).matches,n=document.createElement(`canvas`),r=n.getContext(`webgl2`,{antialias:!1,alpha:!1,powerPreference:`high-performance`});if(!r)throw Error(`no WebGL`);let i=e=>{let t=r.createProgram();for(let[n,i]of[[r.VERTEX_SHADER,`#version 300 es
in vec2 a; out vec2 uv; void main(){ uv=a*.5+.5; gl_Position=vec4(a,0.,1.); }`],[r.FRAGMENT_SHADER,e]]){let e=r.createShader(n);if(r.shaderSource(e,i),r.compileShader(e),!r.getShaderParameter(e,r.COMPILE_STATUS))throw Error(r.getShaderInfoLog(e)??`shader`);r.attachShader(t,e)}r.bindAttribLocation(t,0,`a`),r.linkProgram(t);let n=new Map;return{p:t,u:e=>(n.has(e)||n.set(e,r.getUniformLocation(t,e)),n.get(e))}},[a,o,s]=[i(`#version 300 es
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
}`),i(`#version 300 es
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
}`),i(`#version 300 es
precision highp float;
uniform vec2 size; uniform float from, tall; uniform vec3 day[8]; in vec2 uv; out vec4 o;
void main(){
  vec2 p=vec2(uv.x*size.x,(1.-uv.y)*size.y+from); float k=clamp(p.y/tall,0.,1.)*7.; int i=int(min(k,6.));
  vec3 c=mix(day[i],day[i+1],smoothstep(0.,1.,k-float(i)));
  o=vec4(c,1.);
}`)];r.bindBuffer(r.ARRAY_BUFFER,r.createBuffer()),r.bufferData(r.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),r.STATIC_DRAW),r.enableVertexAttribArray(0),r.vertexAttribPointer(0,2,r.FLOAT,!1,0,0);let c=(e=r.LINEAR)=>{r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,e),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MAG_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)},l=(e,t,n=!1)=>{let i=r.createTexture(),a=r.createFramebuffer();return r.bindTexture(r.TEXTURE_2D,i),r.texImage2D(r.TEXTURE_2D,0,n?r.RGB10_A2:r.RGBA8,e,t,0,r.RGBA,n?r.UNSIGNED_INT_2_10_10_10_REV:r.UNSIGNED_BYTE,null),c(),r.bindFramebuffer(r.FRAMEBUFFER,a),r.framebufferTexture2D(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,i,0),{tex:i,fb:a,w:e,h:t}},u=e=>{for(let t of[e.air])t&&(r.deleteTexture(t.tex),r.deleteFramebuffer(t.fb));e.air=void 0},d=(e,t,n)=>{r.bindFramebuffer(r.FRAMEBUFFER,e?.fb??null),r.viewport(0,0,t,n)},f=(e,t=0)=>{r.activeTexture(r.TEXTURE0+t),r.bindTexture(r.TEXTURE_2D,e)},p=()=>r.drawArrays(r.TRIANGLES,0,3),[m,h]=t?[1600,1e3]:[2560,1600],g=l(m,h);r.useProgram(a.p),d(g,m,h),p(),f(g.tex),r.generateMipmap(r.TEXTURE_2D),c(r.LINEAR_MIPMAP_LINEAR);let _=[...document.querySelectorAll(`canvas[data-scene]`)].map(e=>({canvas:e,host:e.parentElement,out:e.getContext(`2d`,{alpha:!1}),seen:!1,was:``})),v=Math.min(devicePixelRatio,t?2:innerWidth>1800?1.5:2),y=1,b=0,x=()=>{innerWidth!==b&&(b=innerWidth,y=document.documentElement.scrollHeight)},S=t=>{let i=t.host.getBoundingClientRect();if(!i.width)return;let a=Math.min(v,Math.sqrt(6e6/(i.width*i.height))),[c,m]=[Math.round(i.width*a),Math.round(i.height*a)],h=i.top+scrollY,_=[],b=[];t.host.querySelectorAll(`[data-wall]`).forEach(e=>{let t=e.getBoundingClientRect(),[n,r,o]=e.dataset.wall.split(` `).map(Number);_.push((t.left+t.width/2-i.left)*a,(t.top+t.height/2-i.top)*a,t.width/2*a,t.height/2*a),b.push(n,r,o,parseFloat(getComputedStyle(e).borderTopLeftRadius)*a)});let x=[c,m,Math.round(h),y,..._.map(e=>e.toFixed(1))].join();if(x===t.was)return;t.was=x,t.air&&t.canvas.width===c&&t.canvas.height===m||(u(t),t.air=l(Math.ceil(i.width/4),Math.ceil(i.height/4),!0),t.sky=``,t.canvas.width=c,t.canvas.height=m),(n.width<c||n.height<m)&&(n.width=Math.max(n.width,c),n.height=Math.max(n.height,m));let S=`${Math.round(h)} ${y}`;t.sky!==S&&(t.sky=S,r.useProgram(s.p),d(t.air,t.air.w,t.air.h),r.uniform2f(s.u(`size`),i.width,i.height),r.uniform1f(s.u(`from`),h),r.uniform1f(s.u(`tall`),y),r.uniform3fv(s.u(`day`),e),p()),r.useProgram(o.p),r.bindFramebuffer(r.FRAMEBUFFER,null),r.viewport(0,n.height-m,c,m),f(t.air.tex,1),f(g.tex),r.uniform1i(o.u(`art`),0),r.uniform1i(o.u(`page`),1),r.uniform2f(o.u(`res`),c,m),r.uniform1i(o.u(`n`),_.length/4),_.length&&(r.uniform4fv(o.u(`box`),_),r.uniform4fv(o.u(`crop`),b)),p(),t.out.drawImage(n,0,0,c,m,0,0,c,m)},C=0,w=performance.now(),T=0,E=e=>{let t=e-w;w=e,(T=Math.max(0,T+(t>24&&t<200?1:-.5)))>30&&v>1&&(v=Math.max(1,v*.8),T=0),x();for(let e of _)e.seen&&S(e)},D=e=>{C=requestAnimationFrame(D),E(e)},O=()=>{cancelAnimationFrame(C),w=performance.now(),document.hidden||(C=requestAnimationFrame(D))},k=new IntersectionObserver(e=>e.forEach(e=>{let t=_.find(t=>t.host===e.target);t.seen=e.isIntersecting,t.seen||(u(t),t.was=``)}),{rootMargin:`120px 0px`});return _.forEach(e=>k.observe(e.host)),document.addEventListener(`visibilitychange`,O),document.documentElement.classList.add(`liquid`),O(),{stop:()=>{cancelAnimationFrame(C),k.disconnect(),document.removeEventListener(`visibilitychange`,O),document.documentElement.classList.remove(`liquid`),_.forEach(u),r.getExtension(`WEBGL_lose_context`)?.loseContext()}}}export{t as startGlass};