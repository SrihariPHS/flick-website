import { useEffect, useRef, useState } from "react"
import { useInView } from "motion/react"
import { BatteryFull, Wifi } from "lucide-react"
import { TextReveal } from "@/components/motion/text-reveal"
import { still } from "@/platform"
import { Bars } from "@/ui/Pill"
import { Hills } from "@/ui/Hills"
import { Reveal } from "@/ui/Reveal"

const dock = ["finder", "safari", "messages", "mail", "maps", "photos", "calendar", "reminders", "notes", "music"]

/** Flick in Nook's notch. It opens as you arrive, and again whenever you press the notch. */
export function Nook() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.6 })
  const [open, setOpen] = useState(still)
  const [secs, setSecs] = useState(0)
  const autoOpen = useRef<number | undefined>(undefined)
  useEffect(() => {
    if (still) return
    if (!seen) setOpen(false)
    else autoOpen.current = window.setTimeout(() => { setSecs(0); setOpen(true) }, 320)
    return () => clearTimeout(autoOpen.current)
  }, [seen])
  useEffect(() => {
    if (!open) return
    const timer = setInterval(() => setSecs((s) => s + 1), 1000)
    return () => clearInterval(timer)
  }, [open])
  function toggle() {
    clearTimeout(autoOpen.current)
    if (!open) setSecs(0)
    setOpen(!open)
  }
  return (
    <section id="nook" className="fit relative isolate">
      <div className="wrap">
        <Reveal className="grid items-end gap-3 min-[900px]:grid-cols-[1.1fr_1fr] min-[900px]:gap-16">
          <TextReveal as="h2" whileInView text="Flick in *your *notch." className="display text-[clamp(36px,min(4.6vw,7.4svh),64px)]" />
          <p className="lede max-w-[32em] !text-ink/80">Use <a className="link" href="https://nook.inkwork.studio">Nook</a>, a free app, to open Flick from the top of your Mac screen.</p>
        </Reveal>
        <Reveal y={36} className="mt-[clamp(16px,3.4svh,36px)]">
          <div className="screen">
            <div ref={ref} className="stage relative isolate h-[clamp(320px,calc(100svh-330px),540px)] overflow-hidden" style={{ fontFamily: "var(--font-app)" }}>
              <Hills className="-z-10" />
              <div aria-hidden className="absolute inset-x-0 top-0 flex h-9 items-center gap-5 px-5 text-[13px] font-medium max-md:hidden"><b>Finder</b><span className="ml-auto flex items-center gap-4"><BatteryFull size={19} strokeWidth={1.7} /><Wifi size={16} strokeWidth={2.2} /><span>9:41 am</span></span></div>
              <button type="button" aria-expanded={open} aria-label={open ? "Close Flick in the notch" : "Open Flick in the notch"} onClick={toggle}
                className="notch absolute left-1/2 top-0 z-10 w-[min(404px,100%-52px)] max-sm:px-4 -translate-x-1/2 bg-[#04141d] px-5 pb-5 pt-4 text-left text-white">
                <span aria-hidden className="notch-sensor absolute left-1/2 top-3 size-1.5 rounded-full bg-[#203344]" />
                <span aria-hidden={!open} className="notch-content block">
                  <span className="flex items-center gap-2.5 text-[15px] font-semibold">
                    <Bars on={open} color="bg-blue" />Listening
                    <span className="ml-auto text-[13px] font-medium tabular-nums text-white/70">{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
                  </span>
                  <span className="mt-2 grid text-[15px] leading-snug text-white/85 *:col-start-1 *:row-start-1 *:transition-opacity *:duration-300">
                    <span className={secs < 3 ? "" : "opacity-0"}>“What’s on this afternoon?”</span>
                    <span className={secs < 3 ? "opacity-0" : "font-medium text-white"}>Just lunch with Tom at noon.</span>
                  </span>
                </span>
              </button>
              <button type="button" onClick={toggle} className="absolute left-1/2 top-1/2 min-h-11 -translate-x-1/2 whitespace-nowrap rounded-full px-4 text-[15px] font-medium text-ink/75 transition-colors hover:bg-white/30 hover:text-ink">{open ? "Close the notch" : "Open the notch"}</button>
              <div aria-hidden className="absolute inset-x-0 bottom-3 flex justify-center"><div className="dock flex gap-1.5 rounded-[20px] p-1.5 sm:gap-2">{dock.map((n, i) => <img key={n} src={`icons/${n}.png`} alt="" loading="lazy" className={`size-[min(11vw,44px)] md:size-[50px] ${i > 5 ? "max-md:hidden" : ""}`} />)}</div></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
