import { useEffect, useState } from "react"
import { Page, SettingsWindow } from "@/flick/Settings"
import { set, useFlick, type Tab } from "@/flick/store"
import { TextReveal } from "@/components/motion/text-reveal"
import { still, useClock, useWidth } from "@/platform"
import { Reveal } from "@/ui/Reveal"
import { Scene } from "@/ui/Scene"

const all: Tab[] = ["General", "Intelligence", "Voice", "Computer use", "Memory", "Activity", "Privacy", "About"]
const why: Record<Tab, string> = {
  General: "Keys, where the pill sits, and opening when you log in.",
  Intelligence: "Pick Codex or Claude, and how long it thinks.",
  Voice: "Teach it your voice, and tell it how noisy your room is.",
  "Computer use": "Decide what it may touch, and when it has to ask.",
  Memory: "Read, change or remove anything it remembers.",
  Activity: "See what it did and how long it took.",
  Privacy: "A private session keeps nothing on your computer.",
  About: "Where the code lives, and how to get updates.",
}

/** The real Settings, changing the same Flick as the one at the top of the page. */
export function Yours() {
  const phone = useWidth() < 900
  return (
    <section id="settings" className={`relative isolate ${phone ? "py-16" : "fit"}`}>
      <Scene />
      <div className="wrap">{phone ? <Pages /> : <Window />}</div>
    </section>
  )
}
function Window() {
  const s = useFlick()
  const [auto, setAuto] = useState(!still)
  const { ref, t, setT } = useClock(auto)
  const tab = all.includes(s.tab) ? s.tab : "General"
  useEffect(() => { if (auto && t >= 3) { set({ tab: all[(all.indexOf(tab) + 1) % all.length] }); setT(0) } }, [auto, t, tab, setT])
  return (
    <div ref={ref} className="grid grid-cols-[1fr_minmax(0,680px)] items-center gap-14">
      <Reveal><TextReveal as="h2" whileInView text="Set it up your way." className="display text-[clamp(36px,min(4.4vw,7svh),62px)]" />
        <p className="lede mt-4 max-w-[24em] !text-ink/80">These are Flick’s settings, and they work. Change one and the Flick at the top of the page changes too.</p>
        <p aria-live="off" className="mt-6 min-h-[3.2em] max-w-[22em] text-[17px] font-medium leading-snug"><b className="font-semibold">{tab}.</b> {why[tab]}</p></Reveal>
      <Reveal delay={0.1} y={36}>
        <div className="pane" onPointerDownCapture={() => setAuto(false)} onFocusCapture={() => setAuto(false)} onKeyDownCapture={() => setAuto(false)}>
          <div data-wall="0.7 0.5 0.62" className="stage relative grid h-[clamp(470px,calc(100svh-150px),640px)] place-items-center p-5"><div className="h-full max-h-[560px] w-[640px] max-w-[calc(100%+40px)] -translate-x-11"><SettingsWindow tab={tab} onTab={(v) => { setAuto(false); set({ tab: v }) }} auto={auto ? t / 3 : undefined} /></div></div>
        </div>
      </Reveal>
    </div>
  )
}
function Pages() {
  return <>
    <Reveal><TextReveal as="h2" whileInView text="Set it up your way." className="display text-[clamp(38px,10.5vw,60px)]" /><p className="lede mt-3 !text-ink/80">These are Flick’s settings, and they work. Change one and the Flick at the top of the page changes too.</p></Reveal>
    <div className="mt-9 grid gap-8">{(["Intelligence", "Voice", "Computer use", "Memory", "Privacy"] as Tab[]).map((t) => <Leaf key={t} tab={t} />)}</div>
  </>
}
function Leaf({ tab }: { tab: Tab }) {
  return <Reveal y={30}><p className="mb-3 px-1 text-[16px] leading-snug text-ink/80"><b className="text-[21px] font-semibold tracking-[-0.02em] text-ink"><span data-guide="1.06 0.15">{tab}</span></b><br />{why[tab]}</p><div className="settings flex flex-col gap-4 rounded-[32px] p-5" style={{ fontFamily: "var(--font-app)", minHeight: 260, background: "#d9f1fe" }}><Page tab={tab} /></div></Reveal>
}
