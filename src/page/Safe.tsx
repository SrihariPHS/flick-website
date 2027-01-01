import { useEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useInView, useMotionValue, useMotionValueEvent } from 'motion/react'
import { ArrowUp, ChevronRight, Plus } from 'lucide-react'
import { MessageBubble, MessageBubbleContent } from '@/components/agents/message-bubble'
import { Button } from '@/components/motion/button/base'
import { Card } from '@/components/motion/card'
import { still } from '@/platform'
import { results } from '@/results'
import { View } from '@/view/View'
import { Bar, Lights } from './Bar'
import { Open } from './Grow'
import { Hold } from './Hold'
import { CODE, glide, Heading, Rise } from './parts'

const reply = 'Yes! I’m on my way.'
const pop = { initial: { opacity: 0, y: 26, scale: 0.9 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: 'spring', duration: 0.7, bounce: 0.18 } } as const
const Tail = () => <svg className="tail" viewBox="0 0 16 18" aria-hidden="true"><path d="M0 0v9c0 4.500 4 8 12 9-3.500-2.500-5-6-5-11V0Z" fill="currentColor" /></svg>

const narrow = innerWidth <= 960 // the moon keeps clear of the words
/** Messages, with a reply written and not yet sent, and Flick waiting above it for a yes or a no. */
export function Safe() {
  const [state, setState] = useState<'ask' | 'sent' | 'kept'>('ask'), sent = state === 'sent'
  // It happens in order: the photograph, her question, your answer being written, then Flick stepping in
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { once: true, amount: 0.6 }), [beat, setBeat] = useState(still ? 4 : 0), [n, setN] = useState(still ? 99 : 0)
  useEffect(() => {
    if (still || !seen) return
    const waits: number[] = [], after = (ms: number, f: () => void) => waits.push(window.setTimeout(f, ms))
    after(250, () => setBeat(1)); after(1050, () => setBeat(2)); for (let i = 1; i <= reply.length; i++) after(1900 + i * 45, () => setN(i)); after(1900 + reply.length * 45 + 450, () => setBeat(4))
    return () => waits.forEach(clearTimeout)
  }, [seen])
  return (
    <Hold id="safe" className="under">
      <Open><View name="moon" className="frame safe" x={narrow ? 0 : 1} y={0.3} depth={0.04} haze={0}>
        <div className="safe-words"><Heading>Nothing goes out that you didn’t ask for.</Heading>
          <Rise><p>Before it sends, deletes or pays for anything you didn’t mention, Flick stops and asks.</p></Rise></div>
        <div className="asked" ref={box}>
          <motion.div className="asked-bar" inert={beat < 4} initial={false} animate={beat < 4 ? { opacity: 0, y: -64, scale: 0.86 } : { opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', duration: still ? 0 : 0.85, bounce: 0.22 }}><Bar at={state === 'ask' ? 'ask' : sent ? 'done' : 'kept'} text={state === 'ask' ? 'Needs approval' : sent ? 'Sent to Maya.' : 'Left it for you to send.'}>
            <motion.div className="bar-more" initial={false} animate={{ height: state === 'ask' ? 'auto' : 0, opacity: state === 'ask' ? 1 : 0 }} transition={glide} inert={state !== 'ask'}><div><p>Send “Yes! I’m on my way.” to Maya?</p><span><Button variant="bare" size="bare" className="say-no" onClick={() => setState('kept')}>Deny</Button><Button variant="bare" size="bare" className="say-yes" onClick={() => setState('sent')}>Allow</Button></span></div></motion.div>
          </Bar></motion.div>
          <Card className="letter">
            <header><Lights /><span className="who"><i>M</i><b>Maya<ChevronRight size={12} strokeWidth={3} /></b></span></header>
            <div className="chat">
              <time>Today 6:42 pm</time>
              {beat > 0 && <motion.div className="pop" {...pop}><MessageBubble align="start" variant="soft"><MessageBubbleContent className="photo"><img src="./view/dinner.webp" alt="Dinner on a wooden table, with a glass of wine" /></MessageBubbleContent></MessageBubble></motion.div>}
              {beat > 1 && <motion.div className="pop" {...pop}><MessageBubble align="start" variant="soft"><MessageBubbleContent className="theirs">I’ve got us a table. Are we still on for tonight?<Tail /></MessageBubbleContent></MessageBubble></motion.div>}
              <div className="mine" aria-live="polite"><AnimatePresence initial={false}>{sent && <motion.div key="mine" initial={still ? { opacity: 0 } : { y: 58, x: -34, scale: 0.9, opacity: 0 }} animate={{ y: 0, x: 0, scale: 1, opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ type: 'spring', duration: 0.62, bounce: 0.12 }}><MessageBubble align="end" variant="solid"><MessageBubbleContent className="ours" data-sent>Yes! I’m on my way.<Tail /></MessageBubbleContent></MessageBubble><motion.small initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>Delivered</motion.small></motion.div>}</AnimatePresence></div>
            </div>
            <footer><span className="plus"><Plus size={16} strokeWidth={2.4} /></span><p className="draft" data-empty={sent || !n || undefined}>{sent || !n ? 'iMessage' : <>{reply.slice(0, n)}<i className="caret" /></>}</p><span className="up" data-aim={(state === 'ask' && beat === 4) || undefined} data-empty={sent || !n || undefined}><ArrowUp size={16} strokeWidth={3} /></span></footer>
          </Card>
          <Button variant="bare" size="bare" className="again" data-hide={state === 'ask' || undefined} inert={state === 'ask'} onClick={() => setState('ask')}>Ask me again</Button>
        </div>
      </View></Open>
    </Hold>
  )
}

/** One mark for each job, like the edge of a watch. They light up one by one, and the number keeps count. */
function Dial({ right, of, small }: { right: number; of: number; small?: boolean }) {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { once: true, amount: 0.7 }), count = useMotionValue(still ? right : 0), [n, setN] = useState(still ? right : 0)
  useMotionValueEvent(count, 'change', (v) => setN(Math.round(v)))
  useEffect(() => { if (still || !seen) return; const run = animate(count, right, { duration: 0.5 + right * 0.055, delay: 0.25, ease: [0.3, 0, 0.2, 1] }); return () => run.stop() }, [seen, right, count])
  return (
    <div ref={box} className="dial" data-small={small || undefined} data-full={n === of || undefined}>
      <svg viewBox="0 0 400 400" aria-hidden="true">{Array.from({ length: of }, (_, i) => <g key={i} transform={`rotate(${(i * 360) / of} 200 200)`}><line x1="200" x2="200" y1="12" y2="40" data-on={i < n || undefined} style={{ '--i': i } as React.CSSProperties} /></g>)}</svg>
      <b aria-hidden="true">{n}</b>
    </div>
  )
}
/** Every number comes from test/exam in Flick's own code. */
export const Proof = () => (
  <Hold id="proof" className="proof fit">
    <div className="words"><Heading>32 everyday jobs, all done right.</Heading><Rise><p>TerpPilot, another free helper, tried the same ones.</p></Rise></div>
    <div className="score">{results.who.map((w, k) => <div key={w.name}><Dial right={w.right} of={w.of} small={!!k} /><p className="of">{w.name}<span>{w.right} of {w.of} right</span></p></div>)}</div>
    <Rise><p className="needs">{results.note} <a href={CODE + results.more}>See them all</a>.</p></Rise>
  </Hold>
)
