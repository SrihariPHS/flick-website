import { MotionConfig, motion, useInView, useMotionValueEvent, useScroll, useTransform, type MotionValue } from 'motion/react'
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { GlassNavbar } from '@/components/easyui/glass-navbar'
import { PressButton } from '@/components/easyui/press-button'
import { BouncyAccordion } from '@/components/motion/bouncy-accordion'
import { CopyButton } from '@/components/motion/copy-button'
import { ExpandingArrowLink } from '@/components/motion/expanding-arrow-link'
import { ScrollProgress } from '@/components/motion/scroll-progress'
import { ScrollReveal } from '@/components/motion/scroll-reveal'
import { SmoothScroll, useSmoothScroll } from '@/components/motion/smooth-scroll'
import { Tabs, TabsList, TabsTrigger } from '@/components/motion/tabs'
import { TextMorph } from '@/components/motion/text-morph'
import { TextReveal } from '@/components/motion/text-reveal'
import { endCall, say as ask, stop } from '@/flick/brain'
import { Desk } from '@/flick/Desk'
import { get, useFlick } from '@/flick/store'
import { clamp, onWindows, still, useClock } from '@/platform'
import { Beats, Done, Told } from '@/ui/Pill'
import { NavGlass } from './NavGlass'
import { results } from './results'
import { say, Scene, tap } from './scene/Scene'

const CODE = 'https://github.com/SrihariPHS/Flick'

const Heading = ({ children }: { children: string }) => <TextReveal as="h2" whileInView text={children} stagger={0.05} blur={still ? 0 : 14} yOffset="30%" />
const Get = ({ children = 'Get Flick' }: { children?: string }) => <a className="get" href="#get">{children}</a>
/** Where the big pointer rests while this part of the page is up. `size` is how wide it is. */
const Hand = ({ act, size, x, y, className }: { act: string; size?: number; x?: number; y?: number; className?: string }) => <i className={className ?? 'spot'} data-hand={act} data-size={size} data-x={x} data-y={y} aria-hidden="true" />

/** The page's colour changes between parts, so words that only suit one colour come and go with it. */
function useWhile(part: RefObject<HTMLElement | null>, first = false) {
  const come = useScroll({ target: part, offset: ['start end', 'start start'] }).scrollYProgress, leave = useScroll({ target: part, offset: ['end end', 'end start'] }).scrollYProgress
  return useTransform(() => (first ? 1 : clamp((come.get() - 0.42) / 0.28)) * (1 - clamp((leave.get() - 0.12) / 0.3)))
}

const places = [{ id: 'try', label: 'Try it', href: '#try' }, { id: 'learn', label: 'Learn', href: '#learn' }, { id: 'safe', label: 'Your say', href: '#safe' }]

function Nav() {
  const { scrollTo, scrollY } = useSmoothScroll()
  const [at, setAt] = useState('')
  const [away, setAway] = useState(false)
  const [tone, setTone] = useState('morning')
  useMotionValueEvent(scrollY, 'change', () => {
    const under = [...document.querySelectorAll<HTMLElement>('[data-tone]')].filter((s) => s.getBoundingClientRect().top < innerHeight * 0.42).at(-1)?.dataset.tone ?? 'morning'
    if (under !== tone) setTone(under)
    const here = [...places, { id: 'five' }, { id: 'get' }].filter((p) => document.getElementById(p.id)!.getBoundingClientRect().top < innerHeight * 0.5).sort((a, b) => document.getElementById(a.id)!.offsetTop - document.getElementById(b.id)!.offsetTop).at(-1)?.id ?? ''
    if (here !== at) setAt(here)
    // The foot of the page has the same links, so the menu steps aside for it.
    setAway(document.querySelector('.foot-word')!.getBoundingClientRect().top < 84)
  })
  useEffect(() => {
    const go = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]')
      if (!a || e.metaKey || e.ctrlKey) return
      const to = document.querySelector<HTMLElement>(a.hash || '#top'); if (!to) return
      e.preventDefault(); history.replaceState(null, '', a.hash)
      // Leaves gently, glides, and settles. Further away takes longer, but never so long that you wait.
      const far = Math.abs(to.getBoundingClientRect().top) / innerHeight
      scrollTo(to, { duration: Math.min(4.2, 1.9 + far * 0.3), easing: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2) })
      if (a.classList.contains('skip')) to.focus({ preventScroll: true })
    }
    document.addEventListener('click', go); return () => document.removeEventListener('click', go)
  }, [scrollTo])
  const dark = tone === 'noon' || tone === 'night'
  return (
    <div className="nav" data-tone-now={tone} data-dark={dark || undefined} data-away={away || undefined} inert={away}>
      <NavGlass white={dark} />
      <GlassNavbar key={at === '' ? 'top' : 'page'} glass={false} sticky={false} activeId={at || 'none'} brandHref="#top" brand={<span className="brand"><img src="./flick.svg" width={36} height={36} alt="" />Flick</span>} items={places} cta={<a className="nav-get" href="#get">Get it free</a>} />
      <ScrollProgress className="progress" height={3} />
    </div>
  )
}

/* ---------- the opening */
const jobs = [
  ['Put dinner on Friday at seven', 'Dinner is on Friday at 7.'],
  ['Fill in my receipts from this week', 'Added 8 receipts.'],
  ['Rename my trip notes', 'Renamed 3 notes.'],
] as const

/** The pill at the pointer's side: a request is written, the pointer clicks its way through it, and the answer comes back. */
function Little() {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box)
  const [job, setJob] = useState(0), [n, setN] = useState(still ? 99 : 0), [step, setStep] = useState<'ask' | 'work' | 'done'>(still ? 'done' : 'ask')
  useEffect(() => {
    if (still || !seen) return
    let on = true; const waits: number[] = [], after = (ms: number, f: () => void) => waits.push(window.setTimeout(() => on && f(), ms))
    const words = jobs[job][0], start = job ? 300 : 1500
    setN(0); setStep('ask')
    for (let i = 1; i <= words.length; i++) after(start + i * 42, () => setN(i))
    const sent = start + words.length * 42 + 650
    after(sent, () => { setStep('work'); tap() }); after(sent + 800, tap); after(sent + 1500, tap); after(sent + 2250, () => setStep('done')); after(sent + 5200, () => setJob((j) => (j + 1) % jobs.length))
    return () => { on = false; waits.forEach(clearTimeout) }
  }, [job, seen])
  const [words, answer] = jobs[job]
  return (
    <div className="little" ref={box} aria-hidden="true">
      <span className="little-mark">{step === 'work' ? <Beats /> : step === 'done' ? <Done /> : <Told />}</span>
      <p>{step === 'ask' ? <>{words.slice(0, n)}<i className="caret" /></> : <TextMorph>{step === 'work' ? 'Working…' : answer}</TextMorph>}</p>
    </div>
  )
}

const Hero = () => { const box = useRef<HTMLElement>(null), opacity = useWhile(box, true); return (
  <section ref={box} className="hero" id="top" data-act="burst" data-tone="morning">
    <Hand act="burst" size={250} className="hero-spot" />
    <motion.div className="hero-words" style={{ opacity }}>
      <TextReveal as="h1" text={['Just ask. Flick', 'does the clicking.']} stagger={0.1} blur={still ? 0 : 22} yOffset="24%" />
      <div className="hero-foot"><Little />
        <ScrollReveal delay={0.45} y={22} blur={10} amount="some"><p>Flick is a free helper for your Mac or PC. Say or type what you need, and it opens the apps, presses the buttons and fills things in while you watch.</p></ScrollReveal>
        <ScrollReveal delay={0.6} y={22} blur={10} amount="some" className="acts"><Get /><ExpandingArrowLink href="#try">Try it here first</ExpandingArrowLink></ScrollReveal>
      </div>
    </motion.div>
  </section>
) }

/* ---------- talking */
const spoken = 'Put dinner on Saturday at seven. Actually, make it Friday.'.split(' ')
function Word({ children, at, i }: { children: string; at: MotionValue<number>; i: number }) {
  const start = i < 6 ? 0.03 + i * 0.05 : 0.42 + (i - 6) * 0.055, clear = useTransform(at, [start, start + 0.07], [0, 1])
  const opacity = useTransform(clear, [0, 1], [0.2, 1]), filter = useTransform(clear, (v) => (v >= 1 ? 'none' : `blur(${(1 - v) * 0.06}em)`))
  return <motion.span style={still ? undefined : { opacity, filter }}>{children} </motion.span>
}
const week = [['Thu', '10'], ['Fri', '11'], ['Sat', '12'], ['Sun', '13']]

/** Scrolling is speaking. Dinner goes on Saturday, you change your mind, and it moves before you have finished the sentence. */
function Talk() {
  const box = useRef<HTMLElement>(null)
  const { scrollYProgress: p } = useScroll({ target: box, offset: ['start start', 'end end'] })
  const [part, setPart] = useState(still ? 2 : 0), opacity = useWhile(box)
  useMotionValueEvent(p, 'change', (v) => {
    const now = v < 0.34 ? 0 : v < 0.6 ? 1 : 2
    if (now !== part && !still) { setPart(now); tap() }
    // Loud while words are coming, quiet in between.
    say.voice = v > 0.01 && v < 0.36 ? 0.5 + 0.5 * Math.abs(Math.sin(v * 90)) : v > 0.4 && v < 0.68 ? 0.55 + 0.45 * Math.abs(Math.sin(v * 84)) : 0
  })
  return (
    <section className="talk" ref={box} data-act="voice" data-tone="noon" aria-labelledby="talk-title">
      <div className="talk-pin">
        <motion.div className="talk-words" style={{ opacity }}>
          <p className="spoken">{spoken.map((w, i) => <Word key={i} at={p} i={i}>{w}</Word>)}</p>
          <h2 id="talk-title" className="small-title">Change your mind halfway through.</h2>
          <p>Flick keeps listening while it works. If you say something different, it drops the old plan and follows the new one, so you never have to start again.</p>
        </motion.div>
        <div className="week glass">
          {week.map(([d, date], i) => <div key={d} className="day"><p>{d}<b>{date}</b></p>{i === 0 && <span className="event quiet-event">Lunch<small>12 pm</small></span>}{i === 3 && <span className="event quiet-event late">Swim<small>4 pm</small></span>}</div>)}
          <motion.span className="event dinner" initial={false} animate={{ x: part === 2 ? '-100%' : '0%', opacity: part ? 1 : 0, scale: part ? 1 : 0.9 }} transition={still ? { duration: 0 } : { type: 'spring', duration: 1, bounce: 0 }}><span>Dinner<small>7 pm</small></span><Hand act="voice" size={74} x={0.5} y={0.5} className="on-event" /></motion.span>
        </div>
      </div>
    </section>
  )
}

/* ---------- trying it */
const ideas = ['Put dinner on Friday at 7', 'Fill in my receipts', 'Tell Maya I’m on my way', 'Draw a sailboat', 'Find a quiet walk', 'What’s the weather?']
const REST = 3.4

/** The practice computer. It works through a few requests by itself until you touch it; after that it only suggests. */
function Try() {
  const s = useFlick()
  const [mine, setMine] = useState(still)
  const [next, setNext] = useState(0)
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
    <section className="try" id="try" data-act="halo" data-tone="pale" tabIndex={-1}>
      <div className="center"><Heading>Go on, ask it something.</Heading>
        <ScrollReveal><p>This is a pretend computer, but Flick really does work on it. Pick one of these, or type your own request in the little bar at the top. Nothing you write leaves this page.</p></ScrollReveal>
        <ScrollReveal className="ideas" delay={0.08}>{ideas.map((i) => <PressButton key={i} variant="secondary" className="idea" onClick={() => pick(i)}>{i}</PressButton>)}</ScrollReveal></div>
      <div className="desk-pane glass" ref={ref}><div className="desk-room"><Desk onUse={use} idea={{ text: ideas[next], t: t / REST, playing: free && !mine, go: () => { use(); go(next) } }} /></div></div>
    </section>
  )
}

/* ---------- being shown */
const notes = ['Open Display. That’s where the size of everything lives.', 'Pick a bigger size. You’ll see the words change straight away.', 'Happy with it? Press Done.']
const sizes = ['Small', 'Medium', 'Large']
function Learn() {
  const [at, setAt] = useState(0)
  const [size, setSize] = useState(0)
  const box = useRef<HTMLDivElement>(null)
  const next = (n: number) => { if (at === n) { setAt(n + 1); tap() } }
  const say3 = at < 3 ? notes[at] : 'That’s it. Next time you’ll know where to look.'
  const Note = ({ n }: { n: number }) => <span className="note" data-gone={at > n || undefined} data-now={at === n || undefined} aria-hidden="true">{n + 1}{at === n && <Hand act="ring" size={62} x={0.62} y={0.72} className="on-note" />}</span>
  return (
    <section className="learn" id="learn" data-act="ring" data-tone="late" tabIndex={-1}>
      <div className="learn-words">
        <Heading>Rather learn it yourself? It’ll show you.</Heading>
        <ScrollReveal><p>Ask “show me how” and Flick puts numbered notes on the real buttons, on your own screen. Press what it points to and that note goes away. Here’s someone whose words are too small to read, so go on and help them.</p></ScrollReveal>
      </div>
      <ScrollReveal className="learn-art" delay={0.08}><div data-box="frame">
        <div className="prefs glass" ref={box}>
          <div className="prefs-side"><p>Settings</p>
            <button type="button" data-on={at === 0 || undefined} onClick={() => { setAt(0); setSize(0) }}>Sound</button>
            <button type="button" data-on={at > 0 || undefined} onClick={() => next(0)}>Display<Note n={0} /></button>
            <span>Battery</span><span>Wi-Fi</span></div>
          <div className="prefs-main">
            <div className="prefs-page" inert={at > 0} data-hide={at > 0 || undefined}><h3>Sound</h3><p className="faint">Volume</p><i className="bar-line"><i /></i><p className="faint low">Play a sound when mail arrives</p></div>
            <div className="prefs-page" inert={at === 0} data-hide={at === 0 || undefined}><h3>Display</h3>
              <p className="sample" style={{ fontSize: ['15px', '19px', '24px'][size] }}>The train to the coast leaves at 9:40.</p>
              <div className="sizes" role="group" aria-label="Text size">{sizes.map((s, i) => <button key={s} type="button" aria-pressed={size === i} onClick={() => { setSize(i); if (i) next(1) }}>{s}</button>)}<Note n={1} /></div>
              <button type="button" className="done" onClick={() => next(2)}>Done<Note n={2} /></button></div>
          </div>
        </div>
        <div className="guide glass"><span className="guide-mark">{at < 3 ? <Told /> : <Done />}</span><p aria-live="polite">{say3}</p>{at === 3 && <button type="button" className="again" onClick={() => { setAt(0); setSize(0) }}>Show me again<Hand act="ring" size={62} x={0.8} y={0.7} className="on-yes" /></button>}</div></div>
      </ScrollReveal>
    </section>
  )
}

/* ---------- five at once */
const five = [
  { ask: 'Fill in my receipts', now: 'Adding the taxi', end: 'Added 8 receipts.', of: 8 },
  { ask: 'Find a quiet walk', now: 'Reading trail notes', end: 'Found a river walk.', of: 5 },
  { ask: 'Rename my trip notes', now: 'Renaming the second', end: 'Renamed 3 notes.', of: 3 },
  { ask: 'Draw a castle', now: 'Drawing a tower', end: 'Drew a castle.', of: 6 },
  { ask: 'Put dinner on Friday', now: 'Waiting for its turn', end: 'Dinner is on Friday.', of: 4 },
]
function Five() {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { amount: 0.5 })
  const [on, setOn] = useState(0)
  const [t, setT] = useState(still ? 99 : 0)
  useEffect(() => { if (still || !seen) return; const id = setInterval(() => setT((n) => (n > 25 ? 0 : n + 1)), 900); return () => clearInterval(id) }, [seen])
  const done = (i: number) => Math.min(five[i].of, Math.max(0, Math.floor((t - i * 1.3) * 0.62)))
  return (
    <section className="five" id="five" data-act="five" data-tone="dusk" tabIndex={-1}>
      <div className="center"><Heading>Got five things to do? Hand over all five.</Heading>
        <ScrollReveal><p>Press the plus for another Flick, up to five in a row. Each has its own job and remembers its own conversation. They take turns with your screen, and the ones that don’t need it carry on in the background while you do something else.</p></ScrollReveal></div>
      <div className="row-five" ref={box} role="group" aria-label="Five Flicks">
        {five.map((f, i) => { const n = done(i), fin = n >= f.of; return (
          <div key={f.ask} className="one"><i className="one-burst" data-five aria-hidden="true">{on === i && <Hand act="five" size={52} className="spot" />}</i>
            <button type="button" className="one-pill glass" aria-pressed={on === i} onClick={() => { setOn(i); tap() }}>
              <span className="one-top">{fin ? <Done /> : <Beats />}<b>{f.ask}</b></span>
              <span className="one-now"><TextMorph>{fin ? f.end : f.now}</TextMorph></span>
              <span className="dots" aria-hidden="true">{Array.from({ length: f.of }, (_, k) => <i key={k} data-on={k < n || undefined} />)}</span>
            </button></div>) })}
      </div>
    </section>
  )
}

/* ---------- your say */
function Safe() {
  const box = useRef<HTMLElement>(null), opacity = useWhile(box)
  const [state, setState] = useState<'ask' | 'sent' | 'kept'>('ask')
  const choose = (s: typeof state) => { setState(s); say.open = s === 'sent'; if (s !== 'ask') tap() }
  useEffect(() => () => { say.open = false }, [])
  return (
    <section ref={box} className="safe" id="safe" data-act="gate" data-tone="night" tabIndex={-1}>
      <motion.div className="safe-words" style={{ opacity }}><Heading>Nothing goes out that you didn’t ask for.</Heading>
        <ScrollReveal><p>Tell Flick to send something and it checks who it’s for and what it says, then sends it. If you never asked for that, or it’s about to delete or pay, it stops and shows you first. Say no and it leaves things as they are.</p></ScrollReveal>
        <ScrollReveal delay={0.06}><ul className="facts"><li>It never reads what’s in a password box.</li><li>On a Mac, your voice is turned into words on the Mac itself.</li><li>You choose which apps it’s allowed to use.</li></ul></ScrollReveal></motion.div>
      <ScrollReveal className="safe-art" delay={0.08}>
        <div className="letter glass">
          <p className="to"><i>M</i>Maya</p>
          <p className="theirs">Are we still on for tonight?</p>
          <p className="ours" data-sent={state === 'sent' || undefined}>Yes! I’m on my way.</p>
          <div className="consent" aria-live="polite">
            <p><TextMorph>{state === 'ask' ? 'It’s written, not sent. Send it?' : state === 'sent' ? 'Sent to Maya.' : 'Left it for you to send.'}</TextMorph></p>
            <div className="yesno" data-off={state !== 'ask' || undefined}>
              <span inert={state !== 'ask'}><button type="button" onClick={() => choose('kept')}>No</button><button type="button" className="yes" onClick={() => choose('sent')}>Yes, send it{state === 'ask' && <Hand act="gate" size={66} x={0.86} y={0.66} className="on-yes" />}</button></span>
              <button type="button" className="again" inert={state === 'ask'} onClick={() => choose('ask')}>Ask me again{state !== 'ask' && <Hand act="gate" size={66} x={0.9} y={0.66} className="on-yes" />}</button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  )
}

/* ---------- how well it does. Every number comes from test/exam in Flick's own code. */
function Proof() {
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { once: true, amount: 0.35 })
  return (
    <section className="proof" data-act="calm" data-tone="dawn">
      <div className="proof-pane glass" ref={box}>
        <h2 className="mid">Tested on jobs it had never seen</h2>
        <p className="proof-say">{results.jobs} everyday jobs on made-up websites, from changing a table booking to finding a cost in a tax return. Flick and TerpPilot, another free helper, got the same jobs on the same Mac, each with the Claude models it comes set up with. Where both got it right, Flick took about a third less time.</p>
        <div className="proof-rows">{results.who.map((w) => (
          <div key={w.name} className="proof-row" data-ours={w.name === 'Flick' || undefined}>
            <p><b>{w.name}</b><span>{w.right} of {w.of} right</span></p>
            <div className="field" role="img" aria-label={`${w.name} got ${w.right} of ${w.of} right`}>{Array.from({ length: w.of }, (_, i) => <i key={i} data-on={(i < w.right && (seen || still)) || undefined} style={{ transitionDelay: `${still ? 0 : i * 9}ms` }} />)}</div>
          </div>))}</div>
        <p className="needs">{results.note} <a href={CODE + results.more}>See every result</a>.</p>
      </div>
    </section>
  )
}

/* ---------- getting it */
const MAC = 'curl -fsSL https://flick.inkwork.studio/mac.txt | bash', PC = 'irm https://flick.inkwork.studio/windows.txt | iex'
const Line = ({ line, on }: { line: string; on: boolean }) => <div className="command"><code>{line}</code><CopyButton value={line} showLabel className="copy" />{on && <Hand act="rise" size={66} className="on-copy" />}</div>
const Way = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <motion.div className="way-box glass" inert={!on} aria-hidden={!on} initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 14, visibility: on ? 'visible' : 'hidden' }} transition={{ type: 'spring', duration: 0.7, bounce: 0, visibility: { delay: on ? 0 : 0.35, duration: 0 } }}>{children}</motion.div>
)
const questions = [
  ['What do I need?', 'A ChatGPT account. Setup fetches everything else for you. If you’d rather use Claude, Flick works with that too.'],
  ['Does it cost anything?', 'Flick is free. The thinking is done by your own ChatGPT or Claude account, so it counts towards whatever limits your plan has.'],
  ['What does Flick see?', 'The words you say or type, and the window it’s working in. Those go to ChatGPT or Claude so it can decide what to do. It skips password boxes, and private mode keeps nothing afterwards.'],
  ['Can it get things wrong?', 'Yes. This is an early version, and it can mishear you or miss a step. Start with jobs you can undo, and have a quick look when it says it’s finished.'],
  ['How do I open it?', 'On a Mac, press Command and the right arrow to type, or Command and full stop to talk. On a PC, it’s Control, Alt and the right arrow, or Control, Alt and full stop.'],
  ['Does it work with Nook?', 'Yes. If you have Nook, Flick can live in the notch at the top of your Mac, so there’s nothing floating on the screen.'],
]
function Start() {
  const [way, setWay] = useState(onWindows ? 'pc' : 'mac')
  return (
    <>
      <section className="start" id="get" data-act="rise" data-tone="dawn" tabIndex={-1}>
        <div className="sun" data-box="sun"><Heading>Give it a try tomorrow morning.</Heading>
        <ScrollReveal><p className="start-say">Flick is free, and it takes a few minutes to set up.</p></ScrollReveal>
        <Tabs value={way} onValueChange={setWay} variant="segment"><TabsList aria-label="Your computer" className="ways" wrapperClassName="ways-row glass"><TabsTrigger value="mac" className="way">Mac</TabsTrigger><TabsTrigger value="pc" className="way">Windows</TabsTrigger></TabsList></Tabs></div>
        <div className="ways-boxes">
          <Way on={way === 'mac'}>
            <h3>Paste one line, and your Mac puts Flick together.</h3>
            <Line line={MAC} on={way === 'mac'} />
            <ol><li>Open the Terminal app on your Mac.</li><li>Paste the line and press Return.</li><li>When Flick opens, it asks for the permissions it needs.</li></ol>
            <p className="needs">For Macs with an M-series chip and macOS 26 or later. The line builds Flick on your own Mac. If Apple’s developer tools aren’t there yet, their installer opens: finish it, then paste the line again. You can <a href={CODE + '/blob/main/install.sh'}>read what the line does</a> first.</p>
          </Way>
          <Way on={way === 'pc'}>
            <h3>Paste one line, and your PC puts Flick together.</h3>
            <Line line={PC} on={way === 'pc'} />
            <ol><li>Press Start, type PowerShell and press Enter.</li><li>Paste the line and press Enter.</li><li>When Flick opens, sign in with ChatGPT and pick an example to watch.</li></ol>
            <p className="needs">For any 64-bit PC with Windows 10 or 11: Intel, AMD or ARM. You can <a href={CODE + '/blob/main/Windows/Install.ps1'}>read what the line does</a> first.</p>
          </Way>
        </div>
      </section>
      <Proof />
      <section className="ask-more" data-act="calm" data-tone="dawn">
        <div className="asks glass"><h2 className="mid">Things people ask</h2>
          <BouncyAccordion className="questions" collapsible={false} defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))} classNames={{ item: 'q-item', trigger: 'q-trigger', title: 'q-title', chevron: 'q-chevron', description: 'q-text' }} /></div>
      </section>
    </>
  )
}

const links = [
  { title: 'On this page', items: [['Try it here', '#try'], ['Learn with it', '#learn'], ['Your say', '#safe'], ['Back to the top', '#top']] },
  { title: 'Flick', items: [['Get it', '#get'], ['How it’s made', CODE], ['Report a problem', CODE + '/issues/new?labels=bug'], ['Share an idea', CODE + '/issues/new?labels=enhancement']] },
  { title: 'More from me', items: [['Nook', 'https://nook.inkwork.studio'], ['Parakey', 'https://parakey.inkwork.studio'], ['ClipSync', 'https://clipsync.inkwork.studio'], ['Everything else', 'https://inkwork.studio']] },
]

/** The name, with the pointer landing on the dot of the i. */
function Foot() {
  const word = useRef<HTMLParagraphElement>(null), here = useInView(word, { amount: 0.7 })
  useEffect(() => { if (!here || still) return; const t = setTimeout(tap, 900); return () => clearTimeout(t) }, [here])
  return (
    <footer className="foot" data-act="dot" data-tone="morning">
      <p className="foot-word" ref={word} aria-hidden="true">Fl<span>ı<Hand act="dot" size={0.0475 * Math.min(innerWidth, 2200) * (innerWidth < 861 ? 1.6 : 1)} x={0.5} y={0.5} className="on-dot" /></span>ck</p>
      <div className="foot-pane glass">
        <div className="foot-top">
          <div className="foot-say"><p>A free helper that works your Mac or PC for you. Made by <a href="https://inkwork.studio">Srihari Dhanasekaran</a>.</p><Get /></div>
          {links.map((l) => <nav key={l.title} aria-label={l.title}><h3>{l.title}</h3><ul>{l.items.map(([name, to]) => <li key={name}><a href={to}><span>{name}</span></a></li>)}</ul></nav>)}
        </div>
        <p className="credits">Lettering is Onest. Page components from <a href="https://beui.dev">beUI</a> and <a href="https://easyui.site">EasyUI</a>. Mac is a trademark of Apple Inc., Windows of Microsoft, ChatGPT of OpenAI and Claude of Anthropic. None of them made or endorsed Flick.</p>
      </div>
    </footer>
  )
}

export const App = () => (
  <MotionConfig transition={{ type: 'spring', duration: 0.7, bounce: 0 }}><SmoothScroll lerp={0.075} wheelMultiplier={0.62}>
    <a className="skip" href="#try">Skip to the practice computer</a>
    <Scene />
    <Nav />
    <main><Hero /><Talk /><Try /><Learn /><Five /><Safe /><Start /></main>
    <Foot />
  </SmoothScroll></MotionConfig>
)
