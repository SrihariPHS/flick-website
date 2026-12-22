import type { RefObject } from "react"
import { AlignLeft, Bold, Italic, List, Share } from "lucide-react"
import { TextMorph } from "@/components/motion/text-morph"
import { Depth, Layer } from "@/ui/Depth"
import { Drops } from "@/ui/Drops"
import { Done } from "@/ui/Pill"
import { Pointer } from "@/ui/Pointer"
import { Scene } from "@/ui/Scene"
import { Lights, Stage } from "@/ui/Stage"
import { onWindows, still, useClock } from "@/platform"

const letter = "Let’s leave on Saturday morning, before the traffic. I’ll bring the big tent and the good coffee. If it rains we can always swap the lake for the bakery in town."
const beside = ["Saturday looks dry until four.", "The drive is in your calendar.", "Maya has the address."]
const EACH = 5.5

/** Your letter, and Flick next to it. You do the writing; it looks after the rest. */
function Desk() {
  const { ref, t } = useClock(!still, still ? 14 : 0)
  const round = EACH * beside.length
  const typed = letter.slice(0, Math.min(letter.length, Math.floor((t - 1) * 9.5)))
  const say = beside[Math.floor((t % round) / EACH)]
  return (
    <div ref={ref} data-desk aria-hidden>
      <Depth>
        <Stage w={600} h={560}>
          <Layer z={10} glass white={0.66} className="window glass absolute" style={{ left: 40, top: 10, width: 520, height: 470 }}>
            <div className="flex h-[52px] items-center gap-3 border-b border-ink/[0.07] px-4"><Lights /><b className="ml-1 text-[15px]">Weekend away</b><span className="ml-auto flex items-center gap-4 text-soft"><Bold size={15} /><Italic size={15} /><AlignLeft size={16} /><List size={16} /><Share size={16} /></span></div>
            <div className="px-9 pt-8">
              <p className="text-[32px] font-semibold leading-tight tracking-[-0.04em]">Weekend away</p>
              <p className="mt-1.5 text-[14px] text-soft">For Maya and Tom</p>
              <p className="mt-6 text-[18px] leading-[1.62] tracking-[-0.01em]">{typed}<i className="ml-px inline-block h-[1.15em] w-[2px] translate-y-[0.2em] bg-ink" style={{ opacity: typed.length === letter.length && t % 1.1 > 0.6 ? 0 : 1 }} /></p>
            </div>
          </Layer>
          <Layer z={120} className="over absolute rounded-[24px]" style={{ left: 232, top: 420 }}>
            <div className="flex items-center gap-3 py-3.5 pl-4 pr-6"><Done /><span className="text-[16px] font-medium tracking-[-0.015em]"><TextMorph>{say}</TextMorph></span></div>
          </Layer>
          <Layer z={120} className="absolute" style={{ left: 208, top: 472 }}><i data-drop-rest className="block size-px" /></Layer>
        </Stage>
      </Depth>
    </div>
  )
}

export function Hero({ slot }: { slot: RefObject<HTMLDivElement | null> }) {
  return (
    <section id="top" data-screen data-drop-room className="relative isolate flex min-h-svh items-center py-[96px] md:pb-[56px]">
      <Scene />
      <div data-wall="0.5 0.5 1" className="stage absolute inset-2 -z-20 rounded-[34px] md:inset-2.5" />
      <div className="wrap grid items-center gap-10 min-[1000px]:grid-cols-[1fr_1.02fr] min-[1000px]:gap-14">
        <div>
          <h1 className="display rise text-[clamp(46px,min(5.9vw,11.5svh),92px)]" style={{ animationDelay: "0.3s" }}>A companion that works with you.</h1>
          <p className="lede rise mt-6 max-w-[27em] !text-ink/80" style={{ animationDelay: "0.55s" }}>Tell Flick what you need. It gets it done on your {onWindows ? "PC" : "Mac"} while you carry on with your day.</p>
          <div ref={slot} className="mt-9 hidden h-12 w-[408px] md:block" />
          <Drops />
        </div>
        <Desk />
      </div>
      {/* The drop. glass.ts moves it and draws the glass around it. */}
      <div data-drop aria-hidden className="pointer-events-none absolute left-0 top-0 z-10 size-0"><Pointer size={21} className="-ml-[7px] -mt-[13px]" /></div>
    </section>
  )
}
