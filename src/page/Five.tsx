import { useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { Card } from '@/components/motion/card'
import { clamp, ease, still, useWidth } from '@/platform'
import { Drift } from '@/view/View'
import { Bar } from './Bar'
import { Heading } from './parts'

type At = MotionValue<number>
/** A line that is drawn while its job goes from one point to another. */
function Line({ d, at, from = 0, to = 1, soft }: { d: string; at: At; from?: number; to?: number; soft?: boolean | 'hue' }) {
  const pathLength = useTransform(at, (v) => clamp((v - from) / (to - from))), opacity = useTransform(pathLength, (v) => clamp(v * 30 - 0.4))
  return <motion.path d={d} style={{ pathLength, opacity }} className={soft === 'hue' ? 'hue' : soft ? 'soft' : undefined} />
}
/** Something that lands when its moment comes. */
function Land({ at, when, children, y = -26 }: { at: At; when: number; children: ReactNode; y?: number }) {
  const k = useTransform(at, (v) => ease(v, when, when + 0.2)), up = useTransform(k, (v) => (1 - v) * y)
  return <motion.g style={{ opacity: k, y: up }}>{children}</motion.g>
}
/** A name nobody can read goes, and a proper one is written in its place. */
function Named({ at, i }: { at: At; i: number }) {
  const y = 44 + i * 36, from = 0.08 + i * 0.3, old = useTransform(at, (v) => 1 - ease(v, from, from + 0.12))
  return <><path d={`M44 ${y - 11}h12l6 6v16a3 3 0 0 1-3 3H44a3 3 0 0 1-3-3v-19a3 3 0 0 1 3-3Z`} /><motion.path className="soft" style={{ opacity: old }} d={`M76 ${y}q3.500-7 7 0t7 0 7 0 7 0 7 0 7 0`} /><Line at={at} soft="hue" d={`M76 ${y}h${[74, 62, 82][i]}`} from={from + 0.08} to={from + 0.3} /></>
}
const jobs: { ask: string; now: string; end: string; art: (at: At) => ReactNode }[] = [
  { ask: 'Fill in my receipts', now: 'Adding the taxi', end: '5 receipts added', art: (at) => <><path d="M64 18h72v118l-9-8-9 8-9-8-9 8-9-8-9 8-9-8-9 8Z" />{[0, 1, 2, 3].map((i) => <g key={i}><Line at={at} soft d={`M78 ${38 + i * 16}h${[24, 30, 20, 27][i]}`} from={i * 0.17} to={i * 0.17 + 0.14} /><Line at={at} soft d={`M112 ${38 + i * 16}h10`} from={i * 0.17 + 0.08} to={i * 0.17 + 0.17} /></g>)}<Line at={at} soft="hue" d="M78 108h44" from={0.72} to={1} /></> },
  { ask: 'Find a quiet walk', now: 'Reading trail notes', end: 'The river path', art: (at) => <><path className="soft" d="M22 60c26-30 58-34 84-20s46 8 72-14M22 92c24-26 50-32 78-18s54 10 78-10M22 124c26-20 52-26 80-14s50 10 76-6" /><circle cx="42" cy="122" r="4.500" /><Line at={at} soft="hue" d="M42 122C60 86 84 108 100 84s12-38 36-36 18-14 24-20" from={0} to={0.86} /><Land at={at} when={0.8}><path className="hue-fill" d="M160 8a10 10 0 0 0-10 10c0 7 10 15 10 15s10-8 10-15a10 10 0 0 0-10-10Z" /><circle cx="160" cy="18" r="3" className="dot" /></Land></> },
  { ask: 'Draw a castle', now: 'Drawing the towers', end: 'Here’s your castle', art: (at) => <><Line at={at} soft d="M22 130H178" to={0.14} /><Line at={at} d="M40 130V53h7v5h7v-5h7v5h7v-5v77" from={0.1} to={0.38} /><Line at={at} d="M132 130V39h7v5h7v-5h7v5h7v-5v91" from={0.3} to={0.6} /><Line at={at} d="M68 81v-5h9v5h9v-5h9v5h10v-5h9v5h9v-5h9v5" from={0.54} to={0.74} /><Line at={at} d="M89 130v-17a11 11 0 0 1 22 0v17" from={0.7} to={0.88} /><Line at={at} soft="hue" d="M146 39V12l18 7-18 7" from={0.84} to={1} /></> },
  { ask: 'Rename my trip notes', now: 'Renaming the second', end: '3 notes renamed', art: (at) => <>{[0, 1, 2].map((i) => <Named key={i} at={at} i={i} />)}</> },
  { ask: 'Put dinner on Friday', now: 'Opening Calendar', end: 'Friday at 7', art: (at) => <><rect x="30" y="22" width="140" height="112" rx="12" /><path d="M30 48h140M66 14v16M134 14v16" /><Line at={at} soft d="M58 48v86" to={0.2} /><Line at={at} soft d="M86 48v86" from={0.1} to={0.3} /><Line at={at} soft d="M114 48v86" from={0.2} to={0.4} /><Line at={at} soft d="M142 48v86" from={0.3} to={0.5} /><Land at={at} when={0.7} y={-54}><rect className="hue-fill" x="117.500" y="86" width="21" height="30" rx="5" /></Land></> },
]
const inks = ['#00786e', '#0a62bd', '#6b47c7', '#b52a70', '#86770f']

function Job({ i, at, step, narrow }: { i: number; at: At; step: number; narrow: boolean }) {
  const d = i - 2, far = Math.abs(d), j = jobs[i]
  // On a wide screen they fan out from the middle. On a phone they come past one at a time.
  const out = (v: number) => ease(v, 0.1 + far * 0.015, 0.36 + far * 0.02), level = (v: number) => ease(v, 0.85, 0.97)
  const x = useTransform(at, (v) => (narrow ? (i - clamp((v - 0.3) / 0.6) * 4) * step * ease(v, 0.1, 0.28) + (1 - ease(v, 0.1, 0.28)) * 0 : d * step * out(v)))
  const y = useTransform(at, (v) => (1 - ease(v, 0.06, 0.3)) * 128 + (narrow ? 0 : far * far * 11 * out(v) * (1 - level(v))))
  const turn = useTransform(at, (v) => (narrow ? 0 : -d * 9 * out(v) * (1 - level(v)))), z = useTransform(at, (v) => (narrow ? 0 : far * 22 * out(v) * (1 - level(v))))
  const size = useTransform(at, (v) => (narrow ? 1 : 1.35) - (narrow ? 0 : 0.35) * ease(v, 0.06, 0.3)), there = useTransform(at, (v) => (d === 0 ? 1 : ease(v, 0.1, 0.16)))
  const open = useTransform(at, (v) => (narrow ? ease(v, 0.18, 0.3) : ease(v, 0.29 + far * 0.02, 0.45 + far * 0.02))), hinge = useTransform(open, (v) => (1 - v) * -64), drop = useTransform(open, (v) => (1 - v) * -46)
  const work = useTransform(at, (v) => (narrow ? clamp((v - 0.2 - i * 0.142) / 0.12) : clamp((v - 0.46 - i * 0.03) / 0.27)))
  const [now, setNow] = useState(still ? 2 : 0), [small, setSmall] = useState(still)
  const read = () => { const w = work.get(); setNow(w <= 0 ? 0 : w < 1 ? 1 : 2); setSmall(at.get() > 0.09) }
  useMotionValueEvent(at, 'change', read)
  return (
    <motion.div className="job" style={{ x, y, z, rotateY: turn, opacity: there, zIndex: 5 - far, '--ink-hue': inks[i] } as unknown as CSSProperties}>
      <Drift x={(3 - far) * -9} y={-8}>
        <motion.div className="job-bar" style={{ scale: size }}><Bar hue={i} small={d !== 0 || small} at={now === 2 ? 'done' : now === 1 || small ? 'work' : 'type'} text={now ? j.ask : 'Five things to do'} /></motion.div>
        <motion.div className="job-hinge" style={{ opacity: open, rotateX: hinge, y: drop }}>
          <Card className="job-card"><svg viewBox="0 0 200 150" aria-hidden="true">{j.art(work)}</svg><b>{j.ask}</b><p><AnimatePresence initial={false}><motion.span key={now} initial={{ opacity: 0, y: 9 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -9 }} transition={{ duration: still ? 0 : 0.4, ease: [0.16, 1, 0.3, 1] }} data-end={now === 2 || undefined}>{now === 2 ? j.end : now ? j.now : 'Next'}</motion.span></AnimatePresence></p></Card>
        </motion.div>
      </Drift>
    </motion.div>
  )
}

/** One Flick becomes five as you scroll. Each unfolds its own job, works through it, and they all come home together. */
export function Five() {
  const box = useRef<HTMLElement>(null), w = useWidth(), narrow = w < 1000
  const { scrollYProgress } = useScroll({ target: box, offset: ['start start', 'end end'] }), soft = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.5 }), end = useSpring(1, { stiffness: 100 }), at = still ? end : soft
  const [all, setAll] = useState(still)
  useMotionValueEvent(at, 'change', (v) => setAll(v > 0.89))
  return (
    <section id="five" className="many" ref={box} tabIndex={-1}>
      <div className="many-pin">
        <div className="words"><Heading>Five things to do? Hand them over.</Heading><p className="swap"><AnimatePresence initial={false}><motion.span key={String(all)} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: still ? 0 : 0.6, ease: [0.16, 1, 0.3, 1] }}>{all ? 'All five, done at the same time.' : 'Each one gets a Flick of its own.'}</motion.span></AnimatePresence></p></div>
        <div className="jobs" role="img" aria-label={`Five Flicks, each with a job: ${jobs.map((j) => j.ask.toLowerCase()).join(', ')}.`}>{jobs.map((j, i) => <Job key={j.ask} i={i} at={at} narrow={narrow} step={narrow ? Math.min(290, w * 0.72) : Math.min(272, (w - 130) / 5)} />)}</div>
      </div>
    </section>
  )
}
