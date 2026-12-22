import { useEffect, useRef, useState } from "react"
import { useInView } from "motion/react"
import { BatteryFull, Wifi } from "lucide-react"
import { DynamicIsland, DynamicIslandView } from "@/components/motion/dynamic-island"
import { TextReveal } from "@/components/motion/text-reveal"
import { still } from "@/platform"
import { Bars } from "@/ui/Pill"
import { Reveal } from "@/ui/Reveal"
import { Scene } from "@/ui/Scene"

const dock = ["finder", "safari", "messages", "mail", "maps", "photos", "calendar", "reminders", "notes", "music"]

/** Flick in Nook's notch. It opens as you arrive, and again whenever you press the notch. */
export function Nook() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { amount: 0.6 })
  const [open, setOpen] = useState(still)
  useEffect(() => { if (still) return; const t = setTimeout(() => setOpen(seen), seen ? 900 : 0); return () => clearTimeout(t) }, [seen])
  const [secs, setSecs] = useState(0)
  useEffect(() => { if (!open) return setSecs(0); const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t) }, [open])
  return (
    <section id="nook" className="fit relative isolate">
      <Scene />
      <div className="wrap">
        <Reveal className="grid items-end gap-3 min-[900px]:grid-cols-[1.1fr_1fr] min-[900px]:gap-16">
          <TextReveal as="h2" whileInView text="Keep it in the notch." className="display text-[clamp(36px,min(4.6vw,7.4svh),64px)]" />
          <p className="lede max-w-[32em] !text-ink/80">With <a className="link" href="https://nook.inkwork.studio">Nook</a>, Flick lives at the top of your screen and opens when you need it. Nook is a separate app, and it’s free too.</p>
        </Reveal>
        <Reveal y={36} className="mt-[clamp(16px,3.4svh,36px)]">
          <div className="screen">
            <div ref={ref} data-wall="0.5 0.6 0.8" className="stage relative isolate h-[clamp(320px,calc(100svh-330px),540px)] overflow-hidden" style={{ fontFamily: "var(--font-app)" }}>
              <div aria-hidden className="absolute inset-x-0 top-0 flex h-9 items-center gap-5 px-5 text-[13px] font-medium max-md:hidden"><b>Finder</b><span className="ml-auto flex items-center gap-4"><BatteryFull size={19} strokeWidth={1.7} /><Wifi size={16} strokeWidth={2.2} /><span>9:41 am</span></span></div>
              {/* Its top corners stay above the edge of the screen, which is what makes an island a notch. */}
              <button type="button" aria-expanded={open} aria-label={open ? "Close Flick in the notch" : "Open Flick in the notch"} onClick={() => setOpen(!open)} className="absolute left-1/2 top-[-32px] z-10 -translate-x-1/2 text-left">
                <span data-guide="0.6 0.92" className="block"><DynamicIsland view={open ? "call" : null} compact={<span className="block h-[58px] w-[180px]" />} className="!rounded-[22px] bg-[#04141d] !text-white shadow-none">
                  <DynamicIslandView id="call" className="px-5 pb-4 pt-[48px]">
                    <span className="block w-[min(360px,68vw)]"><span className="flex items-center gap-3 text-[15px] font-semibold"><Bars on color="bg-blue" />Listening<span className="ml-auto text-[13px] font-medium tabular-nums text-white/75">0:{String(secs).padStart(2, "0")}</span></span><span className="mt-2 grid text-[15px] leading-snug text-white/85 *:col-start-1 *:row-start-1"><span className="transition-[opacity,filter] duration-700" style={secs < 3 ? {} : { opacity: 0, filter: "blur(5px)" }}>“What’s on this afternoon?”</span><span className="font-medium text-white transition-[opacity,filter] duration-700" style={secs < 3 ? { opacity: 0, filter: "blur(5px)" } : {}}>Lunch with Tom at 12, then you’re free.</span></span></span>
                  </DynamicIslandView>
                </DynamicIsland></span>
              </button>
              <p className="absolute inset-x-0 top-[50%] text-center text-[15px] font-medium text-ink/75">Press the notch to {open ? "close" : "open"} it</p>
              <div aria-hidden className="absolute inset-x-0 bottom-3 flex justify-center"><div className="dock flex gap-1.5 rounded-[20px] p-1.5 sm:gap-2">{dock.map((n, i) => <img key={n} src={`/icons/${n}.png`} alt="" loading="lazy" className={`size-11 md:size-[50px] ${i > 5 ? "max-md:hidden" : ""}`} />)}</div></div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
