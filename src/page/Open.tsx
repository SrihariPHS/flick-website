import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useInView, useScroll, useTransform, type MotionValue } from 'motion/react'
import { ButtonLink } from '@/components/motion/button/base'
import { TextReveal } from '@/components/motion/text-reveal'
import { still } from '@/platform'
import { Drift, View } from '@/view/View'
import { Bar } from './Bar'
import { Get, glide, Rise } from './parts'

const jobs = [
  { ask: 'Put dinner on Friday at seven', steps: ['Opening Calendar', 'Adding dinner'], end: 'Dinner is on Friday at 7.', app: 'calendar', what: 'Dinner', more: 'Friday, 7:00 to 9:00 pm', side: 'Added' },
  { ask: 'Fill in my receipts', steps: ['Reading five receipts', 'Filling in the list'], end: 'Added 5 receipts.', app: 'notes', what: 'This week’s receipts', more: 'Taxi, lunch, train and two more', side: '$95.90' },
  { ask: 'Tell Maya I’m on my way', steps: ['Opening Messages', 'Checking it’s Maya'], end: 'Sent to Maya.', app: 'messages', what: 'Maya', more: 'I’m on my way!', side: 'Delivered' },
]

/** The pill doing real jobs: a request is written, it works, and what it made slides out from under it. */
function Work() {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box)
  const [job, setJob] = useState(0), [n, setN] = useState(still ? 99 : 0), [at, setAt] = useState(still ? 3 : 0)
  useEffect(() => {
    if (still || !seen) return
    let on = true; const waits: number[] = [], after = (ms: number, f: () => void) => waits.push(window.setTimeout(() => on && f(), ms))
    const words = jobs[job].ask, start = job ? 900 : 1700
    setN(0); setAt(0)
    for (let i = 1; i <= words.length; i++) after(start + i * 40, () => setN(i))
    const sent = start + words.length * 40 + 600
    after(sent, () => setAt(1)); after(sent + 1150, () => setAt(2)); after(sent + 2400, () => setAt(3)); after(sent + 6200, () => setAt(4)); after(sent + 6700, () => setJob((j) => (j + 1) % jobs.length))
    return () => { on = false; waits.forEach(clearTimeout) }
  }, [job, seen])
  const j = jobs[job], made = at === 3
  return (
    <div ref={box} className="work" aria-hidden="true">
      <Bar at={at === 0 ? 'type' : at < 3 ? 'work' : 'done'} text={at === 0 ? (n ? <>{j.ask.slice(0, n)}<i className="caret" /></> : undefined) : at < 3 ? 'Working…' : j.end} note={at === 1 || at === 2 ? j.steps[at - 1] : undefined} />
      <AnimatePresence>{made && <motion.div key={job} className="slip" initial={{ y: still ? 0 : -46, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: still ? 0 : -36, opacity: 0, scale: 0.96 }} transition={{ ...glide, opacity: { duration: 0.35 } }}><img src={`./icons/${j.app}.png`} alt="" /><p><b>{j.what}</b><small>{j.more}</small></p><span>{j.side}</span></motion.div>}</AnimatePresence>
    </div>
  )
}

export function Hero() {
  const box = useRef<HTMLElement>(null), { scrollYProgress: p } = useScroll({ target: box, offset: ['start start', 'end start'] })
  const sink = useTransform(p, [0, 1], [0, 190])
  return (
    <section ref={box} id="top" aria-label="Flick">
      <View name="hero" className="frame hero" y={0.2} x={0.5} depth={0.045} haze={0.34}
        behind={<motion.div style={still ? undefined : { y: sink }}><Drift x={-44} y={-18}><TextReveal as="h1" text="Ask once. Then look up." stagger={0.11} delay={0.15} blur={still ? 0 : 14} yOffset="46%" /></Drift></motion.div>}>
        <div className="hero-work"><Rise delay={0.5}><Work /></Rise></div>
        <div className="hero-foot">
          <Rise delay={0.65}><p>Say it or type it. Flick does the clicking, on your Mac or PC.</p></Rise>
          <Rise delay={0.75} className="acts"><Get tone="white" /><ButtonLink variant="bare" size="bare" className="go plain" href="#try">Try it here</ButtonLink></Rise>
        </div>
      </View>
    </section>
  )
}

/** One sentence that fills in as you read it. */
const icon = (n: string) => <img src={`./icons/${n}.png`} alt="" />
const sentence: ReactNode[] = [...'It opens the'.split(' '), <span className="pair">{icon('calendar')} calendar,</span>, ...'finds the'.split(' '), <span className="pair">{icon('messages')} message,</span>, ...'fills in the'.split(' '), <span className="pair">{icon('notes')} list</span>, ...'and tells you when it’s done. You never touch a thing.'.split(' ')]
function Bit({ at, i, children }: { at: MotionValue<number>; i: number; children: ReactNode }) {
  const from = i / (sentence.length + 3), opacity = useTransform(at, [from, from + 0.14], [0.14, 1])
  return <motion.span style={still ? undefined : { opacity }}>{children} </motion.span>
}
export function Say() {
  const box = useRef<HTMLElement>(null), { scrollYProgress: p } = useScroll({ target: box, offset: ['start 72%', 'end 78%'] })
  return <section className="say" ref={box}><p>{sentence.map((w, i) => <Bit key={i} at={p} i={i}>{w}</Bit>)}</p></section>
}
