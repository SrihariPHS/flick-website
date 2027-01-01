import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { useInView } from 'motion/react'
import { Bluetooth, ChevronLeft, ChevronRight, Cog, Flower2, HardDrive, Laptop, Moon, RefreshCw, Search, Sun, Volume2, Wifi, type LucideIcon as Icon } from 'lucide-react'
import { Button } from '@/components/motion/button/base'
import { Card } from '@/components/motion/card'
import { RangeSlider } from '@/components/motion/range-slider'
import { Switch } from '@/components/motion/switch'
import { endCall, say as ask, stop } from '@/flick/brain'
import { Desk } from '@/flick/Desk'
import { get, useFlick } from '@/flick/store'
import { still, useClock } from '@/platform'
import { View } from '@/view/View'
import { Bar, Lights } from './Bar'
import { Open, Tip } from './Grow'
import { Hold } from './Hold'
import { Heading, Rise } from './parts'

const ideas = ['Put dinner on Friday at 7', 'Fill in my receipts', 'Tell Maya I’m on my way', 'Draw a sailboat']
const REST = 3.4
/** The practice computer. It works through a few requests by itself until you touch it; after that it only suggests. */
export function Try() {
  const s = useFlick()
  const [mine, setMine] = useState(still), [next, setNext] = useState(0)
  const free = !s.busy && !s.access && !s.draft && !s.call
  const { ref, t, setT, seen } = useClock(free && !still, 0, 0.6)
  const go = useCallback((i: number) => { ask(ideas[i]); setNext((i + 1) % ideas.length); setT(0) }, [setT])
  useEffect(() => {
    if (!free || t < REST || !seen) return
    if (mine) { setNext((next + 1) % ideas.length); setT(0); return }
    go(next); if (next === 2) setMine(true) // ends on the one that needs an answer from you
  }, [free, t, next, mine, seen, go, setT])
  useEffect(() => { if (!free) setT(0) }, [free, setT])
  const use = useCallback(() => setMine(true), [])
  const pick = (text: string) => { setMine(true); if (get().busy) stop(); if (get().call) endCall(); setTimeout(() => ask(text), still ? 0 : 260) }
  return (
    <Hold id="try" className="fit">
      <div className="words"><Heading>Go on, ask it something.</Heading><Rise><p>A pretend computer that Flick really works on. Nothing you write leaves this page.</p></Rise></div>
      <Rise className="ideas">{ideas.map((i) => <Button key={i} variant="bare" size="bare" className="idea" onClick={() => pick(i)}>{i}</Button>)}</Rise>
      <Tip className="screen-tip"><Card className="screen" ref={ref}><div className="desk-room"><Desk onUse={use} idea={{ text: ideas[next], t: t / REST, playing: free && !mine, go: () => { use(); go(next) } }} /></div></Card></Tip>
    </Hold>
  )
}

const tiles: [string, string, Icon][][] = [
  [['Wi-Fi', '#0a84ff', Wifi], ['Bluetooth', '#0a84ff', Bluetooth]],
  [['General', '#8e8e93', Cog], ['Displays', '#0a84ff', Sun], ['Wallpaper', '#22b8dc', Flower2]],
  [['Sound', '#ff375f', Volume2], ['Focus', '#5e5ce6', Moon]],
]
const Tile = ({ of: I, tint, big }: { of: Icon; tint: string; big?: boolean }) => <i className="tile" data-big={big || undefined} style={{ background: tint }}><I size={big ? 26 : 13} strokeWidth={2.2} /></i>
const question = 'How do I make words bigger?'
const guide = [['Press 1 to open Displays', 'To make the words bigger'], ['Now press 2, Larger Text', 'To make the words bigger'], ['There. Bigger words.', 'Next time you’ll know the way']]
const sizes = [['Larger Text', 15], ['', 12], ['Default', 10], ['', 8], ['More Space', 6.5]] as const
/** A Mac with words too small to read. Someone asks how to fix it, Flick marks the real buttons in order, and the visitor presses them. */
export function Learn() {
  const [at, setAt] = useState(0), [size, setSize] = useState(3), [tone, setTone] = useState(true), [light, setLight] = useState(70)
  // 0 waiting to be seen, 1 the question is typed, 2 Flick looks for the buttons, 3 they are marked
  const [told, setTold] = useState(still ? 3 : 0), [typed, setTyped] = useState(0), [run, setRun] = useState(0)
  const mac = useRef<HTMLDivElement>(null), seen = useInView(mac, { once: true, amount: 0.6 })
  useEffect(() => {
    if (still || !seen) return
    const waits: number[] = [], after = (ms: number, f: () => void) => waits.push(window.setTimeout(f, ms)), sent = 700 + question.length * 38 + 500
    const reach = (n: number) => setTold((v) => Math.max(v, n)) // someone may have pressed the button already
    after(300, () => reach(1)); for (let i = 1; i <= question.length; i++) after(700 + i * 38, () => setTyped(i))
    after(sent, () => reach(2)); after(sent + 1300, () => reach(3))
    return () => waits.forEach(clearTimeout)
  }, [seen, run])
  const again = () => { setAt(0); setSize(3); if (!still && at > 0) { setTold(0); setTyped(0); setRun((n) => n + 1) } }, page = at > 0
  const Note = ({ n }: { n: number }) => <span className="note" data-gone={at > n || undefined} data-now={(told === 3 && at === n) || undefined} aria-hidden="true"><b>{n + 1}</b></span>
  return (
    <Hold id="learn" className="fit">
      <div className="words"><Heading>Or let it show you how.</Heading><Rise><p>Ask how, and Flick marks the real buttons for you to press.</p></Rise></div>
      <Open className="learn-open"><View name="pale" className="frame learn-art" x={0.45} y={0.5} haze={0}>
        <div className="learn-bar" aria-live="polite"><Bar at={told < 2 ? 'type' : told === 2 ? 'work' : at < 2 ? 'told' : 'done'} text={told < 2 ? (typed ? <>{question.slice(0, typed)}<i className="caret" /></> : undefined) : told === 2 ? 'Working…' : guide[at][0]} note={told < 2 ? undefined : told === 2 ? 'Finding the right buttons' : guide[at][1]} /></div>
        <div className="mac" ref={mac} style={{ '--big': [1, 0.93, 0.86, 0.8, 0.74][size] } as CSSProperties}>
          <Tip className="prefs-tip" from={34}><Card className="prefs">
            <aside><Lights /><span className="find"><Search size={12} strokeWidth={2.4} />Search</span>
              {tiles.map((group, g) => <div key={g}>{group.map(([name, tint, I]) => name === 'General' || name === 'Displays'
                ? <Button key={name} variant="bare" size="bare" data-on={(name === 'Displays') === page || undefined} onClick={() => { if (name === 'General') again(); else if (at === 0) { setTold(3); setAt(1) } }}><Tile of={I} tint={tint} />{name}{name === 'Displays' && <Note n={0} />}</Button>
                : <span key={name}><Tile of={I} tint={tint} />{name}</span>)}</div>)}</aside>
            <div className="prefs-main">
              <header><span className="turn"><ChevronLeft size={15} strokeWidth={2.4} /><i /><ChevronRight size={15} strokeWidth={2.4} /></span><b>{page ? 'Displays' : 'General'}</b></header>
              <div className="prefs-page" inert={page} data-hide={page || undefined}>
                <div className="group about"><Tile of={Cog} tint="#8e8e93" big /><b>General</b><p>Software updates, language, AirDrop and more.</p></div>
                <div className="group rows">{([['About', Laptop], ['Software Update', RefreshCw], ['Storage', HardDrive]] as [string, Icon][]).map(([name, I]) => <div key={name} className="row"><Tile of={I} tint="#8e8e93" />{name}<ChevronRight size={13} strokeWidth={2.6} /></div>)}</div>
              </div>
              <div className="prefs-page" inert={!page} data-hide={!page || undefined}>
                <div className="laptop"><span style={{ backgroundImage: 'url(./view/coast.webp)' }} /><b>Built-in Display</b></div>
                <div className="group sizes" role="group" aria-label="Text size">{sizes.map(([name, px], i) => <Button key={i} variant="bare" size="bare" pressScale={0.97} aria-pressed={size === i} aria-label={name || (i === 1 ? 'A little larger' : 'A little smaller')} onClick={() => { setSize(i); if (i < 2 && at === 1) setAt(2) }}><span style={{ fontSize: px, backgroundImage: 'url(./view/coast.webp)' }}><i>The train to the coast leaves at 9:40 from platform 2. Bring a coat, some lunch and a good book for the way.</i></span><small>{name || '\u00a0'}</small>{i === 0 && <Note n={1} />}</Button>)}</div>
                <div className="group rows"><div className="row">Brightness<label className="dim-er"><Sun size={12} strokeWidth={2.4} /><RangeSlider showTicks={false} value={light} onValueChange={setLight} aria-label="Brightness" className="slim" /><Sun size={17} strokeWidth={2.2} /></label></div><div className="row">True Tone<span className="switch"><Switch checked={tone} onCheckedChange={setTone} ariaLabel="True Tone" /></span></div></div>
              </div>
            </div>
          </Card></Tip>
        </div>
        <Button variant="bare" size="bare" className="again" data-hide={at < 2 || undefined} inert={at < 2} onClick={again}>Show me again</Button>
      </View></Open>
    </Hold>
  )
}
