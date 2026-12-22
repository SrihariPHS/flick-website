import { useCallback, useEffect, useRef, useState } from "react"
import { PressButton } from "@/components/easyui/PressButton"
import { say } from "@/flick/brain"
import { Desk } from "@/flick/Desk"
import { useFlick } from "@/flick/store"
import { goTo } from "@/page"
import { onWindows, still, useClock } from "@/platform"
import { Filling } from "@/ui/Controls"
import { Scene } from "@/ui/Scene"

const lines = ["Add oat milk to groceries", "Put dinner on Friday at 7", "Draw a sailboat", "Tell Maya I’m on my way"]
const REST = 3

/** The first screen is Flick itself. It works through a few requests until you touch anything. */
export function Hero() {
  const s = useFlick()
  const [mine, setMine] = useState(still) // you have taken over
  const [next, setNext] = useState(0)
  const free = !mine && !s.busy && !s.access && !s.draft
  const { ref, t, setT } = useClock(free, 0.4)
  const row = useRef<HTMLDivElement>(null)
  const go = useCallback((i: number) => { say(lines[i]); setNext((i + 1) % lines.length); setT(0) }, [setT])
  // It ends on the one that needs an answer from you.
  useEffect(() => { if (free && t >= REST) { go(next); if (next === lines.length - 1) setMine(true) } }, [free, t, next, go])
  useEffect(() => { const b = row.current?.children[next] as HTMLElement | undefined, p = row.current; if (b && p && !mine) p.scrollTo({ left: b.offsetLeft - 24, behavior: "smooth" }) }, [next, mine])
  const use = useCallback(() => setMine(true), [])
  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col pb-9">
      <Scene />
      <div data-wall="0.5 0.47 0.86" className="stage absolute inset-2 -z-20 md:inset-2.5"><i className="edges absolute inset-0 rounded-[inherit]" style={{ opacity: s.edges ? 1 : 0 }} /></div>
      <header className="wrap mt-2.5 flex h-[76px] shrink-0 items-center justify-between max-md:h-16">
        <a href="#top" className="flex items-center gap-1.5 text-[20px] font-semibold tracking-[-0.03em]"><img src="/flick.png" alt="" width={38} height={38} />Flick</a>
        <nav aria-label="On this page" className="flex items-center gap-1 text-[15px] font-medium">
          {[["learn", "How it works"], ["apps", "What it does"], ["questions", "Questions"]].map(([id, n]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id) }} className="press rounded-full px-4 py-2.5 transition-colors duration-300 hover:bg-white/40 max-md:hidden">{n}</a>)}
          <PressButton onClick={() => goTo("install")} className="tint ml-2 h-11 rounded-full px-5 text-[15px] font-semibold !text-white hover:opacity-100">Get Flick</PressButton>
        </nav>
      </header>
      <div className="wrap shrink-0 pt-[clamp(10px,3.4svh,40px)] text-center">
        <h1 className="display rise text-[clamp(40px,min(5.5vw,9svh),80px)]" style={{ animationDelay: "0.1s" }}><span data-guide="1.03 0.62">A companion that works with you.</span></h1>
        <p className="lede rise mx-auto mt-[clamp(8px,1.6svh,16px)] max-w-[34em] !text-ink/80 [text-wrap:balance]!" style={{ animationDelay: "0.3s" }}>Say or type what you need, and Flick does it on your {onWindows ? "PC" : "Mac"} while you carry on. Try it here.</p>
      </div>
      <div className="rise wrap mt-[clamp(16px,3.2svh,34px)] !w-[min(1200px,100%-24px)]" style={{ animationDelay: "0.5s" }}>
        <div className="h-[clamp(420px,calc(100svh-406px),640px)] max-md:h-[clamp(430px,calc(100svh-270px),540px)]"><Desk onUse={use} /></div>
      </div>
      <div ref={ref} className="rise mt-4 shrink-0" style={{ animationDelay: "0.7s" }}>
        <div ref={row} className="slab mx-auto flex w-fit max-w-[calc(100%-32px)] gap-0.5 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none]">
          {lines.map((l, i) => (
            <button key={l} type="button" onClick={() => { use(); go(i) }} disabled={s.busy || !!s.access} className="press flex min-h-11 hover:bg-white/60 shrink-0 items-center gap-2 rounded-full px-4 text-[15px] font-medium transition-opacity duration-300 disabled:opacity-70">
              “{l}”{!mine && <Filling t={t / REST} on={free && i === next} className={`${free && i === next ? "ml-1" : "!w-0 -ml-2"}`} />}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
