import type { Pane } from './stage'

/**
 * Firefox takes several frames' worth of time to copy a 3D picture into another canvas. There, glass is drawn straight into the
 * picture behind the page, where each pane stands, and the style sheet tints the pane itself. Anything that tilts, and the menu, gets plain tinted glass from the style sheet.
 */
export const flat = CSS.supports('-moz-appearance', 'none')
const tilted = '.tilts, .nav *'

/** Finds everything on the page marked as glass. Each one gets a canvas of its own to show the bent scene in, except in Firefox. */
export function findPanes() {
  let all: { el: HTMLElement; to: CanvasRenderingContext2D | null; corner: number; rim: number; soft: number; body: number; fades: HTMLElement[]; piled: boolean; top: number; calm: number }[] = []
  const collect = () => {
    const now = [...document.querySelectorAll<HTMLElement>('.glass')].filter((el) => !flat || !el.matches(tilted))
    if (now.length === all.length && now.every((el, i) => el === all[i].el && (flat || el.contains(all[i].to!.canvas)))) return
    all = now.map((el) => {
      let c = flat ? null : el.querySelector<HTMLCanvasElement>(':scope > .lens')
      if (!c && !flat) { c = document.createElement('canvas'); c.className = 'lens'; c.ariaHidden = 'true'; el.prepend(c) }
      const css = getComputedStyle(el), corner = parseFloat(css.borderTopLeftRadius) || 0
      return { el, to: c && c.getContext('2d')!, corner, rim: +css.getPropertyValue('--rim') || 30, soft: +css.getPropertyValue('--clear') || 1.9, body: +(css.getPropertyValue('--body') || 1), fades: [el, el.parentElement!], piled: el.matches('.stack-card'), top: NaN, calm: 0 }
    })
  }
  const watch = new MutationObserver(collect); watch.observe(document.body, { childList: true, subtree: true }); collect()
  return {
    recheck: () => { all = []; collect() },
    seen(h: number): Pane[] {
      const out: Pane[] = []
      let under: { el: HTMLElement; r: DOMRect } | null = null
      for (const p of all) {
        if (!flat && p.el.inert) continue // put away behind another pane in the same place, so it keeps its last picture
        const r = p.el.getBoundingClientRect()
        // Glass drawn behind the page can't cover the words of the card it slides over, so that card is cut off where this one starts.
        if (flat && p.piled) {
          if (under) { const cut = Math.max(0, under.r.bottom - r.top) * (under.el.offsetWidth / under.r.width), now = cut > 0.5 ? `inset(0 0 ${cut.toFixed(1)}px)` : ''; if (under.el.style.clipPath !== now) under.el.style.clipPath = now }
          under = { el: p.el, r }
        }
        // How settled it is. It lets go at once when it moves, and takes a moment to come back.
        const moved = Math.abs(r.top - p.top); p.top = r.top
        const goal = Math.max(0, Math.min(1, 1.4 - moved / 3)) || 0; p.calm = goal < p.calm ? goal : p.calm + (goal - p.calm) * 0.09
        if (r.bottom < -40 || r.top > h + 40 || !r.width) continue
        const shown = flat ? p.fades.reduce((n, el) => n * +getComputedStyle(el).opacity, 1) : 1
        if (shown < 0.01) continue
        out.push({ x: r.left, y: r.top, w: r.width, h: r.height, corner: Math.min(p.corner, r.height / 2, r.width / 2), rim: Math.min(p.rim, r.height / 2, r.width / 2), soft: p.soft, body: p.body, to: p.to, shown, calm: flat ? p.calm * p.calm * (3 - 2 * p.calm) : 1 })
      }
      return out
    },
    stop: () => watch.disconnect(),
  }
}
