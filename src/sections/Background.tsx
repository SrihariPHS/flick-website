import { useEffect, useRef, useState } from "react"
import { Bold, Image as ImageIcon, Italic, List, RotateCcw } from "lucide-react"
import { AnimatedNumber } from "@/components/easyui/AnimatedNumber"
import { useScene } from "@/scroll"
import { Depth, Layer } from "@/ui/Depth"
import { Scene } from "@/ui/Scene"
import { Lights } from "@/ui/Stage"
import { Beats, Done, Grip, Held, Head, PauseKey, StopKey } from "@/ui/Pill"
import { still, useClock } from "@/platform"

const kinds: Record<string, [string, string]> = { Train: ["Travel", "#0b6bf2"], Taxi: ["Travel", "#0b6bf2"], Parking: ["Travel", "#0b6bf2"], Lunch: ["Food", "#d9720b"], Coffee: ["Food", "#d9720b"] }
const kind = (what: string) => kinds[what.split(" ")[0]] ?? ["Office", "#7a4fd0"]
const receipts: [string, string, number][] = [
  ["3 Dec", "Train to the city", 8.4], ["3 Dec", "Lunch", 16.5], ["4 Dec", "Printer paper", 12.95], ["7 Dec", "Coffee with a client", 9.8],
  ["8 Dec", "Taxi", 27.6], ["9 Dec", "Notebooks", 18.0], ["10 Dec", "Train home", 8.4], ["11 Dec", "Lunch", 14.2],
  ["14 Dec", "Postage", 11.35], ["15 Dec", "Desk lamp", 54.0], ["16 Dec", "Parking", 12.0], ["17 Dec", "Lunch", 17.9],
]
const total = receipts.reduce((a, r) => a + r[2], 0)
const money = (n: number) => `$${n.toFixed(2)}`
const PACE = 1.5

/** You write in the front window while Flick fills in the one behind. It has no pointer here: in the background it doesn't use one. */
export function Background() {
  const [running, setRunning] = useState(true)
  const [stopped, setStopped] = useState(false)
  const [note, setNote] = useState("")
  const { ref, t, setT } = useClock(running && !stopped && !still, 4 * PACE)
  const n = Math.min(receipts.length, Math.floor(t / PACE))
  const done = n >= receipts.length
  const part = done ? 0 : (t / PACE) % 1
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { list.current?.scrollTo({ top: list.current.scrollHeight }) }, [n])
  const sofar = receipts.slice(0, n).reduce((a, r) => a + r[2], 0)
  const p = useScene(ref, ["start end", "center center"])
  const again = () => { setT(0); setStopped(false); setRunning(true) }

  return (
    <section id="background" className="relative isolate py-[13vh]">
      <Scene />
      <div className="wrap">
        <h2 className="display mx-auto text-center text-[clamp(42px,5.4vw,78px)]">It works while you do.</h2>
        <p className="lede mx-auto mt-6 max-w-[33em] text-center">Flick can do a job in another window while you stay in yours. Write something below and see.</p>
        <div ref={ref} data-own-pill data-wall="0.5 0.5 0.96" className="stage relative mx-auto mt-14 h-[640px] rounded-[36px]">
          <Depth spread={p} className="absolute inset-x-3 bottom-7 top-[58px] sm:inset-x-[7%]">
          <Layer z={0} glass white={0.6} className="window glass absolute left-0 right-0 top-0 h-[430px] sm:right-[12%]">
            <div className="flex h-12 items-center gap-3 border-b border-ink/[0.07] px-4"><Lights /><b className="text-[14px]">December receipts</b><AnimatedNumber value={sofar} decimals={2} prefix="$" stiffness={70} damping={20} className="text-[14px] font-medium text-soft max-sm:ml-auto" /></div>
            <div className="grid grid-cols-[70px_1fr_76px] sm:grid-cols-[84px_1fr_120px_92px] border-b border-ink/[0.07] px-4 py-2 text-[12px] font-semibold text-soft"><span>Date</span><span>What for</span><span className="max-sm:hidden">Kind</span><span className="text-right">Amount</span></div>
            <div ref={list} className="h-[268px] overflow-hidden sm:h-[340px]">
              {receipts.slice(0, n + 1).map(([d, w, a], i) => {
                const now = i === n
                const show = (s: string, from: number) => (now ? s.slice(0, Math.max(0, Math.floor(((part - from) / 0.28) * s.length))) : s)
                return (
                  <div key={i} className="grid h-9 grid-cols-[70px_1fr_76px] sm:grid-cols-[84px_1fr_120px_92px] items-center border-b border-ink/[0.06] px-4 text-[14px] tabular-nums transition-colors duration-1000" style={{ background: now && !stopped ? "rgb(11 107 242 / .12)" : undefined }}>
                    <span>{show(d, 0.05)}</span><span className="truncate">{show(w, 0.3)}</span><span className="flex items-center gap-2 text-[13px] text-soft max-sm:hidden">{(!now || part > 0.6) && <><i className="size-2 rounded-full" style={{ background: kind(w)[1] }} />{kind(w)[0]}</>}</span><span className="text-right">{show(money(a), 0.65)}</span>
                  </div>
                )
              })}
            </div>
          </Layer>
          <Layer z={50} className="pill absolute right-0 top-[-44px] !w-[min(360px,90%)] sm:right-0 sm:top-[-26px]">
            <Grip />
            {done || stopped ? (
              <>
                <Head mark={<Done />} title={done ? "Done" : "Stopped"}><button type="button" className="key" onClick={again} aria-label="Do the receipts again"><RotateCcw size={14} strokeWidth={2.6} /></button></Head>
                <p className="px-4 pb-3.5 text-[15px] leading-[1.42]">{done ? `Added 12 receipts. They come to ${money(total)}.` : `Added ${n} of 12 before you stopped me.`}</p>
              </>
            ) : (
              <Head mark={running ? <Beats /> : <Held />} title={running ? "Working…" : "Paused"} note={running ? "In the background" : undefined}><PauseKey paused={!running} onClick={() => setRunning(!running)} /><StopKey onClick={() => setStopped(true)} /></Head>
            )}
          </Layer>
          <Layer z={90} className="window over absolute bottom-0 left-4 right-0 h-[232px] sm:left-[40%] sm:h-[270px]">
            <div className="flex h-12 items-center gap-3 px-4"><Lights /><b className="text-[14px]">Your note</b><span aria-hidden className="ml-auto flex items-center gap-4 pr-1 text-soft"><Bold size={15} /><Italic size={15} /><List size={16} /><ImageIcon size={16} /></span></div>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} aria-label="Your note" spellCheck={false} placeholder="Type here. Flick won’t get in your way."
              className="h-[calc(100%-48px)] w-full resize-none bg-transparent px-5 pb-4 pt-1 text-[18px] leading-relaxed text-[#10141b] placeholder:text-soft" />
          </Layer>
          </Depth>
        </div>
      </div>
    </section>
  )
}
