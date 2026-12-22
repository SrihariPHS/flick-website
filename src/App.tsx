import { useEffect, useRef, useState } from "react"
import { useMotionValueEvent, useScroll } from "motion/react"
import { SmoothScroll, useSmoothScroll } from "@/components/motion/smooth-scroll"
import { PreviewRail } from "@/components/motion/preview-rail"
import { Companion } from "@/ui/Companion"
import { Hero } from "@/sections/Hero"
import { Call } from "@/sections/Call"
import { Background } from "@/sections/Background"
import { Asks, Say } from "@/sections/Say"
import { Nook } from "@/sections/Nook"
import { Footer, Install } from "@/sections/Install"
import { goTo, page } from "@/page"
import { still } from "@/platform"

const stops = [
  { id: "top", label: "Flick" }, { id: "call", label: "Talk to it" }, { id: "background", label: "In the background" }, { id: "say", label: "Things to ask" },
  { id: "asks", label: "When it asks" }, { id: "nook", label: "With Nook" }, { id: "install", label: "Get Flick" }, { id: "questions", label: "Questions" },
]

/** Where you are, down the right-hand side. */
function Rail() {
  const { scrollTo } = useSmoothScroll()
  const [at, setAt] = useState("top")
  const { scrollY } = useScroll()
  useEffect(() => { page.scrollTo = scrollTo }, [scrollTo])
  useMotionValueEvent(scrollY, "change", () => {
    const here = [...stops].reverse().find((s) => (document.getElementById(s.id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.5)
    setAt(here?.id ?? "top")
  })
  return (
    <div className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 transition-colors duration-700 min-[1370px]:block" style={at === "say" ? ({ "--foreground": "#03132f", "--muted-foreground": "rgb(3 19 47 / .55)" } as React.CSSProperties) : undefined}>
      <PreviewRail items={stops} label="Sections" activeId={at} onItemSelect={(s) => goTo(s.id)} highlightActive previewSide="before" className="w-[210px] justify-end" railClassName="[&_[data-slot=preview-rail-tick]]:ml-auto [&_[data-slot=preview-rail-tick]]:!w-7 [&_[data-slot=preview-rail-tick]]:!origin-right"
        previewClassName="flex justify-end" renderPreview={(s) => <span className="block whitespace-nowrap rounded-full bg-white px-4 py-2 text-[14px] font-medium text-ink shadow-[0_10px_24px_-8px_rgb(3_19_47/0.5)]">{s.label}</span>} />
    </div>
  )
}

export function App() {
  const slot = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [lit, setLit] = useState(false)
  useEffect(() => {
    let gone = false
    // The scene is the heavy part, so the words come first and it fades in behind them.
    import("@/field").then(({ startField }) => {
      if (gone) return
      try {
        page.field = startField(canvas.current!, still)
        page.field.tone(page.tone)
        setLit(true)
      } catch { /* No WebGL: the plain gradient stays. */ }
    })
    return () => { gone = true; page.field?.stop(); page.field = undefined }
  }, [])
  return (
    <SmoothScroll lerp={0.07} wheelMultiplier={0.9}>
      <a href="#call" className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-ink focus:translate-y-0">Skip to what it does</a>
      <div aria-hidden className="fixed inset-x-0 top-0 -z-10 h-lvh" style={{ background: "linear-gradient(118deg, var(--deep) 20%, var(--mid) 62%, var(--lit))" }}>
        <canvas ref={canvas} className="block size-full transition-opacity duration-700" style={{ opacity: lit ? 1 : 0 }} />
      </div>
      <main>
        <Hero slot={slot} />
        <Call />
        <Background />
        <Say />
        <Asks />
        <Nook />
        <Install />
      </main>
      <Footer />
      {/* After the hero, which holds its place. */}
      <Companion slot={slot} />
      <Rail />
    </SmoothScroll>
  )
}
