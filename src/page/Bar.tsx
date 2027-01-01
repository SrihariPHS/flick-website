import type { CSSProperties, ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, CircleStop, MessageCircle, Paperclip, Plus, X } from 'lucide-react'
import { still } from '@/platform'
import { HandIcon, MicIcon, PauseIcon, SendIcon, StopIcon } from '@/ui/Icons'

/* Flick as it really looks on a Mac, to the measurements in Pill.swift, Flicks.swift and Activity.swift:
   344 by 42, dark glass, a small grip at the top, and three beating dots in that Flick's own colour. */

export const hues = ['#00dac3', '#75c4ff', '#c4adff', '#ffa1cc', '#dbe378']
export type BarProps = {
  /** Which Flick this is. Each one keeps its own colour. */
  hue?: number
  at: 'type' | 'work' | 'done' | 'told' | 'kept' | 'ask'
  text?: ReactNode; note?: string
  /** Folded down to the capsule a waiting Flick becomes. */
  small?: boolean
  /** The round key beside it that starts another one. */
  plus?: boolean
  /** Whatever it says or asks, under the first row. */
  children?: ReactNode; className?: string; zoom?: number
}
const swap = { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, transition: { duration: 0.08 } }, transition: { duration: still ? 0 : 0.22 } }
const Windows = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round"><path d="M6.500 16.500H5A2.500 2.500 0 0 1 2.500 14V6.500A2.500 2.500 0 0 1 5 4h9.500A2.500 2.500 0 0 1 17 6.500" strokeLinecap="round" /><rect x="7" y="8" width="14.500" height="11.500" rx="2.500" /></svg>
const Dots = () => <span className="bar-dots">{[0, 1, 2].map((i) => <i key={i} style={{ animationDelay: `${i * 0.17}s` }} />)}</span>

export function Bar({ hue = 0, at, text, note, small, plus, children, className = '', zoom }: BarProps) {
  const over = at === 'done' || at === 'kept' || at === 'told'
  return (
    <div className={`bar-row ${className}`} style={{ '--hue': hues[hue], zoom } as CSSProperties}>
      <div className="bar" data-small={small || undefined}>
        <i className="bar-grip" />
        <div className="bar-top">
          <span className="bar-key"><AnimatePresence initial={false} mode="popLayout"><motion.span key={at === 'type' ? 'clip' : over ? at : at === 'ask' ? 'hand' : 'dots'} {...swap}>
            {at === 'type' ? <Paperclip size={16} strokeWidth={2.4} /> : at === 'done' ? <span className="bar-check"><Check size={11} strokeWidth={4} /></span> : at === 'kept' ? <CircleStop size={18} strokeWidth={2.4} className="bar-kept" /> : at === 'told' ? <span className="bar-hue"><MessageCircle size={17} fill="currentColor" strokeWidth={1} /></span> : at === 'ask' ? <span className="bar-hue"><HandIcon size={19} /></span> : <Dots />}
          </motion.span></AnimatePresence></span>
          <span className="bar-text"><AnimatePresence initial={false} mode="popLayout"><motion.span key={`${at}${at === 'type' ? '' : text}`} {...swap} data-kind={at}>{text ?? <em>Ask Flick…</em>}{note && <small>{note}</small>}</motion.span></AnimatePresence></span>
          <span className="bar-keys">
            {at === 'work' ? <><span className="bar-key"><Windows /></span><span className="bar-key"><PauseIcon size={16} /></span><span className="bar-key"><StopIcon size={16} /></span></>
              : at === 'ask' ? <span className="bar-key"><StopIcon size={16} /></span>
              : <>{at === 'type' && text ? <span className="bar-key bar-send"><SendIcon size={17} /></span> : <span className="bar-key"><MicIcon size={17} /></span>}<span className="bar-key"><X size={16} strokeWidth={2.6} /></span></>}
          </span>
          <span className="bar-key bar-x"><X size={15} strokeWidth={2.7} /></span>
        </div>
        {children}
      </div>
      {plus && <span className="bar-plus"><Plus size={17} strokeWidth={2.5} /></span>}
    </div>
  )
}

/** The three buttons at the corner of every window. */
export const Lights = () => <span className="lights" aria-hidden="true"><i /><i /><i /></span>
