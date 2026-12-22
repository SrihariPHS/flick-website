type Pt = [number, number]
/** Strokes on a 100 by 100 board, in the order a hand would make them. */
const arc = (x: number, y: number, r: number, a: number, b: number, n = 28): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + r * Math.cos(t), y + r * Math.sin(t)] })
const wave = (y: number, x0: number, x1: number): Pt[] => Array.from({ length: 41 }, (_, i) => [x0 + ((x1 - x0) * i) / 40, y + 1.8 * Math.sin(i * 0.75)])

export const drawings: Record<string, Pt[][]> = {
  sailboat: [
    [[18, 68], [84, 68], [72, 84], [30, 84], [18, 68]],
    [[50, 68], [50, 12]],
    [[54, 16], [80, 61], [54, 61], [54, 16]],
    [[46, 26], [24, 61], [46, 61], [46, 26]],
    wave(92, 4, 96),
  ],
  star: [[[50, 8], [61, 38], [93, 39], [67, 58], [77, 90], [50, 71], [23, 90], [33, 58], [7, 39], [39, 38], [50, 8]]],
  house: [[[16, 48], [50, 16], [84, 48]], [[24, 42], [24, 86], [76, 86], [76, 42]], [[43, 86], [43, 62], [57, 62], [57, 86]], [[66, 31], [66, 18], [73, 18], [73, 37]]],
  heart: [[[50, 86], [16, 50], ...arc(32, 36, 19, 135, 330), [50, 34], ...arc(68, 36, 19, 210, 405), [50, 86]]],
  smile: [arc(50, 50, 40, -90, 270, 60), arc(36, 41, 3.5, 0, 360, 12), arc(64, 41, 3.5, 0, 360, 12), arc(50, 52, 22, 20, 160)],
  castle: [
    [[12, 90], [12, 34], [18, 34], [18, 40], [24, 40], [24, 34], [30, 34], [30, 90]],
    [[70, 90], [70, 34], [76, 34], [76, 40], [82, 40], [82, 34], [88, 34], [88, 90]],
    [[30, 56], [37, 56], [37, 50], [44, 50], [44, 56], [56, 56], [56, 50], [63, 50], [63, 56], [70, 56]],
    [[8, 90], [92, 90]],
    [[42, 90], [42, 76], ...arc(50, 76, 8, 180, 360, 14), [58, 90]],
    [[50, 50], [50, 18], [64, 23], [50, 28]],
    [[21, 52], [21, 60]], [[79, 52], [79, 60]],
  ],
}

/** The same strokes with a point every unit or so, so a pointer can follow them at an even speed. */
export function follow(strokes: Pt[][]): Pt[][] {
  return strokes.map((s) => {
    const out: Pt[] = [s[0]]
    for (let i = 1; i < s.length; i++) {
      const [a, b] = [s[i - 1], s[i]]
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.6))
      for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n])
    }
    return out
  })
}
export const pathOf = (s: Pt[]) => "M" + s.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")
