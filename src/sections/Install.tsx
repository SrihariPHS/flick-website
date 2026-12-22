import { SmoothAccordion } from "@/components/easyui/SmoothAccordion"
import { CopyButton } from "@/components/motion/copy-button"
import { mine, others, page } from "@/page"
import { Scene } from "@/ui/Scene"
import { enter } from "@/platform"

const repo = "https://github.com/SrihariPHS/Flick"

function Line({ way, first }: { way: typeof mine; first?: boolean }) {
  return (
    <div data-glass="" data-white="0.66" className="glass rounded-[28px] p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3 pb-3 pt-1.5"><h3 className="text-[21px] font-semibold tracking-[-0.02em]">{way.name}</h3><p className="text-[15px] text-soft">{way.needs}</p></div>
      <div className="well flex items-center gap-2 rounded-full py-1.5 pl-5 pr-1.5">
        <code tabIndex={0} aria-label={`The line for ${way.name}`} className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-[14px] [scrollbar-width:none]">{way.line}</code>
        <span data-copy={first ? "" : undefined}><CopyButton value={way.line} showLabel onCopy={() => page.glass?.press()} aria-label={`Copy the line for ${way.name}`} className="tint h-11 shrink-0 border-0 px-4 text-[15px] font-semibold !text-white" /></span>
      </div>
      <p className="px-3 pb-1.5 pt-3 text-[15px] text-soft">Open {way.app}, paste the line and press {enter}.</p>
    </div>
  )
}

const questions: [string, string][] = [
  ["What do I need?", "A Codex or Claude account. That’s what Flick thinks with. On a Mac you also need the Codex app for Terminal, even if you use Claude."],
  ["How long does it take to set up?", "A few minutes on a Mac, with up to about 1 GB to download. It’s quicker on Windows. Paste the same line again whenever you want the newest version."],
  ["Will it do things without asking?", "Not the big things. It asks before it sends a message, deletes something, pays or removes an app. You can let it send in apps you trust without asking each time. It never reads your passwords."],
  ["Is it always right?", "No. It’s new, and it can mishear you or get something wrong. Start with things you can undo, and check the result."],
  ["Who can hear me?", "On a Mac, your voice is turned into words on your Mac. On Windows, Microsoft does that online unless you switch it to stay on your PC. Your words, and what’s on screen when Flick needs to see it, go to Codex or Claude."],
  ["Can it do two things at once?", "Not yet. It does one job at a time, and you can keep working while it does."],
  ["What does it cost?", "Flick is free. If your Codex or Claude account is a paid one, you still pay for that."],
]

export function Install() {
  return (
    <section id="install" className="relative isolate px-2 md:px-2.5">
      <Scene />
      <div data-wall="0.47 0.56 0.9" className="stage rounded-[34px] pb-[11vh] pt-[128px]">
        <div data-own-pill className="wrap max-w-[760px]">
          <img src="/flick.png" alt="" width={112} height={112} className="mx-auto" />
          <h2 className="display mt-5 text-center text-[clamp(52px,7.4vw,108px)]">Get Flick.</h2>
          <p className="lede mx-auto mt-5 max-w-[30em] text-center !text-ink/80">It’s free. Copy one line and you’re nearly there.</p>
          <div className="mt-11 flex flex-col gap-4">{[mine, others].map((w, i) => <Line key={w.name} way={w} first={!i} />)}</div>
        </div>
      </div>
    </section>
  )
}

export function Questions() {
  return (
    <section id="questions" className="pb-[14vh] pt-[128px]">
      <div className="wrap grid gap-8 min-[1000px]:grid-cols-[0.6fr_1.2fr] min-[1000px]:gap-16">
        <div className="relative">
          <h2 className="display text-[clamp(42px,5vw,72px)]">Questions</h2>
        </div>
        <SmoothAccordion className="rounded-[30px] bg-white shadow-[0_0_0_1px_rgb(16_20_28/0.05),0_30px_60px_-34px_rgb(16_20_28/0.28)]" defaultOpen={["0"]} items={questions.map(([title, content], i) => ({ id: String(i), title, content }))} />
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer id="end" className="pb-28 pt-6 md:pb-10">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-ink/10 pt-6 text-[15px] text-soft">
        <p>Made by one person. Early, and getting better.</p>
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-7">
          {[["Code on GitHub", repo], ["Report a problem", `${repo}/issues`], ["Nook", "https://nook.inkwork.studio"]].map(([n, h]) => <a key={n} href={h} className="inline-flex min-h-11 items-center text-ink underline decoration-transparent underline-offset-4 transition-colors duration-500 hover:decoration-ink">{n}</a>)}
        </nav>
      </div>
    </footer>
  )
}
