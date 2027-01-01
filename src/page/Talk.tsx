import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { Card } from '@/components/motion/card'
import { still } from '@/platform'
import { View } from '@/view/View'
import { glide, Heading, Rise, Voice } from './parts'

const spoken = 'Put dinner on Saturday at seven. Actually, make it Friday.'.split(' ')
function Word({ children, at, i }: { children: string; at: MotionValue<number>; i: number }) {
  const start = i < 6 ? 0.06 + i * 0.05 : 0.46 + (i - 6) * 0.055, opacity = useTransform(at, [start, start + 0.06], [0.16, 1])
  return <motion.span style={still ? undefined : { opacity }}>{children} </motion.span>
}
const week = [['Thu', '10'], ['Fri', '11'], ['Sat', '12'], ['Sun', '13']]

/** Scrolling is speaking. Dinner goes on Saturday, you change your mind, and it moves before the sentence is over. */
export function Talk() {
  const box = useRef<HTMLElement>(null), voice = useRef(0)
  const { scrollYProgress: p } = useScroll({ target: box, offset: ['start start', 'end end'] })
  const { scrollYProgress: near } = useScroll({ target: box, offset: ['start end', 'start start'] })
  const clipPath = useTransform(near, (v) => { const k = (1 - v) ** 1.6; return k < 0.001 ? 'none' : `inset(${k * 9}% ${k * 17}% 0% ${k * 17}% round ${36 + k * 40}px)` })
  const [part, setPart] = useState(still ? 2 : 0)
  useMotionValueEvent(p, 'change', (v) => {
    if (!still) setPart(v < 0.38 ? 0 : v < 0.66 ? 1 : 2)
    voice.current = (v > 0.04 && v < 0.4) || (v > 0.44 && v < 0.72) ? 1 : 0
  })
  return (
    <section className="talk" ref={box} aria-labelledby="talk-title">
      <motion.div className="talk-pin" style={still ? undefined : { clipPath }}><View name="water" className="frame talk-view" x={0.4} y={0.04} depth={0.035} haze={0}>
        <div className="talk-top"><Heading id="talk-title">Change your mind.</Heading><Rise><p>It’s still listening while it works.</p></Rise></div>
        <Card className="duo" data-lens>
          <div className="spoken"><Voice level={voice} /><p>{spoken.map((w, i) => <Word key={i} at={p} i={i}>{w}</Word>)}</p></div>
          <div className="week">
            {week.map(([d, date]) => <div key={d} className="day">{d}<b>{date}</b></div>)}
            <motion.span className="event dinner" initial={false} animate={{ x: part === 2 ? 'calc(-100% - 10px)' : '0%', opacity: part ? 1 : 0, scale: part ? 1 : 0.92 }} transition={glide}>Dinner<small>7 pm</small></motion.span>
          </div>
        </Card>
      </View></motion.div>
    </section>
  )
}
