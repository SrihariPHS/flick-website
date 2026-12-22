import { useEffect, useRef, useState } from "react"
import { Check, Copy, Plus } from "lucide-react"
import { mine, others } from "@/page"
import { enter } from "@/platform"

const repo = "https://github.com/SrihariPHS/Flick"

function Line({ way, first }: { way: typeof mine; first?: boolean }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-5"><h3 className="text-[19px] font-semibold tracking-[-0.01em]">{way.name}</h3><p className="text-[14px] text-white/85">Paste into {way.app}. {way.needs}</p></div>
      <div className="mt-2.5 flex items-center gap-2 rounded-full bg-[rgb(3_13_36/0.62)] py-1.5 pl-5 pr-1.5 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12)]">
        <code tabIndex={0} aria-label={`The line for ${way.name}`} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[14px] [scrollbar-width:none]">{way.line}</code>
        <button type="button" data-copy={first ? "" : undefined} aria-label={`Copy the line for ${way.name}`} className="btn !h-11 shrink-0 bg-white !px-5 !text-[15px] text-ink hover:bg-ice"
          onClick={() => navigator.clipboard?.writeText(way.line).then(() => { setCopied(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 1800) }, () => {})}>
          {copied ? <Check size={16} strokeWidth={2.8} /> : <Copy size={16} strokeWidth={2.3} />}<span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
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
  return (
    <section id="install" className="scroll-mt-10 pb-[12vh] pt-[14vh]">
      <div className="wrap">
        <div className="mx-auto max-w-[760px]">
          <h2 className="display text-center text-[clamp(48px,7vw,104px)]">Get Flick.</h2>
          <p className="lede mx-auto mt-5 max-w-[30em] text-center text-white/90">Free. Copy the line for your computer, paste it in and press {enter}.</p>
          <div className="mt-11 flex flex-col gap-7"><Line way={mine} first /><Line way={others} /></div>
        </div>
        <div id="questions" className="mt-[15vh] grid scroll-mt-24 gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:gap-16">
          <h2 className="display text-[clamp(34px,4vw,58px)]">Questions</h2>
          <div>
            {questions.map(([q, a], i) => (
              <details key={q} open={i === 0} className="border-t border-white/25 last:border-b">
                <summary className="flex min-h-[68px] items-center justify-between gap-4 text-[19px] font-medium tracking-[-0.012em]">{q}<Plus aria-hidden size={20} className="plus shrink-0 transition-transform duration-200" /></summary>
                <p className="max-w-[60ch] pb-6 text-[16px] leading-relaxed text-white/90">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer id="end" className="relative overflow-hidden pt-10">
      <div className="wrap flex flex-wrap justify-between gap-x-8 gap-y-3 text-[15px]">
        <p className="text-white/90">Made by one person. Early, and getting better.</p>
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-7">
          {[["Code on GitHub", repo], ["Report a problem", `${repo}/issues`], ["Nook", "https://nook.inkwork.studio"]].map(([n, h]) => <a key={n} href={h} className="inline-flex min-h-11 items-center underline decoration-transparent underline-offset-4 transition-colors duration-200 hover:decoration-white">{n}</a>)}
        </nav>
      </div>
      <div aria-hidden className="pointer-events-none select-none whitespace-nowrap text-center text-[41vw] font-semibold leading-[0.92] tracking-[-0.055em] text-white/90 max-md:pb-20" style={{ fontVariationSettings: '"slnt" -12', marginTop: "-0.05em", marginBottom: "-0.2em", WebkitMaskImage: "linear-gradient(#000 30%, transparent 96%)", maskImage: "linear-gradient(#000 30%, transparent 96%)" }}>Flick</div>
    </footer>
  )
}
