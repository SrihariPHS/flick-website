import type { RefObject } from "react"
import { AlignLeft, Bold, Check, Italic, List, Share } from "lucide-react"
import { Depth, Layer } from "@/ui/Depth"
import { Cursor } from "@/ui/Pointer"
import { Scene } from "@/ui/Scene"
import { Lights, Stage } from "@/ui/Stage"
import { clamp, ease, onWindows, still, useClock, useWidth } from "@/platform"

const letter = "Let’s leave on Saturday morning, before the traffic. I’ll bring the big tent and the good coffee. If it rains, we can swap the lake for the bakery in town."
const PACE = 11
/** When the letter has got as far as these words. */
const after = (words: string) => 1 + (letter.indexOf(words) + words.length) / PACE
const SATURDAY = after("Saturday morning,") + 0.6
const TENT = after("the big tent") + 0.6
const COFFEE = after("good coffee") + 0.6
const list = [{ what: "Sleeping bags" }, { what: "Water bottles" }, { what: "Big tent", at: TENT }, { what: "Good coffee", at: COFFEE }]
const near = (t: number, ...at: number[]) => at.some((a) => t > a - 1.1 && t < a + 2.2)

/** You write in front, in focus. As you do, Flick deals with what you mention in the windows behind, and each comes into focus while it does. */
function Desk() {
  const small = useWidth() < 760
  const { ref, t } = useClock(!still, still ? 60 : 1.6)
  const typed = letter.slice(0, clamp(Math.floor((t - 1) * PACE), 0, letter.length))
  const day = (d: number, w: number) => small ? undefined : <div key={d} className="border-l border-ink/[0.07] pl-2.5 pt-2 text-[13px] text-soft" style={{ width: w }}><span className="font-semibold text-ink">{d}</span> {["Thu", "Fri", "Sat"][d - 7]}</div>
  const hand = (from: number, to: number, x: number, y: number) => {
    const k = ease(t, from - 1.1, from - 0.1)
    return <i className="absolute z-10" style={{ left: x + (1 - k) * 90, top: y + (1 - k) * 70 + (to > from ? 52 * ease(t, to - 1, to - 0.1) : 0), opacity: Math.min(ease(t, from - 1.1, from - 0.7), 1 - ease(t, to + 1.2, to + 1.9)) }}><Cursor press={[from, to].some((a) => t > a - 0.1 && t < a + 0.12) ? 1 : 0} /></i>
  }
  const plan = ease(t, SATURDAY, SATURDAY + 0.7)
  return (
    <div ref={ref} aria-hidden className="mx-auto w-[min(1240px,94%)] max-md:w-[92%]">
      <Depth>
        <Stage w={small ? 600 : 1240} h={small ? 720 : 560}>
          {!small && (
            <Layer z={-60} className="absolute" style={{ left: 0, top: 62 }}>
              <div className="far window relative" data-near={near(t, SATURDAY)} style={{ width: 470, height: 440 }}>
                <div className="flex h-[50px] items-center gap-3 px-4"><Lights /><img src="/icons/calendar.png" alt="" className="ml-1 size-6" /><b className="text-[15px]">January</b></div>
                <div className="absolute inset-x-0 bottom-0 top-[50px] flex border-t border-ink/[0.07]">{day(7, 100)}{day(8, 100)}{day(9, 270)}</div>
                {[0, 1, 2, 3].map((i) => <i key={i} className="absolute inset-x-0 h-px bg-ink/[0.06]" style={{ top: 96 + i * 86 }} />)}
                <div className="absolute rounded-[7px] bg-[#e7f3ea] px-2.5 py-2 text-[13px] font-semibold leading-tight text-[#1c6b35]" style={{ left: 5, top: 190, width: 90, height: 76 }}>Dentist<span className="block font-medium opacity-80">10:30</span></div>
                <div className="absolute rounded-[7px] bg-[#f3eafa] px-2.5 py-2 text-[13px] font-semibold leading-tight text-[#6f3198]" style={{ left: 105, top: 276, width: 90, height: 92 }}>Finish early<span className="block font-medium opacity-80">3:00</span></div>
                <div className="tint absolute origin-top rounded-[7px] px-2.5 py-2 text-[14px] font-semibold leading-tight" style={{ left: 206, top: 104, width: 118, height: 156, opacity: plan, transform: `scaleY(${0.86 + 0.14 * plan})` }}>Drive to the lake<span className="block font-medium opacity-85">8:00 – 10:30</span></div>
                {hand(SATURDAY, SATURDAY, 268, 184)}
              </div>
            </Layer>
          )}
          <Layer z={-60} className="absolute" style={small ? { right: 0, top: 380 } : { right: 0, top: 118 }}>
            <div className="far window relative" data-near={near(t, TENT, COFFEE)} style={{ width: 430, height: small ? 330 : 384 }}>
              <div className="flex h-[50px] items-center gap-3 border-b border-ink/[0.07] px-4">{small ? <Lights /> : <i className="w-[100px]" />}<img src="/icons/reminders.png" alt="" className="ml-1 size-6" /><b className="text-[15px]">To pack</b></div>
              <div className={`pr-5 pt-2 ${small ? "pl-6" : "pl-[126px]"}`} style={small ? { paddingTop: 96 } : undefined}>
                {list.map(({ what, at }) => {
                  const k = at ? ease(t, at, at + 0.6) : 1
                  return <div key={what} className="flex h-[52px] items-center gap-3 border-b border-ink/[0.07] text-[17px] font-medium" style={{ opacity: k, transform: `translateY(${(1 - k) * 10}px)` }}><span className={`grid size-[22px] place-items-center rounded-full ${at ? "border-2 border-ink/25" : "tint"}`}>{!at && <Check size={13} strokeWidth={3.2} />}</span>{what}</div>
                })}
              </div>
              {!small && hand(TENT, COFFEE, 262, 186)}
            </div>
          </Layer>
          <Layer z={70} className="window over absolute" style={small ? { left: 0, top: 0, width: 540, height: 460 } : { left: 330, top: 0, width: 580, height: 490 }}>
            <div className="flex h-[52px] items-center gap-3 border-b border-ink/[0.07] px-4"><Lights /><b className="ml-1 text-[15px]">Weekend away</b><span className="ml-auto flex items-center gap-4 text-soft"><Bold size={15} /><Italic size={15} /><AlignLeft size={16} /><List size={16} /><Share size={16} /></span></div>
            <div className={small ? "px-9 pt-8" : "px-12 pt-10"}>
              <p className="text-[36px] font-semibold leading-tight tracking-[-0.04em]">Weekend away</p>
              <p className="mt-1.5 text-[15px] text-soft">For Maya and Tom</p>
              <p className={`mt-6 leading-[1.6] tracking-[-0.012em] ${small ? "text-[23px]" : "text-[21px]"}`}>{typed}<i className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.18em] bg-blue" style={{ opacity: typed.length === letter.length && t % 1.1 > 0.6 ? 0 : 1 }} /></p>
            </div>
          </Layer>
        </Stage>
      </Depth>
    </div>
  )
}

export function Hero({ slot }: { slot: RefObject<HTMLDivElement | null> }) {
  return (
    <section id="top" data-screen className="relative isolate overflow-clip pb-[7vh] pt-[clamp(116px,17svh,168px)]">
      <Scene />
      <div data-wall="0.5 0.54 0.92" className="stage absolute inset-x-2 bottom-0 top-2 -z-20 rounded-[20px] md:inset-x-2.5 md:top-2.5" />
      <div className="wrap text-center">
        <h1 className="display rise mx-auto max-w-[11.5em] text-[clamp(46px,min(7.2vw,12.6svh),112px)]" style={{ animationDelay: "0.2s" }}>A companion that works with you.</h1>
        <p className="lede rise mx-auto mt-6 max-w-[30em] !text-ink/75 [text-wrap:balance]!" style={{ animationDelay: "0.45s" }}>Tell Flick what you need. It gets it done on your {onWindows ? "PC" : "Mac"} while you carry on.</p>
        <div ref={slot} className="mx-auto mt-8 hidden h-12 w-[408px] md:block" />
      </div>
      <div className="rise mt-12 md:mt-[7svh]" style={{ animationDelay: "0.75s", animationDuration: "1.8s" }}><Desk /></div>
    </section>
  )
}
