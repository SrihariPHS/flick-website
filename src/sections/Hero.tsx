import { useCallback, useEffect, useState } from "react"
import { PressButton } from "@/components/easyui/PressButton"
import { TextReveal } from "@/components/motion/text-reveal"
import { say } from "@/flick/brain"
import { Desk } from "@/flick/Desk"
import { useFlick } from "@/flick/store"
import { goTo } from "@/page"
import { onWindows, still, useClock } from "@/platform"
import { Scene } from "@/ui/Scene"

const lines = ["Add oat milk to groceries", "Put dinner on Friday at 7", "Draw a sailboat", "Tell Maya I’m on my way"]
const REST = 3

/** The first screen is Flick itself. It works through a few requests until you touch anything; after that it only suggests. */
export function Hero() {
  const s = useFlick()
  const [mine, setMine] = useState(still) // you have taken over
  const [next, setNext] = useState(0)
  const free = !s.busy && !s.access && !s.draft && !s.call
  const { ref, t, setT } = useClock(free && !still, 0)
  const go = useCallback((i: number) => { say(lines[i]); setNext((i + 1) % lines.length); setT(0) }, [setT])
  useEffect(() => {
    if (!free || t < REST) return
    if (mine) { setNext((next + 1) % lines.length); setT(0); return }
    go(next)
    // It ends on the one that needs an answer from you.
    if (next === lines.length - 1) setMine(true)
  }, [free, t, next, mine, go, setT])
  // Whatever it just did is shown for a moment before the next idea.
  useEffect(() => { if (!free) setT(0) }, [free, setT])
  const use = useCallback(() => setMine(true), [])
  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col pb-[clamp(24px,4svh,44px)]">
      <Scene />
      <div data-wall="0.5 0.5 0.9" className="stage absolute inset-2 -z-20 md:inset-2.5"><i className="edges absolute inset-0 rounded-[inherit]" style={{ opacity: s.edges ? 1 : 0 }} /></div>
      <header className="wrap mt-3 flex h-[72px] shrink-0 items-center justify-between max-md:h-16">
        <a href="#top" className="flex items-center gap-1 text-[20px] font-semibold tracking-[-0.03em]"><img src="/flick.png" alt="" width={42} height={42} />Flick</a>
        <nav aria-label="On this page" className="flex items-center text-[15px] font-medium">
          {[["learn", "How it works"], ["apps", "What it does"], ["questions", "Questions"]].map(([id, n]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id) }} className="press rounded-full px-4 py-2.5 text-ink/80 hover:bg-white/50 hover:text-ink max-md:hidden">{n}</a>)}
          <PressButton onClick={() => goTo("install")} className="dark-glass ml-3 h-11 rounded-full px-5 text-[15px] font-semibold !text-white hover:opacity-100">Get Flick</PressButton>
        </nav>
      </header>
      <div className="wrap shrink-0 pt-[clamp(12px,4.4svh,52px)] text-center">
        <TextReveal as="h1" text="A companion that works with you." stagger={0.07} className="display text-[clamp(40px,min(5.1vw,8.6svh),74px)]" />
        <p className="lede rise mx-auto mt-[clamp(8px,1.8svh,18px)] max-w-[34em] !text-ink/75 [text-wrap:balance]!" style={{ animationDelay: "0.45s" }}>Say or type what you need, and Flick does it on your {onWindows ? "PC" : "Mac"} while you carry on.</p>
      </div>
      <div ref={ref} className="rise wrap mt-[clamp(16px,3.4svh,38px)] !w-[min(1240px,100%-24px)]" style={{ animationDelay: "0.6s", animationDuration: "1.6s" }}>
        <div className="h-[clamp(430px,calc(100svh-334px),680px)] max-md:h-[clamp(430px,calc(100svh-262px),560px)]"><Desk onUse={use} idea={{ text: lines[next], t: t / REST, playing: free && !mine, go: () => { use(); go(next) } }} /></div>
      </div>
    </section>
  )
}
