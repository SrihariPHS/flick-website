import { useRef } from "react"
import { motion } from "motion/react"
import { BouncyAccordion } from "@/components/motion/bouncy-accordion"
import { CopyButton } from "@/components/motion/copy-button"
import { mine, others, page } from "@/page"
import { enter } from "@/platform"
import { usePart, useScene } from "@/scroll"

const repo = "https://github.com/SrihariPHS/Flick"

function Line({ way, first }: { way: typeof mine; first?: boolean }) {
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-5"><h3 className="text-[19px] font-semibold tracking-[-0.01em]">{way.name}</h3><p className="text-[14px]">Paste into {way.app}. {way.needs}</p></div>
      <div className="mt-2.5 flex items-center gap-2 rounded-full glass py-1.5 pl-5 pr-1.5">
        <code tabIndex={0} aria-label={`The line for ${way.name}`} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[14px] [scrollbar-width:none]">{way.line}</code>
        <span data-copy={first ? "" : undefined}><CopyButton value={way.line} showLabel onCopy={() => page.field?.press()} aria-label={`Copy the line for ${way.name}`} className="h-11 shrink-0 border-0 white px-4 text-[15px] font-semibold !text-ink hover:bg-ice" /></span>
      </div>
    </div>
  )
}

const questions: [string, string][] = [
  ["What do I need?", "A Codex or Claude account for the thinking. What you ask counts towards that account’s usage. On a Mac, Codex has to be installed even if you use Claude."],
  ["What does the line do?", "On a Mac it builds Flick on your own computer, which takes a few minutes and up to about 1 GB for the voice models. On Windows it downloads Flick, checks the file and installs it for you. Run it again to update."],
  ["Is it always right?", "No. It’s an early version. It can mishear you, take its time or think it finished when it didn’t. Start with things you can undo, and have a look at the result."],
  ["Who can hear me?", "On a Mac, your voice is turned into words on the Mac itself. On Windows you choose: on the PC, or online with Microsoft, which is how it starts out. Your words, and what Flick needs to see on screen to do the job, go to Codex or Claude."],
  ["Can it do two jobs at once?", "Not yet. It does one at a time, in front of you or in the background, and you can keep adding to it while it works."],
  ["What does it cost?", "Flick is free, and the code is on GitHub for anyone to read. You only pay for your own Codex or Claude account, if you have a paid one."],
]

export function Install() {
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref, ["start end", "start start"])
  const title = { scale: usePart(p, [0.1, 1], [0.6, 1]), y: usePart(p, [0.1, 1], [140, 0]), opacity: usePart(p, [0.2, 0.75], [0, 1]) }
  const lines = [usePart(p, [0.3, 1], [150, 0]), usePart(p, [0.3, 1], [230, 0])]
  return (
    <section ref={ref} id="install" className="relative overflow-x-clip pb-[12vh]">
      <div className="wrap">
        <div className="mx-auto flex min-h-svh max-w-[760px] flex-col justify-center py-14">
          {/* The glass from the first screen comes to sit here (field.ts). */}
          <div aria-hidden ref={(el) => { page.perch = el }} className="mx-auto mb-8 size-[min(250px,28svh)]" />
          <motion.div style={title}>
            <h2 className="display text-center text-[clamp(56px,8.4vw,124px)]">Get Flick.</h2>
            <p className="lede mx-auto mt-6 max-w-[30em] text-center">Free. Copy the line for your computer, paste it in and press {enter}.</p>
          </motion.div>
          <div className="mt-10 flex flex-col gap-6">
            {[mine, others].map((w, i) => <motion.div key={w.name} style={{ y: lines[i] }}><Line way={w} first={!i} /></motion.div>)}
          </div>
        </div>
        <div id="questions" className="grid scroll-mt-24 gap-8 pt-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <h2 className="display self-start text-[clamp(34px,4vw,58px)] lg:sticky lg:top-28">Questions</h2>
          <BouncyAccordion defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))}
            classNames={{ item: "bg-white/[0.13] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)]", trigger: "min-h-[68px] px-6", title: "whitespace-normal text-[18px] text-white", chevron: "text-white", description: "px-6 pb-6 text-[16px] leading-relaxed text-white" }} />
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref, ["start end", "end end"])
  // The name leans over as you reach the end, as if it had been flicked.
  const slant = usePart(p, [0.25, 1], ['"slnt" 0', '"slnt" -12'])
  const x = usePart(p, [0, 1], ["-9vw", "-1vw"])
  return (
    <footer ref={ref} id="end" className="relative overflow-hidden pt-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[15px]">
        <p>Made by one person. Early, and getting better.</p>
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-7">
          {[["Code on GitHub", repo], ["Report a problem", `${repo}/issues`], ["Nook", "https://nook.inkwork.studio"]].map(([n, h]) => <a key={n} href={h} className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 transition-colors duration-300 hover:decoration-white">{n}</a>)}
        </nav>
      </div>
      <motion.div aria-hidden className="pointer-events-none -mb-[4vw] select-none whitespace-nowrap text-center text-[41vw] font-semibold leading-[0.98] tracking-[-0.055em] text-white/90 max-md:mb-16" style={{ x, fontVariationSettings: slant, WebkitMaskImage: "linear-gradient(#000 35%, transparent 100%)", maskImage: "linear-gradient(#000 35%, transparent 100%)" }}>Flick</motion.div>
    </footer>
  )
}
