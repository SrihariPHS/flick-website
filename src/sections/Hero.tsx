import { useCallback, useEffect, useState } from "react"
import { PressButton } from "@/components/easyui/PressButton"
import { SharedLayoutBg } from "@/components/motion/shared-layout-bg"
import { TextReveal } from "@/components/motion/text-reveal"
import { endCall, say, stop } from "@/flick/brain"
import { Desk } from "@/flick/Desk"
import { get, useFlick } from "@/flick/store"
import { goTo } from "@/page"
import { onWindows, still, useClock } from "@/platform"
import { Hills } from "@/ui/Hills"

const lines = ["Put dinner on Friday at 7", "Fill in my receipts", "Tell Maya I’m on my way"]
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
  useEffect(() => {
    let timer = 0
    const on = (e: globalThis.Event) => {
      setMine(true)
      if (get().busy) stop()
      if (get().call) endCall()
      clearTimeout(timer)
      timer = window.setTimeout(() => say((e as CustomEvent<string>).detail), still ? 0 : 1300)
    }
    addEventListener("flick-ask", on)
    return () => { removeEventListener("flick-ask", on); clearTimeout(timer) }
  }, [])
  const use = useCallback(() => setMine(true), [])
  return (
    <section id="top" className="relative isolate flex min-h-svh flex-col pb-[clamp(24px,4svh,44px)]">
      <div className="stage absolute inset-2 -z-20 md:inset-2.5"><Hills /><i className="edges absolute inset-0 rounded-[inherit]" style={{ opacity: s.edges ? 1 : 0 }} /></div>
      <header className="bar-top mx-auto mt-5 flex h-[60px] w-[min(620px,100%-40px)] shrink-0 items-center justify-between rounded-full pl-3 pr-2 md:mt-6">
        <a href="#top" className="flex items-center gap-1.5 rounded-full pr-3 text-[19px] font-semibold tracking-[-0.025em]"><img src="flick.svg" alt="" width={38} height={38} />Flick</a>
        <nav aria-label="On this page" className="flex items-center text-[15px] font-medium">
          <SharedLayoutBg inset={0} pillClassName="rounded-full bg-signal/[0.12]" className="w-auto flex-row max-md:hidden">
            {[["learn", "How it works"], ["questions", "Questions"]].map(([id, n]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); goTo(id) }} className="whitespace-nowrap rounded-full px-4 py-2.5 text-ink/85">{n}</a>)}
          </SharedLayoutBg>
          <PressButton onClick={() => goTo("install")} className="solid ml-2 h-11 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold !text-white hover:opacity-100">Get Flick</PressButton>
        </nav>
      </header>
      <div className="wrap shrink-0 pt-[clamp(12px,4.4svh,52px)] text-center">
        <TextReveal as="h1" text="A companion that *works *with *you." stagger={0.09} blur={18} yOffset="70%" className="display text-[clamp(40px,min(5.1vw,8.6svh),74px)]" />
        <p className="lede rise mx-auto mt-[clamp(8px,1.8svh,18px)] max-w-[34em] !text-ink/75 [text-wrap:balance]!" style={{ animationDelay: "0.45s" }}>Say or type what you need, and Flick does it on your {onWindows ? "PC" : "Mac"} while you carry on.</p>
      </div>
      <div ref={ref} onAnimationEnd={(e) => { if (e.animationName === "rise-last") e.currentTarget.classList.remove("opening") }} className="opening wrap mt-[clamp(16px,3.4svh,38px)] !w-[min(1240px,100%-24px)] md:!w-[min(1240px,100%-72px)]">
        <div className="h-[clamp(430px,calc(100svh-334px),680px)] max-md:h-[clamp(430px,calc(100svh-262px),560px)]"><Desk onUse={use} idea={{ text: lines[next], t: t / REST, playing: free && !mine, go: () => { use(); go(next) } }} /></div>
      </div>
    </section>
  )
}
