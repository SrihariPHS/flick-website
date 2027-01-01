import { useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react'
import { BouncyAccordion } from '@/components/motion/bouncy-accordion'
import { Card } from '@/components/motion/card'
import { CopyButton } from '@/components/motion/copy-button'
import { Tabs, TabsList, TabsTrigger } from '@/components/motion/tabs'
import { onWindows, still } from '@/platform'
import { Drift, View } from '@/view/View'
import { Open } from './Grow'
import { Hold } from './Hold'
import { CODE, Get, Heading, Rise } from './parts'

const MAC = 'curl -fsSL https://flick.inkwork.studio/mac.txt | bash', PC = 'irm https://flick.inkwork.studio/windows.txt | iex'
const Line = ({ line }: { line: string }) => <Card className="command"><code>{line}</code><CopyButton value={line} showLabel className="copy" /></Card>
const Way = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <motion.div className="way-box" inert={!on} aria-hidden={!on} initial={false} animate={{ opacity: on ? 1 : 0, y: on ? 0 : 12, visibility: on ? 'visible' : 'hidden' }} transition={{ type: 'spring', duration: 0.7, bounce: 0, visibility: { delay: on ? 0 : 0.35, duration: 0 } }}>{children}</motion.div>
)
export function Start() {
  const [way, setWay] = useState(onWindows ? 'pc' : 'mac')
  return (
    <Hold id="get" className="under">
      <Open><View name="dawn" className="frame start" x={0.5} y={0.35} depth={0.04} haze={0.22} air={AIR}>
        <div className="start-words"><Heading>Give it a try tomorrow morning.</Heading><Rise><p>Flick is free, and it takes a few minutes to set up.</p></Rise></div>
        <Rise delay={0.1}><Card className="get-card">
          <Tabs value={way} onValueChange={setWay} variant="segment"><TabsList aria-label="Your computer" className="seg"><TabsTrigger value="mac" className="seg-one">Mac</TabsTrigger><TabsTrigger value="pc" className="seg-one">Windows</TabsTrigger></TabsList></Tabs>
          <div className="ways-boxes">
            <Way on={way === 'mac'}>
              <h3>Paste one line, and your Mac puts Flick together.</h3><Line line={MAC} />
              <ol><li>Open the Terminal app on your Mac.</li><li>Paste the line and press Return.</li><li>When Flick opens, it asks for the permissions it needs.</li></ol>
              <p className="needs">For Macs with an M-series chip and macOS 26 or later. The line builds Flick on your own Mac. If Apple’s developer tools aren’t there yet, their installer opens: finish it, then paste the line again. You can <a href={CODE + '/blob/main/install.sh'}>read what the line does</a> first.</p>
            </Way>
            <Way on={way === 'pc'}>
              <h3>Paste one line, and your PC puts Flick together.</h3><Line line={PC} />
              <ol><li>Press Start, type PowerShell and press Enter.</li><li>Paste the line and press Enter.</li><li>When Flick opens, sign in with ChatGPT and pick an example to watch.</li></ol>
              <p className="needs">For 64-bit Windows 10 or 11 with an Intel or AMD chip. You can <a href={CODE + '/blob/main/Windows/Install.ps1'}>read what the line does</a> first.</p>
            </Way>
          </div>
        </Card></Rise>
      </View></Open>
    </Hold>
  )
}
const AIR: [number, number, number] = [0.93, 0.86, 0.7]

const questions = [
  ['What do I need?', 'A ChatGPT account. Setup fetches everything else for you. If you’d rather use Claude, Flick works with that too.'],
  ['Does it cost anything?', 'Flick is free. The thinking is done by your own ChatGPT or Claude account, so it counts towards whatever limits your plan has.'],
  ['What does Flick see?', 'The words you say or type, and the window it’s working in. Those go to ChatGPT or Claude so it can decide what to do. It never reads what’s in a password box, you choose which apps it can use, and on a Mac your voice is turned into words on the Mac itself.'],
  ['Can it get things wrong?', 'Yes. This is an early version, and it can mishear you or miss a step. Start with jobs you can undo, and have a quick look when it says it’s finished.'],
  ['How do I open it?', 'On a Mac, press Command and the right arrow to type, or Command and full stop to talk. On a PC, it’s Control, Alt and the right arrow, or Control, Alt and full stop.'],
  ['Does it work with Nook?', 'Yes. If you have Nook, Flick can live in the notch at the top of your Mac, so there’s nothing floating on the screen.'],
]
export const Asks = () => (
  <section className="asks"><Heading>Things people ask</Heading>
    <BouncyAccordion className="questions" collapsible={false} defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))} classNames={{ item: 'q-item', trigger: 'q-trigger', title: 'q-title', chevron: 'q-chevron', description: 'q-text' }} /></section>
)

const links = [
  { title: 'Flick', items: [['Back to the top', '#top'], ['How it’s made', CODE], ['Report a problem', CODE + '/issues/new?labels=bug'], ['Share an idea', CODE + '/issues/new?labels=enhancement']] },
  { title: 'More from me', items: [['Nook', 'https://nook.inkwork.studio'], ['Parakey', 'https://parakey.inkwork.studio'], ['ClipSync', 'https://clipsync.inkwork.studio'], ['Everything else', 'https://inkwork.studio']] },
]

// A phone can't show the whole foot at once, so there the name is up a little sooner, while it is still in view.
const narrow = innerWidth <= 960, soon = narrow ? 0.84 : 1, hidden = narrow ? 205 : 145
/** One letter of the name. They wait behind the mountain until you reach the bottom, then come up one after another and settle. */
function Letter({ children, i, at }: { children: string; i: number; at: MotionValue<number> }) {
  const up = useTransform(at, [(0.78 + i * 0.025) * soon, (0.88 + i * 0.025) * soon], [1, 0]), soft = useSpring(up, { stiffness: 42, damping: 13 }), y = useTransform(soft, (v) => `${v * hidden}%`)
  return <motion.span className="foot-letter" style={still ? undefined : { y }}><Drift x={-104 - i * 13} y={-34}>{children}</Drift></motion.span>
}
/** The name comes up behind the last mountain with light on it. They lean opposite ways, so you can see round the peak. */
export function Foot() {
  const box = useRef<HTMLElement>(null), { scrollYProgress: p } = useScroll({ target: box, offset: ['start end', 'end end'] })
  return (
  <footer ref={box} className="foot frame" style={{ background: '#03050a', overflow: 'hidden' }}>
    <View name="peak" className="foot-top" x={0.74} y={0.7} depth={0.075} haze={0}
      behind={<p className="foot-word" aria-hidden="true">{[...'Flick'].map((l, i) => <Letter key={i} i={i} at={p}>{l}</Letter>)}</p>} />
    <div className="foot-rest">
      <div className="foot-say"><p>A free helper that works your Mac or PC for you. Made by <a href="https://inkwork.studio">Srihari Dhanasekaran</a>.</p><Get tone="white" /></div>
      {links.map((l) => <nav key={l.title} aria-label={l.title}><h3>{l.title}</h3><ul>{l.items.map(([name, to]) => <li key={name}><a href={to}><span>{name}</span></a></li>)}</ul></nav>)}
      <p className="credits">Photographs by Romain Dupraz, Alex Shutin, Mario Azzi, Peter Lewis, Jeremiah Davis, Stefan Johnson, Jeremy Bishop, Fré Sonneveld and Nathan Anderson. Lettering is Mona Sans. Page components from <a href="https://beui.dev">beUI</a> and <a href="https://easyui.site">EasyUI</a>. Mac is a trademark of Apple Inc., Windows of Microsoft, ChatGPT of OpenAI and Claude of Anthropic. None of them made or endorsed Flick.</p>
    </div>
  </footer>
  )
}
