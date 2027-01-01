import { useRef, useState, type CSSProperties } from 'react'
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
const hours = [[12, 'Noon'], [14, '2 pm'], [16, '4 pm'], [18, '6 pm'], [20, '8 pm']] as const
/** What was there already: the day, the name, when it starts and how long it takes. */
const plans = [[0, 'Dentist', '2 pm', 14, 1.7, '#b52a70'], [1, 'Lunch', '12 pm', 12, 2, '#6b47c7'], [2, 'Packing', '1 pm', 13, 2, '#86770f'], [3, 'Beach', '1 pm', 13, 5, '#00786e']] as const
const at = (day: number, hour: number, long: number) => ({ '--d': day, '--t': (hour - 11.3) / 10.2, '--h': long / 10.2 }) as CSSProperties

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
            {hours.map(([h, name]) => <div key={h} className="hour" style={at(0, h, 0)}>{name}</div>)}
            {week.map(([d, date], i) => <div key={d} className="day" style={at(i, 0, 0)} data-today={!i || undefined} data-on={part === 3 - i || undefined}>{d}<b>{date}</b></div>)}
            <i className="cal-now" style={at(0, 16.6, 0)} />
            {plans.map(([d, name, time, h, long, c]) => <span key={name} className="event cal-event" style={{ ...at(d, h, long), '--c': c } as CSSProperties}><b>{name}</b><small>{time}</small></span>)}
            <span className="event left" data-on={part === 2 || undefined} style={at(2, 19, 2)} />
            <motion.span className="event dinner" style={at(2, 19, 2)} initial={false} animate={{ x: part === 2 ? 'calc(-100% - 6px)' : '0%', opacity: part ? 1 : 0, scale: part ? 1 : 0.92 }} transition={glide}><b>Dinner</b><small>7 pm</small></motion.span>
          </div>
        </Card>
      </View></motion.div>
    </section>
  )
}
