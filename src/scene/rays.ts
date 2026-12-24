import { BLADE } from './stage'

/** Forty rays, the same ones that burst from the pointer in Flick's icon. Everything the scene shows is made by moving these. */
export const COUNT = 40

/** What the page tells the rays. Places are in the scene's own units: the screen is 2 tall. */
export type Now = { x: number; y: number; beat: number; voice: number; open: number; five: [number, number][]; frame: Box; sun: Box }
/** A part of the page to stand around: its middle, and half its width and height. */
export type Box = [x: number, y: number, w: number, h: number]
/** One ray: its middle, the way it lies on the screen, how far it leans towards you, how long and how thick it is, and its colour. */
type Ray = [x: number, y: number, z: number, angle: number, lean: number, length: number, thick: number, spare: number, hue: number, spread: number, spare2: number, spare3: number]
type Shape = (t: number, i: number, a: number, s: number, n: Now) => Ray
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const PI = Math.PI, GOLD = 2.39996

/** Standing out from a point in every direction, like the head of a dandelion. */
const puff = (x: number, y: number, i: number, s: number, gap: number, long: number, thick: number, beat: number, deep = 0): Ray => {
  const f = Math.sqrt((i + 0.5) / COUNT), ang = i * GOLD + s * 0.05, lean = mix(1.15, -0.12, f), l = long * (0.8 + 0.4 * ((i * 7) % 11) / 11), far = gap * (1 + beat * 0.5) + l / 2, c = Math.cos(lean)
  return [x + Math.cos(ang) * c * far, y + Math.sin(ang) * c * far, deep + Math.sin(lean) * far * 0.8, ang, lean, l, thick * mix(1.1, 0.85, f), 0, 0.5 - 0.48 * Math.cos(ang - 0.7), 0.3, 0, 0]
}

/** A place on the edge of a box, going round it once, and the way out from there. Corners turn gently. */
const round = (t: number, [x, y, w, h]: Box): [number, number, number] => {
  let d = (((t % 1) + 1) % 1) * 4 * (w + h), X = 0, Y = 0
  if (d < 2 * w) { X = d - w; Y = h } else if ((d -= 2 * w) < 2 * h) { X = w; Y = h - d } else if ((d -= 2 * h) < 2 * w) { X = w - d; Y = -h } else { X = -w; Y = d - 2 * w - h }
  return [x + X, y + Y, Math.atan2((Y / h) ** 5, (X / w) ** 5)]
}

export const shapes = {
  /** The icon, come to life: rays bursting from the tip of the pointer. */
  burst: (_t, i, a, s, n) => { const k = a < 0.8 ? 0.62 : 1; return puff(n.x, n.y, i, s, 0.34 * k, 0.95 * k, 0.092 * k, n.beat, -0.5) },
  /** Your voice, as a row of bars along the foot of the page. */
  voice: (t, i, a, s, n) => {
    const w = 0.35 + 0.65 * Math.sin(PI * t) ** 1.5, h = (0.12 + (0.12 + n.voice * 0.32) * w * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7 + s * 2.1) * Math.sin(i * 0.61 - s * 1.3))))
    return [(t * 2 - 1) * a * 1.02, -0.86 + h * 0.34, 0, PI / 2, 0, h, a * 0.0165, 0, 0.2 + 0.8 * t, 0.5, 0, 0]
  },
  /** Stood back round the edge of the page, to leave the middle for you. */
  halo: (t, i, a, s) => {
    const ang = t * PI * 2 * (COUNT - 1) / COUNT + s * 0.012, l = 0.5 + 0.22 * ((i * 5) % 7) / 7, tall = a < 0.8, cx = Math.cos(ang), cy = Math.sin(ang), z = -0.5
    return [cx * (a * (tall ? 1.32 : 1.06) + l * 0.36) * 1.1, cy * (1.02 + l * 0.42) * 1.12, z, Math.atan2(cy, cx), 0.25, l, 0.07, 0, 0.5 + 0.5 * Math.sin(ang * 1 + 0.4), 0.3, 0, 0]
  },
  /** Gathered round the window you're being shown, with a few close to the button to press. */
  ring: (_t, i, a, s, n) => {
    const k = a < 0.8 ? 0.6 : a < 1.1 ? 0.68 : 1
    if (i < 12) { const ang = (i / 12) * PI * 2 + s * 0.12, l = 0.1 * k, r = (0.17 + n.beat * 0.06) * k + l / 2; return [n.x + Math.cos(ang) * r, n.y + Math.sin(ang) * r, 0, ang, 0, l, 0.022 * k, 0, 0.5 + 0.5 * Math.sin(ang + 0.6), 0.36, 0, 0] }
    const m = (i - 12) / (COUNT - 12), [x, y, ang] = round(m + s * 0.0025, n.frame), l = (0.17 + 0.1 * ((i * 5) % 7) / 7) * k, r = (0.075 + n.beat * 0.05) * k + l / 2
    return [x + Math.cos(ang) * r, y + Math.sin(ang) * r, 0, ang, 0, l, 0.052 * k, 0, 0.5 - 0.48 * Math.cos(ang - 0.7), 0.3, 0, 0]
  },
  /** Five small ones, each busy with its own job. */
  five: (_t, i, a, s, n) => {
    const g = i % 5, m = Math.floor(i / 5) / 8, [x, y] = n.five[g] ?? [((g - 2) / 2) * a * 0.72, 0.2], apart = n.five.length > 1 ? n.five[1][0] - n.five[0][0] : 0.7, k = apart < 0.05 ? (a < 0.8 ? 0.42 : 0.36) : Math.min(1, apart / 0.76), beat = Math.max(0, Math.sin(s * 1.5 + g * 1.26)) ** 6, ang = m * PI * 2 + s * (g % 2 ? 0.16 : -0.13) + g, l = 0.2 * k, r = (0.13 + beat * 0.035) * k + l / 2
    return [x + Math.cos(ang) * r, y + Math.sin(ang) * r, -0.1, ang, 0.2, l, 0.043 * k, 0, 0.12 + g * 0.2, 0.3, 0, 0]
  },
  /** Shut side by side like a gate, until you say yes. */
  gate: (t, i, a, s, n) => {
    const gone = n.open, side = i % 2 ? 1 : -1
    return [(t * 2 - 1) * a * 1.2, side * gone * 2.9 + Math.sin(s * 0.5 + i * 0.4) * 0.015, -0.7, PI / 2, 0, 2.75, (a * 2.4) / COUNT / 1.86, 0, (0.09 + (a < 0.8 ? 0 : 0.3 * Math.max(0, t - 0.5) * 2)) * (0.5 + 0.5 * Math.sin(i * 1.9)), 0.1, 0, 0]
  },
  /** Morning again: the sun coming up behind the box, with the heading inside it. */
  rise: (t, i, _a, s, n) => {
    const [x, y, w, h] = n.sun, ang = mix(-0.12, PI + 0.12, t) + Math.sin(s * 0.3) * 0.02, l = 0.34 + 0.3 * ((i * 7) % 5) / 5, r = l / 2 + n.beat * 0.05 + 0.05 * (i % 2), cx = Math.cos(ang), cy = Math.sin(ang)
    return [x + cx * (w + r), y + cy * (h + r), -0.3 - 0.1 * (i % 3), Math.atan2(cy * w, cx * h), 0.1, l, 0.078, 0, 0.5 - 0.48 * Math.cos(ang - 0.4), 0.3, 0, 0]
  },
  /** One last click, over the dot of the i. */
  dot: (_t, i, a, s, n) => {
    const ang = (i / COUNT) * PI * 2 + s * 0.06, k = Math.max(0.3, Math.min(0.62, a * 0.39)), l = (0.26 + 0.2 * ((i * 7) % 5) / 5) * k, r = (0.26 + n.beat * 0.12) * k + l / 2
    return [n.x + Math.cos(ang) * r, n.y + Math.sin(ang) * r, -0.2, ang, 0.1, l, 0.024 * k, 0, 0.5 + 0.5 * Math.sin(ang + 0.6), 0.36, 0, 0]
  },
} satisfies Record<string, Shape>
export type Name = keyof typeof shapes

/** Turns the shorter way round, so a ray never spins past where it is going. */
const near = (from: number, to: number) => to - Math.round((to - from) / PI) * PI

/** Moves the rays towards a mix of two shapes. Each is a little slower than the last, so they follow one another. */
export function makeRays() {
  const now = new Float32Array(COUNT * BLADE), speed = new Float32Array(COUNT * BLADE)
  let first = true
  return {
    now,
    step(from: Name, to: Name, k: number, a: number, s: number, n: Now, dt: number) {
      for (let i = 0; i < COUNT; i++) {
        const t = i / (COUNT - 1), A = shapes[from](t, i, a, s, n), B = shapes[to](t, i, a, s, n), late = ((i * 7) % COUNT) / COUNT
        const e = Math.max(0, Math.min(1, k * 1.25 - 0.25 * late)), m = e * e * (3 - 2 * e), stiff = 150 - 60 * late, damp = 2 * Math.sqrt(stiff)
        B[3] = near(A[3], B[3])
        for (let c = 0; c < BLADE; c++) {
          const j = i * BLADE + c; let goal = A[c] + (B[c] - A[c]) * m
          if (first) { now[j] = goal; continue }
          if (c === 3) goal = near(now[j], goal)
          speed[j] += ((goal - now[j]) * stiff - speed[j] * damp) * dt; now[j] += speed[j] * dt
        }
      }
      first = false
    },
  }
}

export const vert = `#version 300 es
precision highp float;
in vec2 uvIn; in vec4 p,q,r; uniform float aspect,time; uniform vec3 tilt;
out vec3 nor; out float hue,along,spread;
void main(){
  // A round bar with round ends. The first half of the points make one end, the second half the other, and the join is the bar.
  float u=uvIn.x, v=uvIn.y*3.14159265, R=q.z, half_=max(q.y*.5-R,0.), f=3.14159265*u;
  float ax=-cos(f)*R+(u<.5?-half_:half_), rad=sin(f)*R;
  float ca=cos(p.w),sa=sin(p.w),ce=cos(q.x),se=sin(q.x);
  vec3 d=vec3(ca*ce,sa*ce,se), n1=vec3(-sa,ca,0.), n2=cross(d,n1), side=n1*cos(v)+n2*sin(v);
  vec3 pos=p.xyz+d*ax+side*rad; nor=side*sin(f)-d*cos(f);
  float a=tilt.x,e=tilt.y; mat2 y=mat2(cos(a),-sin(a),sin(a),cos(a)), x=mat2(cos(e),sin(e),-sin(e),cos(e));
  pos.xz=y*pos.xz; nor.xz=y*nor.xz; pos.yz=x*pos.yz; nor.yz=x*nor.yz;
  float D=4., W=max(.05,D-pos.z);
  gl_Position=vec4(pos.x*D/aspect,pos.y*D,-pos.z*.17*W,W);
  along=q.y>0.?(ax/q.y+.5):.5; hue=r.x; spread=r.y;
}`

export const frag = `#version 300 es
precision highp float;
in vec3 nor; in float hue,along,spread; uniform sampler2D lut; out vec4 o;
void main(){
  // No light and no shadow. The colour runs along each ray and turns with its surface, so it reads as round without being lit.
  vec3 n=normalize(nor);
  float x=mix(.10,.90,hue)+(along-.5)*spread+n.y*.085-n.x*.05-(1.-abs(n.z))*.07;
  o=vec4(texture(lut,vec2(clamp(x,.004,.996),.5)).rgb,1.);
}`
