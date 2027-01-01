import { useEffect, useState } from 'react'
import { useMotionValueEvent } from 'motion/react'
import { GlassNavbar } from '@/components/easyui/glass-navbar'
import { ButtonLink } from '@/components/motion/button/base'
import { useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Mark } from './parts'

const places = [{ id: 'try', label: 'Try it', href: '#try' }, { id: 'learn', label: 'Learn', href: '#learn' }]
/** A slim pill, like Flick itself, close to the top edge. */
export function Nav() {
  const { scrollTo, scrollY } = useSmoothScroll()
  const [at, setAt] = useState(''), [away, setAway] = useState(false)
  useMotionValueEvent(scrollY, 'change', () => {
    const top = (id: string) => document.getElementById(id)!.getBoundingClientRect().top
    setAt([...places, { id: 'five' }, { id: 'safe' }, { id: 'proof' }, { id: 'get' }].filter((p) => top(p.id) < innerHeight * 0.5).sort((a, b) => top(a.id) - top(b.id)).at(-1)?.id ?? '')
    // The foot of the page has the same links, so the menu steps aside for it.
    setAway(document.querySelector('.foot')!.getBoundingClientRect().top < innerHeight * 0.4)
  })
  useEffect(() => {
    const go = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
      if (!a || e.metaKey || e.ctrlKey) return
      const to = document.querySelector<HTMLElement>(a.hash || '#top'); if (!to) return
      e.preventDefault(); history.replaceState(null, '', a.hash)
      const far = Math.abs(to.getBoundingClientRect().top) / innerHeight
      scrollTo(to, { duration: Math.min(3.4, 1.5 + far * 0.25), easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2) })
      if (a.classList.contains('skip')) to.focus({ preventScroll: true })
    }
    document.addEventListener('click', go); return () => document.removeEventListener('click', go)
  }, [scrollTo])
  return (
    <div className="nav" data-away={away || undefined} inert={away}>
      <GlassNavbar key={at === '' ? 'top' : 'page'} glass={false} sticky={false} activeId={at || 'none'} brandHref="#top" brand={<span className="brand"><Mark size={18} />Flick</span>} items={places} cta={<ButtonLink variant="bare" size="bare" className="nav-get" href="#get">Get it free</ButtonLink>} />
    </div>
  )
}
