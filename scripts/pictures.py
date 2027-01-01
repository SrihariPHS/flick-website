"""Turns the original photographs into what the page uses. Run it in a folder with raw/<name>.png and depth.onnx
(Depth Anything V2 Small). The photographs are named in README.md."""
import onnxruntime as ort,numpy as np,os
from PIL import Image,ImageFilter
s=ort.InferenceSession('depth.onnx',providers=['CPUExecutionProvider']); os.makedirs('dep',exist_ok=True)
for k in ['hero','wall','water','pale','moon','peak','dawn']:
    im=Image.open(f'raw/{k}.png'); w,h=im.size; W=770; H=round(W*h/w/14)*14
    a=(np.asarray(im.resize((W,H),Image.BICUBIC),np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{s.get_inputs()[0].name:a.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze(); d=(d-d.min())/(d.max()-d.min()); Image.fromarray((d*255).astype('uint8')).save(f'dep/{k}.png')
import numpy as np,os
from PIL import Image,ImageEnhance
from scipy.ndimage import uniform_filter as box, maximum_filter, gaussian_filter
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../public/view/')
def guided(I,p,r,e):
    mI,mp=box(I,r),box(p,r); a=(box(I*p,r)-mI*mp)/(box(I*I,r)-mI*mI+e); b=mp-a*mI; return box(a,r)*I+box(b,r)
crop=dict(pale=(0.0,0.0,.99,.985),moon=(.2,0.0,1.0,.9))
for k in ['hero','wall','water','pale','moon','peak','dawn']:
    im=Image.open(f'raw/{k}.png'); d=Image.open(f'dep/{k}.png'); w,h=im.size
    if k in crop: c=crop[k]; b=lambda W,H:(int(c[0]*W),int(c[1]*H),int(c[2]*W),int(c[3]*H)); im=im.crop(b(w,h)); d=d.crop(b(*d.size)); w,h=im.size
    a=np.asarray(im,np.float32)/255
    if k=='water': a=a*np.array([.975,.99,1.03]); a=a**1.03
    if k=='wall': g=a.mean(2,keepdims=True); a=g+(a-g)*.72   # calmer blue
    if k=='pale': a=a**2.5; g=a.mean(2,keepdims=True); a=(g+(a-g)*.5)*np.array([.93,.96,1.0])
    if k=='moon': a=a**1.35*np.array([.8,.84,.92])
    if k=='peak': a=np.maximum(a,np.array([.012,.018,.028]))  # its black is the page's night
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    for W,n,q in ((2560,'',90),(1280,'-s',84)):
        W=min(W,w); im.resize((W,round(W*h/w)),Image.LANCZOS).save(O+f'{k}{n}.webp',quality=q,method=6)
    if k=='moon': Image.new('L',(64,40),90).save(O+'moon-far.webp')  # a sky is all one distance
    else:
        # near things carry a margin with them, so their outline never tears
        e=np.asarray(d.resize((640,round(640*h/w)),Image.BICUBIC),np.float32); e=gaussian_filter(maximum_filter(e,13),3.2); Image.fromarray(np.clip(e,0,255).astype('uint8')).save(O+f'{k}-far.webp',quality=90)
    if k in('hero','peak'):
        W=1920; H=round(W*h/w); D=np.asarray(d.resize((W,H),Image.BICUBIC),np.float32)/255; I=np.asarray(im.resize((W,H),Image.LANCZOS).convert('L'),np.float32)/255
        m=np.clip((D-.035)/.05,0,1); m=guided(I,m,15,2e-5 if k=='hero' else 1e-4); m=np.clip((m-.35)/.4,0,1)
        # anything well inside is solid
        m=np.maximum(m,np.clip((box(np.clip((D-.05)/.03,0,1),25)-.93)/.07,0,1)); Image.fromarray((m*255).astype('uint8')).save(O+f'{k}-front.webp',quality=88)

# The two small pictures: part to keep, shadows, lights, how much colour stays, contrast.
P=dict(
 coast=('coast',(.02,.0,1,1),(.02,.05,.07),(.88,.96,.98),.5,1.05),
 dinner=('dinner2',(.0,.0,1,1),(.045,.05,.085),(.9,.92,.99),.38,1.1))
for k,(src,c,lo,hi,sat,gam) in P.items():
    im=Image.open(f'raw/{src}.png'); w,h=im.size; im=im.crop((int(c[0]*w),int(c[1]*h),int(c[2]*w),int(c[3]*h))); w,h=im.size
    H=600; im=im.resize((round(w*H/h),H),Image.LANCZOS); a=np.asarray(im,np.float32)/255
    g=(a@np.array([.3,.59,.11],np.float32))[...,None]; a=g+(a-g)*sat; a=np.clip(a,0,1)**gam
    lo=np.array(lo);hi=np.array(hi); a=lo+a*(hi-lo)
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8')); im.save(O+k+'.webp',quality=86,method=6)
