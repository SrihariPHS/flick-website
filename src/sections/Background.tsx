import { useEffect, useRef, useState } from "react"
import { RotateCcw } from "lucide-react"
import { Lights } from "@/ui/Stage"
import { Beats, Done, Grip, Head, PauseKey, StopKey } from "@/ui/Pill"
import { still, useClock } from "@/platform"

const receipts: [string, string, number][] = [
  ["3 Dec", "Train to the city", 8.4], ["3 Dec", "Lunch", 16.5], ["4 Dec", "Printer paper", 12.95], ["7 Dec", "Coffee with a client", 9.8],
  ["8 Dec", "Taxi", 27.6], ["9 Dec", "Notebooks", 18.0], ["10 Dec", "Train home", 8.4], ["11 Dec", "Lunch", 14.2],
  ["14 Dec", "Postage", 11.35], ["15 Dec", "Desk lamp", 54.0], ["16 Dec", "Parking", 12.0], ["17 Dec", "Lunch", 17.9],
]
const total = receipts.reduce((a, r) => a + r[2], 0)
const money = (n: number) => `$${n.toFixed(2)}`
const PACE = 0.95

/** You write in the front window while Flick fills in the one behind. It has no pointer here: in the background it doesn't use one. */
export function Background() {
  const [running, setRunning] = useState(true)
  const [stopped, setStopped] = useState(false)
  const [note, setNote] = useState("")
  const { ref, t, setT } = useClock(running && !stopped && !still, 3 * PACE)
  const n = Math.min(receipts.length, Math.floor(t / PACE))
  const done = n >= receipts.length
  const part = done ? 0 : (t / PACE) % 1
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }) }, [n])
  const again = () => { setT(0); setStopped(false); setRunning(true) }

  return (
    <section id="background" className="scroll-mt-16 py-[13vh]">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16">
        <div>
          <h2 className="display text-[clamp(38px,4.9vw,72px)]">You write the note. Flick does the receipts.</h2>
          <p className="lede mt-6 max-w-[29em] text-white/90">Start with “In the background” and Flick works in its own window while you stay in yours. Give it the long, dull jobs. You can pause it, stop it or add to it at any point.</p>
        </div>
        <div ref={ref} data-own-pill className="relative h-[560px] sm:h-[600px]">
          <div className="window absolute left-0 right-0 top-0 h-[440px] sm:right-10">
            <div className="flex h-12 items-center gap-3 border-b border-black/[0.07] px-4"><Lights /><b className="text-[14px]">December receipts</b></div>
            <div className="grid grid-cols-[76px_1fr_84px] border-b border-black/10 bg-black/[0.03] px-4 py-2 text-[12px] font-semibold text-black/65"><span>Date</span><span>What for</span><span className="text-right">Amount</span></div>
            <div ref={list} className="h-[270px] overflow-hidden sm:h-[214px]">
              {receipts.slice(0, n + 1).map(([d, w, a], i) => {
                const now = i === n
                const show = (s: string, from: number) => (now ? s.slice(0, Math.max(0, Math.floor(((part - from) / 0.28) * s.length))) : s)
                return (
                  <div key={i} className="grid h-9 grid-cols-[76px_1fr_84px] items-center border-b border-black/[0.06] px-4 text-[14px] tabular-nums transition-colors duration-500" style={{ background: now && !stopped ? "rgb(10 111 224 / .1)" : undefined }}>
                    <span>{show(d, 0.05)}</span><span className="truncate">{show(w, 0.3)}</span><span className="text-right">{show(money(a), 0.65)}</span>
                  </div>
                )
              })}
            </div>
          </div>
          <div className="pill absolute right-0 top-[62px] w-[min(330px,82%)] sm:top-[-24px]">
            <Grip />
            {done || stopped ? (
              <>
                <Head mark={<Done />} title={done ? "Done" : "Stopped"}><button type="button" className="key" onClick={again} aria-label="Do the receipts again"><RotateCcw size={14} strokeWidth={2.6} /></button></Head>
                <p className="px-4 pb-3.5 text-[15px] leading-snug">{done ? `Added 12 receipts. They come to ${money(total)}.` : `Added ${n} of 12 before you stopped me.`}</p>
              </>
            ) : (
              <Head mark={<Beats on={running} />} title={running ? "Working…" : "Paused"} note="In the background"><PauseKey paused={!running} onClick={() => setRunning(!running)} /><StopKey onClick={() => setStopped(true)} /></Head>
            )}
          </div>
          <div className="window absolute bottom-0 left-4 right-0 h-[214px] !shadow-[0_0_0_0.5px_rgb(3_19_47/0.3),0_40px_80px_-16px_rgb(3_19_47/0.75)] sm:left-[24%] sm:h-[272px]">
            <div className="flex h-12 items-center gap-3 px-4"><Lights /><b className="text-[14px]">Your note</b></div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Your note" spellCheck={false} placeholder="Type here. Flick won’t get in your way."
              className="h-[calc(100%-48px)] w-full resize-none bg-transparent px-5 pb-4 pt-1 text-[18px] leading-relaxed text-[#10141b] placeholder:text-black/55" />
          </div>
        </div>
      </div>
    </section>
  )
}
