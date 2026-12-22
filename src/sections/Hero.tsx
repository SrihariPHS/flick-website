import { useRef, type RefObject } from "react"
import { motion } from "motion/react"
import { ColorSelector, ColorSelectorItem, ColorSelectorList } from "@/components/motion/color-selector"
import { Magnetic } from "@/components/motion/magnetic"
import { PressButton } from "@/components/easyui/PressButton"
import { goTo, page, setTone, useTone } from "@/page"
import { onWindows } from "@/platform"
import { usePart, useScene } from "@/scroll"
import type { Tone } from "@/field"

const tries = ["Make it night", "Draw a sailboat", "Copy the install line", "Show me it in the background"]
const tones: [Tone, string][] = [["blue", "#2f9df5"], ["red", "#f04a44"], ["green", "#2bb981"], ["night", "#0a1737"]]

function Header() {
  const tone = useTone()
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="wrap flex h-[76px] items-center justify-between">
        <span className="flex items-center gap-1.5 text-[21px] font-semibold tracking-[-0.03em]"><img src="/flick.png" alt="" width={40} height={40} />Flick</span>
        <div className="flex items-center gap-2 sm:gap-6">
          <ColorSelector aria-label="Page colour" className="tones" value={tone} onValueChange={(t) => setTone(t as Tone)}>
            <ColorSelectorList className="flex-nowrap gap-1 p-0 sm:gap-2.5">
              {tones.map(([t, c]) => <span key={t} data-dot={t}><ColorSelectorItem value={t} color={c} label={`Make the page ${t}`} className="size-8 border-white/30 bg-white/15" /></span>)}
            </ColorSelectorList>
          </ColorSelector>
          <Magnetic strength={0.22}><PressButton onClick={() => goTo("install")} className="h-11 rounded-full bg-white px-5 text-[15px] font-semibold text-ink hover:bg-ice hover:opacity-100">Get Flick</PressButton></Magnetic>
        </div>
      </div>
    </header>
  )
}

/** One screen that holds still for a screen's worth of scrolling, while the glass (field.ts) comes to the middle and lets you through. */
export function Hero({ slot }: { slot: RefObject<HTMLDivElement | null> }) {
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref)
  const out = { opacity: usePart(p, [0.06, 0.36], [1, 0]), visibility: usePart(p, [0, 0.4, 0.41], ["visible", "visible", "hidden"]) }
  const shifts = [usePart(p, [0, 0.42], [0, -210]), usePart(p, [0.03, 0.45], [0, -170]), usePart(p, [0.06, 0.48], [0, -130])]
  const slant = usePart(p, [0, 0.35], ['"slnt" 0', '"slnt" -12'])
  const under = usePart(p, [0, 0.4], [0, -60])
  return (
    <section ref={ref} id="top" className="relative h-[205svh] motion-reduce:h-auto">
      <div data-screen className="sticky top-0 flex min-h-svh flex-col justify-end overflow-hidden pb-[max(9vh,104px)] pt-24 md:justify-center md:pb-14">
        <Header />
        <div className="wrap">
          <motion.h1 style={{ ...out, fontVariationSettings: slant }} className="display max-w-[11ch] text-[clamp(46px,7.3vw,112px)]">
            {["A companion", "that works", "with you."].map((l, i) => (
              <motion.span key={l} style={{ x: shifts[i] }} className="block"><span className="flicked block whitespace-nowrap" style={{ animationDelay: `${0.12 + i * 0.09}s` }}>{l}</span></motion.span>
            ))}
          </motion.h1>
          <motion.div style={{ ...out, y: under }}>
            <p className="lede rise mt-6 max-w-[30em] text-white" style={{ animationDelay: "0.55s" }}>
              Say what you want done, or type it. Flick opens your apps, clicks the buttons and fills things in on your {onWindows ? "PC" : "Mac"}, while you get on with something else.
            </p>
          </motion.div>
          <div ref={slot} className="mt-9 hidden h-12 w-[408px] md:block" />
          <motion.div style={{ ...out, y: under }}>
            <div className="rise mt-6 md:mt-5" style={{ animationDelay: "0.95s" }}>
              <p className="text-[14px] text-white/90">This one works on this page. Try it:</p>
              <div className="mt-3 flex max-w-[560px] flex-wrap gap-2">
                {tries.map((t) => <PressButton key={t} variant="secondary" onClick={() => page.ask?.(t)} className="glass h-11 rounded-full px-4 text-[14px] font-medium hover:bg-white/22">{t}</PressButton>)}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
