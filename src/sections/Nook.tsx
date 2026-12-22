import { useRef, useState } from "react"
import { motion, useMotionValueEvent } from "motion/react"
import { BatteryFull, Search, Wifi } from "lucide-react"
import { DynamicIsland, DynamicIslandView } from "@/components/motion/dynamic-island"
import { Bars, CallKeys, Grip, Head } from "@/ui/Pill"
import { Scene } from "@/ui/Scene"
import { still } from "@/platform"
import { usePart, useScene } from "@/scroll"

const dock = ["finder", "safari", "messages", "mail", "maps", "photos", "calendar", "reminders", "notes", "music"]

/** A whole screen. As it passes, the pill goes up into the notch and the notch takes it in. */
export function Nook() {
  const ref = useRef<HTMLDivElement>(null)
  const p = useScene(ref, ["start 0.8", "start 0.12"])
  const [inside, setInside] = useState(still)
  useMotionValueEvent(p, "change", (v) => { if (!still) setInside(v > 0.7) })
  const pill = { y: usePart(p, [0.32, 0.74], [0, -112]), scale: usePart(p, [0.5, 0.76], [1, 0.56]), opacity: usePart(p, [0.64, 0.74], [1, 0]) }
  return (
    <section id="nook" className="relative isolate py-[14vh]">
      <Scene />
      <div className="wrap">
        <div className="grid items-end gap-6 min-[900px]:grid-cols-[1.2fr_1fr] min-[900px]:gap-16">
          <h2 className="display text-[clamp(42px,5.4vw,78px)]">Keep it in the notch.</h2>
          <p className="lede max-w-[30em]">With <a className="text-ink underline decoration-ink/30 underline-offset-4 transition-colors duration-500 hover:decoration-ink" href="https://nook.inkwork.studio">Nook</a>, Flick lives at the top of your screen and opens when you need it. Nook is a separate app, and it’s free too.</p>
        </div>
        <div className="mt-14 rounded-[38px] border-[11px] border-[#0b0e14] shadow-[0_0_0_1.5px_#aeb4be,0_0_0_3px_#d9dde3,0_44px_80px_-34px_rgb(16_20_28/0.5)]">
          <div ref={ref} data-own-pill data-wall="0.5 0.52 0.95" className="stage relative isolate h-[440px] overflow-hidden rounded-[27px] md:h-[560px]">
            <div aria-hidden className="absolute inset-x-0 top-0 flex h-9 items-center gap-5 px-5 text-[13px] font-medium max-md:hidden">
              <b>Finder</b>{["File", "Edit", "View", "Go", "Window", "Help"].map((m) => <span key={m}>{m}</span>)}
              <span className="ml-auto flex items-center gap-4"><BatteryFull size={19} strokeWidth={1.7} /><Wifi size={16} strokeWidth={2.2} /><Search size={14} strokeWidth={2.4} /><span className="tabular-nums">Tue 22 Dec 9:41 am</span></span>
            </div>
            {/* Its top corners stay above the edge of the screen, which is what makes an island a notch. */}
            <div className="absolute inset-x-0 -top-8 z-10 flex justify-center">
              <DynamicIsland view={inside ? "call" : null} compact={<span className="block h-[56px] w-[170px]" />} className="!rounded-[20px] bg-[#0b0e14] !text-white shadow-none">
                <DynamicIslandView id="call" className="px-5 pb-3.5 pt-[44px]">
                  <span className="flex w-[min(340px,60vw)] items-center gap-3 text-[15px] font-semibold"><Bars on color="bg-mint" />Listening<span className="ml-auto text-[13px] font-medium tabular-nums text-white/75">0:12</span></span>
                </DynamicIslandView>
              </DynamicIsland>
            </div>
            <div className="absolute inset-x-0 top-[132px] flex justify-center">
              <motion.div style={pill} className="pill relative max-w-[88%]"><Grip /><Head mark={<Bars on />} title="Listening"><CallKeys time="0:12" /></Head></motion.div>
            </div>
            <div className="absolute inset-x-0 bottom-3.5 flex justify-center">
              <div aria-hidden data-glass="" data-white="0.3" className="glass flex gap-1.5 rounded-[24px] p-2 sm:gap-2">
                {dock.map((n, i) => <img key={n} src={`/icons/${n}.png`} alt="" loading="lazy" className={`size-11 md:size-[54px] ${i > 5 ? "max-md:hidden" : ""}`} />)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
