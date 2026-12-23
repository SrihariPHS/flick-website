import { useEffect, useRef, useState } from "react"
import { AnimatePresence, motion, useInView } from "motion/react"
import { ArrowUpRight, Bug, Lightbulb } from "lucide-react"
import { PressButton } from "@/components/easyui/PressButton"
import { BouncyAccordion } from "@/components/motion/bouncy-accordion"
import { Input } from "@/components/motion/input"
import { CopyButton } from "@/components/motion/copy-button"
import { TextReveal } from "@/components/motion/text-reveal"
import { mine, others } from "@/page"
import { still } from "@/platform"
import { Segments } from "@/ui/Controls"
import { Hills } from "@/ui/Hills"
import { Reveal } from "@/ui/Reveal"

/** The icon, pressing: rings go out from it, as they do where Flick clicks. */
function Click() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  return <div ref={ref} className="relative mx-auto grid size-[clamp(72px,12svh,104px)] place-items-center">{!still && seen && [0, 1, 2].map((i) => <i key={i} className="ring absolute inset-0 rounded-full border border-[#8edcff]" style={{ animationDelay: `${i * 1.2}s` }} />)}<img src="flick.svg" alt="" width={104} height={104} className={`relative size-full ${seen ? "tap" : ""}`} /></div>
}

const repo = "https://github.com/SrihariPHS/Flick"

/** One card for both computers, starting on the one you are using. */
export function Install() {
  const [name, setName] = useState(mine.name)
  const way = name === mine.name ? mine : others
  const steps = [`Open ${way.app}`, "Paste the command", `Press ${way.name === "Windows" ? "Enter" : "Return"}`]
  return (
    <section id="install" className="fit relative isolate">
      <div className="stage deep absolute inset-2 -z-20 md:inset-2.5"><Hills /></div>
      <div className="wrap max-w-[752px]">
        <Reveal className="text-center"><Click />
          <TextReveal as="h2" whileInView text="Get Flick." className="display mt-5 text-white text-[clamp(44px,min(5.6vw,9svh),76px)]" />
          <p className="lede mx-auto mt-3 max-w-[30em] !text-white/90">Free for Mac and Windows.</p></Reveal>
        <Reveal delay={0.08} y={30} className="mt-[clamp(18px,4svh,40px)]">
          <div className="install-panel rounded-[28px] p-4 md:p-6">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"><Segments label="Your computer" value={name} of={["Mac", "Windows"]} onChange={setName} /><p className="px-2 text-[15px] text-ink/75"><Swap>{way.needs}</Swap></p></div>
            <div className="mt-5 flex items-center gap-3 rounded-[18px] bg-ink p-2 pl-4 text-white max-sm:flex-col max-sm:items-stretch max-sm:p-3">
              <code tabIndex={0} aria-label={`Install command for ${way.name}`} className="min-w-0 flex-1 font-mono text-[14px] leading-relaxed [overflow-wrap:anywhere] max-sm:p-1 max-sm:text-[clamp(12px,3.1vw,14px)]"><Swap>{way.line}</Swap></code>
              <CopyButton key={way.name} value={way.line} showLabel aria-label={`Copy the command for ${way.name}`} className="tint h-11 shrink-0 !rounded-xl border-0 px-4 text-[15px] font-semibold !text-ink" />
            </div>
            <Order steps={steps} />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/** The three steps, pointing at each in turn. */
function Order({ steps }: { steps: string[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const seen = useInView(ref)
  const [on, setOn] = useState(0)
  useEffect(() => { if (still || !seen) return; const t = setInterval(() => setOn((n) => (n + 1) % 3), 1800); return () => clearInterval(t) }, [seen])
  return (
    <ol ref={ref} className="mt-5 flex flex-wrap justify-between gap-3 px-1 text-[15px] font-medium max-sm:flex-col">
      {steps.map((t, i) => <li key={i} className="flex items-center gap-2.5"><span className="relative grid size-6 shrink-0 place-items-center rounded-full bg-blue/30 text-[13px] font-semibold tabular-nums"><span aria-hidden className={`absolute inset-0 rounded-full bg-blue transition-[opacity,scale] duration-300 ${i === on && !still ? "scale-100 opacity-100" : "scale-75 opacity-0"}`} /><span className="relative">{i + 1}</span></span><Swap>{t}</Swap></li>)}
    </ol>
  )
}

const questions: [string, string][] = [
  ["What do I need?", "A Codex or Claude account. On a Mac, you’ll also need the Codex CLI (the tool that runs in Terminal), even if you use Claude."],
  ["How long does setup take?", "A few minutes on Mac, with up to 1 GB to download. Windows is usually faster. Run the same command again to update Flick."],
  ["When does Flick ask first?", "Before sending messages, deleting anything or paying. In Settings, you choose which apps Flick can use, what it remembers and when it asks."],
  ["What does Flick share?", "Flick sends your words and the contents of the window it’s using to Codex or Claude. It skips password fields. Your Mac turns speech into text locally. On Windows, choose your PC or Microsoft’s online service."],
  ["Can Flick make mistakes?", "Yes. It can mishear you or miss a step. Start with tasks you can undo and check the result."],
  ["Is Flick free?", "Yes. Your Codex or Claude plan may cost extra."],
]
export function Questions() {
  return (
    <section id="questions" className="fit relative isolate">
      <div className="wrap grid items-center gap-7 min-[1000px]:grid-cols-[0.6fr_1.2fr] min-[1000px]:gap-16">
        <Reveal><h2 className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]"><span>Questions</span></h2></Reveal>
        <Reveal delay={0.08} y={30} cascade><BouncyAccordion defaultValue="0" items={questions.map(([title, description], i) => ({ id: String(i), title, description }))} classNames={{ item: "!bg-[#e3f4fe]", trigger: "min-h-[clamp(54px,7.6svh,64px)] px-7", title: "text-[17.5px] font-semibold tracking-[-0.015em] whitespace-normal", content: "", description: "max-w-[40em] px-2 text-[16px] leading-[1.5] text-ink/80" }} /></Reveal>
      </div>
    </section>
  )
}

const kinds = {
  "Report a bug": { icon: Bug, label: "bug", title: "What went wrong?", eg: "It opened the wrong app", more: "What did you ask, and what happened instead?" },
  "Share an idea": { icon: Lightbulb, label: "enhancement", title: "What should Flick do?", eg: "Two things at once", more: "How would you use it?" },
} as const
/** Opens a filled-in issue on GitHub. Nothing leaves this page until it is posted there. */
export function Report() {
  const [kind, setKind] = useState<keyof typeof kinds>("Report a bug")
  const [title, setTitle] = useState("")
  const [more, setMore] = useState("")
  const [on, setOn] = useState(mine.name)
  const k = kinds[kind]
  const ok = title.trim().length > 2
  const link = `${repo}/issues/new?${new URLSearchParams({ labels: k.label, title: title.trim(), body: `${more.trim()}\n\nComputer: ${on}` })}`
  const field = "w-full rounded-[14px] bg-white px-4 text-[16px] placeholder:text-ink/55"
  return (
    <section id="report" className="relative isolate flex min-h-[min(100svh,900px)] flex-col">
      <Hills bare className="-z-10 opacity-50" />
      <div className="wrap my-auto grid items-center gap-8 py-14 min-[1000px]:grid-cols-[0.8fr_1fr] min-[1000px]:gap-16">
        <Reveal><TextReveal as="h2" whileInView text="Share *feedback." className="display text-[clamp(38px,min(4.6vw,7.4svh),64px)]" />
          <p className="lede mt-4 max-w-[26em] !text-ink/80">Review your post on GitHub before you send it. Posts are public, so leave out private details.</p>
          <p className="mt-5 text-[16px]"><a className="link inline-flex min-h-11 items-center" href={`${repo}/issues`}>View feedback on GitHub</a></p></Reveal>
        <Reveal delay={0.08} y={30} cascade className="relative">
          <form className="flex flex-col gap-4 rounded-[28px] bg-[#e3f4fe] p-5 md:p-7" onSubmit={(e) => { e.preventDefault(); if (ok) open(link, "_blank", "noopener") }}>
            <Segments big label="What is it?" value={kind} of={Object.keys(kinds) as (keyof typeof kinds)[]} onChange={setKind} />
            <div className="text-[15px] font-semibold"><label htmlFor="report-title"><Swap>{k.title}</Swap></label><Input id="report-title" value={title} onChange={setTitle} placeholder={k.eg} maxLength={120} required className="mt-2" classNames={{ field: "h-12 border-0 bg-white", input: "px-4 font-normal placeholder:text-ink/60" }} /></div>
            <label className="block text-[15px] font-semibold"><Swap>{k.more}</Swap><textarea value={more} onChange={(e) => setMore(e.target.value)} rows={3} maxLength={1500} className={`${field} mt-2 resize-none py-3 font-normal`} /></label>
            <div className="flex flex-wrap items-center justify-between gap-3"><Segments label="Your computer" value={on} of={["Mac", "Windows"]} onChange={setOn} />
              <span><PressButton type="submit" disabled={!ok} className="solid h-12 rounded-full px-6 text-[16px] font-semibold !text-white disabled:!opacity-100 hover:opacity-100">Continue on GitHub<ArrowUpRight size={18} strokeWidth={2.2} /></PressButton></span></div>
          </form>
        </Reveal>
      </div>
      <footer className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-1 pb-[max(20px,env(safe-area-inset-bottom))] pt-4 text-[15px] text-ink/80">
        <p>Flick for Mac and Windows</p>
        <nav aria-label="Elsewhere" className="flex flex-wrap gap-x-7">{[["GitHub", repo], ["Nook", "https://nook.inkwork.studio"]].map(([n, h]) => <a key={n} href={h} className="link inline-flex min-h-11 items-center">{n}</a>)}</nav>
      </footer>
    </section>
  )
}
const Swap = ({ children }: { children: string }) => <span className="grid *:col-start-1 *:row-start-1"><AnimatePresence initial={false}><motion.span key={children} initial={still ? { opacity: 0 } : { opacity: 0, y: 6, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.35 }}>{children}</motion.span></AnimatePresence></span>
