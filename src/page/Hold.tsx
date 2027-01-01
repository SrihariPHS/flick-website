import { useEffect, type ReactNode } from 'react'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'

/** A part of the page that stays still for a while as you scroll, so there is no exact spot to stop at. */
export const Hold = ({ id, className, children }: { id: string; className: string; children: ReactNode }) => (
  <section id={id} className="hold" tabIndex={-1}><div className={className}>{children}</div></section>
)

const roomy = matchMedia('(min-width: 961px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)')
const soft = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
/** Stop with the next part more than half in view and the page carries you the rest of the way. It only ever goes on in your own direction, and a new turn of the wheel takes over at once. */
export function Settle() {
  const { scrollTo, velocity } = useSmoothScroll()
  useEffect(() => {
    let wait = 0, way = 0
    const settle = () => {
      if (!roomy.matches) return
      if (Math.abs(velocity.get()) > 1.5) { wait = window.setTimeout(settle, 50); return }
      for (const e of document.querySelectorAll('.hold, .talk, .many, #top, .foot')) {
        const b = e.getBoundingClientRect(), far = way > 0 ? b.top : b.bottom - innerHeight // to where it starts to hold, coming from above or from below
        if (far * way > 2 && far * way < innerHeight * 0.5) { scrollTo(scrollY + far, { duration: 0.7 + Math.abs(far) / innerHeight, easing: soft }); return }
      }
    }
    const turn = (e: WheelEvent) => { if (!e.deltaY || e.ctrlKey) return; way = Math.sign(e.deltaY); clearTimeout(wait); wait = window.setTimeout(settle, 160) }
    const stop = () => clearTimeout(wait)
    addEventListener('wheel', turn, { passive: true }); addEventListener('pointerdown', stop); addEventListener('keydown', stop)
    return () => { stop(); removeEventListener('wheel', turn); removeEventListener('pointerdown', stop); removeEventListener('keydown', stop) }
  }, [scrollTo, velocity])
  return null
}
