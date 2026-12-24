import { useEffect, useRef, useState } from 'react'

/**
 * Real glass for the menu, which has the whole page passing under it and not only the drawing behind it.
 * Chrome bends what is underneath at the rim, using a picture that holds which way each point of the glass leans
 * and how thick it is there. Safari can't bend a page, so it gets softened, tinted glass instead. Firefox is slow at both, so its menu is plain colour.
 */
export function NavGlass({ white }: { /** The words on the menu are white, so what is under them has to stay deep. */ white?: boolean }) {
  const [map, setMap] = useState({ w: 0, h: 0, src: '' })
  const mark = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!('userAgentData' in navigator)) return
    const nav = mark.current!.parentElement!, seen = new ResizeObserver(() => draw())
    const canvas = document.createElement('canvas'), to = canvas.getContext('2d')!
    let pane: HTMLElement | null = null
    const draw = () => {
      if (!pane) return
      const w = Math.round(pane.offsetWidth), h = Math.round(pane.offsetHeight); if (!w || !h) return
      canvas.width = w; canvas.height = h
      const img = to.createImageData(w, h), r = Math.min(30, h / 2), rim = Math.min(18, h / 2)
      const edge = (x: number, y: number) => { const a = Math.abs(x) - w / 2 + r, b = Math.abs(y) - h / 2 + r; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - r }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const px = x + 0.5 - w / 2, py = y + 0.5 - h / 2, d = edge(px, py), t = Math.max(0, Math.min(1, 1 + d / rim)), bend = 1 - Math.sqrt(1 - t * t), k = bend * 0.42 + bend ** 3 * 0.58
        const nx = edge(px + 1, py) - edge(px - 1, py), ny = edge(px, py + 1) - edge(px, py - 1), n = Math.hypot(nx, ny) || 1, i = (y * w + x) * 4
        // The very edge is steepest and reaches furthest, which is what shows where the glass ends.
        // Let colour collect around the curved ends and fall away along long, flat edges.
        const curve = Math.abs(nx / n)
        img.data[i] = 128 - (nx / n) * k * 127; img.data[i + 1] = 128 - (ny / n) * k * 127; img.data[i + 2] = 255 * t * t * (0.42 + 0.58 * curve); img.data[i + 3] = 255
      }
      to.putImageData(img, 0, 0); setMap({ w, h, src: canvas.toDataURL() })
    }
    // the menu is rebuilt at the top of the page, so the pane can be replaced
    const find = () => { const now = nav.querySelector<HTMLElement>('header > div'); if (now === pane) return; seen.disconnect(); pane = now; if (pane) seen.observe(pane); draw() }
    const watch = new MutationObserver(find); watch.observe(nav, { childList: true }); find()
    return () => { seen.disconnect(); watch.disconnect() }
  }, [])
  useEffect(() => { document.documentElement.toggleAttribute('data-bend', !!map.src) }, [map.src])
  return (
    <span ref={mark} style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      {map.src && <svg width="0" height="0" aria-hidden="true"><filter id="bend" x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
        <feImage href={map.src} x="0" y="0" width={map.w} height={map.h} preserveAspectRatio="none" result="lean" />
        {/* Letters are thinner than this, so they close up and never pass under as dark smudges; only colour does. */}
        <feMorphology in="SourceGraphic" operator={white ? 'erode' : 'dilate'} radius="4" result="clean" />
        <feGaussianBlur in="clean" stdDeviation="7" edgeMode="duplicate" result="soft" />
        <feDisplacementMap in="soft" in2="lean" scale="128" xChannelSelector="R" yChannelSelector="G" result="bent" />
        <feColorMatrix in="bent" type="saturate" values="1.2" result="bright" />
        <feComponentTransfer in="bright" result="rich"><feFuncR type="gamma" exponent="1.14" /><feFuncG type="gamma" exponent="1.14" /><feFuncB type="gamma" exponent="1.14" /></feComponentTransfer>
        {/* Only where it is too dark for dark words (or too pale for white ones) does the menu's own colour come in. */}
        <feColorMatrix in="rich" values={white ? '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .51 1.72 .17 0 -.80' : '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.51 -1.72 -.17 0 1.56'} result="wrong" />
        <feFlood style={{ floodColor: 'var(--pane)' }} floodOpacity=".94" result="own" />
        <feComposite in="own" in2="wrong" operator="in" result="fix" />
        <feMerge result="body"><feMergeNode in="rich" /><feMergeNode in="fix" /></feMerge>
        {/* thicker at the rim, so deeper in colour there */}
        <feComponentTransfer in="body" result="deep"><feFuncR type="gamma" exponent="2.2" /><feFuncG type="gamma" exponent="2.2" /><feFuncB type="gamma" exponent="2.2" /></feComponentTransfer>
        <feColorMatrix in="lean" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 .10 0 0" result="thick" />
        <feComposite in="deep" in2="thick" operator="in" result="rim" />
        <feMerge><feMergeNode in="body" /><feMergeNode in="rim" /></feMerge>
      </filter></svg>}
    </span>
  )
}
