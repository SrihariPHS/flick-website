import { useEffect, useRef, type ReactNode } from 'react'
import { ButtonLink } from '@/components/motion/button/base'
import { TextReveal } from '@/components/motion/text-reveal'
import { ScrollReveal } from '@/components/motion/scroll-reveal'
import { still } from '@/platform'

export const CODE = 'https://github.com/SrihariPHS/Flick'
export const glide = still ? { duration: 0 } : ({ type: 'spring', duration: 0.9, bounce: 0 } as const)

export const Heading = ({ children, id }: { children: string | string[]; id?: string }) => <div id={id}><TextReveal as="h2" whileInView text={children} stagger={0.055} blur={still ? 0 : 10} yOffset="34%" /></div>
export const Rise = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => <ScrollReveal className={className} delay={delay} y={26} blur={6} duration={1} amount="some">{children}</ScrollReveal>
export const Get = ({ children = 'Get Flick', tone = '' }: { children?: string; tone?: string }) => <ButtonLink variant="bare" size="bare" className={`go ${tone}`} href="#get">{children}</ButtonLink>

/** Flick's own mark: a pointer and the light around it. */
export const Mark = ({ size = 26 }: { size?: number }) => (
  <svg className="mark" width={size} height={size} viewBox="240 220 520 620" fill="none" aria-hidden="true">
    <g strokeWidth="50" strokeLinecap="round">{['M494 240v67', 'M659 308l-48 46', 'M658 471h69', 'M330 635l49-50', 'M263 471h67', 'M333 308l45 46'].map((d) => <path key={d} d={d} />)}</g>
    <path d="M475 487C474 459 501 449 521 468L681 620C701 639 692 660 667 663L623 668C615 669 611 672 614 679L647 755C666 801 598 830 578 784L546 707C543 700 540 699 534 705L500 735C480 753 456 740 458 713Z" fill="currentColor" />
  </svg>
)

/** A voice, in dots. Loud while words are coming and flat in between. */
export function Voice({ level }: { level: { current: number } }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, g = c.getContext('2d')!; let raf = 0, soft = 0
    const draw = (now: number) => {
      const dpr = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr) }
      soft += (level.current - soft) * 0.12
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h)
      const step = 7, cols = Math.floor(w / step), rows = Math.floor(h / step), mid = (rows - 1) / 2
      for (let i = 0; i < cols; i++) {
        const k = i / cols, shape = Math.sin(Math.PI * k) ** 0.8, t = now / 1000
        const tall = soft * shape * (0.35 + 0.65 * Math.abs(Math.sin(k * 21 - t * 5.2) * Math.sin(k * 8.3 + t * 2.7))) * (mid + 0.6)
        for (let j = 0; j < rows; j++) { const off = Math.abs(j - mid), on = Math.max(0, Math.min(1, tall - off + 0.6)); if (off > 0.6 && on < 0.02) continue; g.fillStyle = on > 0.3 ? `rgba(10,114,245,${on})` : 'rgba(11,18,28,.34)'; g.beginPath(); g.arc(i * step + 3.5, j * step + 4, 1.15 + on * 0.95, 0, 7); g.fill() }
      }
      if (!still) raf = requestAnimationFrame(draw)
    }
    const io = new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) raf = requestAnimationFrame(draw) }); io.observe(c)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [level])
  return <canvas ref={ref} aria-hidden="true" />
}
