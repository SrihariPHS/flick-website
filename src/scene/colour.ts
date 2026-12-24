/** Colours joined by smooth curves in OKLab, so there is no grey or hard band between two of them. */
type Lab = [number, number, number]
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const enc = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
export const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
export function lab(hex: string): Lab {
  const [r, g, b] = rgb(hex).map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]
}
export function fromLab([L, a, b]: Lab) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((c) => Math.max(0, Math.min(1, enc(Math.max(0, c)))))
}
/** A Catmull-Rom curve through the stops, 256 steps long. */
export function curve(stops: string[]): Lab[] {
  const p = stops.map(lab), n = p.length - 1
  return Array.from({ length: 256 }, (_, k) => {
    const x = (k / 255) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i, at = (j: number) => p[Math.max(0, Math.min(n, j))]
    return [0, 1, 2].map((c) => { const [a, b, d, e] = [at(i - 1)[c], at(i)[c], at(i + 1)[c], at(i + 2)[c]]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t) }) as Lab
  })
}
export const bytes = (c: Lab[]) => new Uint8Array(c.flatMap((x) => [...fromLab(x).map((v) => Math.round(v * 255)), 255]))
/** Every step from one set of colours to another, as rows of one table. Hues all turn the same way round the colour wheel, the shorter way for the set as a whole, and keep their strength, so nothing fades through grey. */
export function passage(a: Lab[], b: Lab[], rows: number) {
  const polar = (c: Lab[]) => c.map(([L, x, y]) => [L, Math.hypot(x, y), Math.atan2(y, x)]), A = polar(a), B = polar(b), turn = Math.PI * 2
  let last = 0
  const by = A.map((c, i) => { let d = B[i][2] - c[2]; d -= turn * Math.round((d - last) / turn); return (last = d) })
  const spare = turn * Math.round(by.reduce((s, d) => s + d, 0) / by.length / turn)
  return bytes(Array.from({ length: rows }, (_, r) => A.map((c, i) => { const t = r / (rows - 1), C = c[1] + (B[i][1] - c[1]) * t, h = c[2] + (by[i] - spare) * t; return [c[0] + (B[i][0] - c[0]) * t, C * Math.cos(h), C * Math.sin(h)] as Lab })).flat())
}
