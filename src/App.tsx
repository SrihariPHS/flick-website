import { useEffect, useRef, useState } from "react"
import Lenis from "lenis"
import { Companion } from "@/ui/Companion"
import { Hero } from "@/sections/Hero"
import { Call } from "@/sections/Call"
import { Background } from "@/sections/Background"
import { Asks, Say } from "@/sections/Say"
import { Nook } from "@/sections/Nook"
import { Footer, Install } from "@/sections/Install"
import { page, setTone } from "@/page"
import { still } from "@/platform"
import type { Tone } from "@/field"

const dots: [Tone, string][] = [["blue", "#2f9df5"], ["red", "#f04a44"], ["green", "#2bb981"], ["night", "#0a1737"]]

function Header() {
  const [tone, set] = useState<Tone>(page.tone)
  useEffect(() => {
    const on = () => set(page.tone)
    addEventListener("tone", on)
    return () => removeEventListener("tone", on)
  }, [])
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="wrap flex h-[76px] items-center justify-between">
        <a href="#top" className="flex items-center gap-2 text-[21px] font-semibold tracking-[-0.03em]"><img src="/flick.png" alt="" width={40} height={40} />Flick</a>
        <div className="flex items-center gap-1 sm:gap-6">
          <div role="group" aria-label="Page colour" className="flex">
            {dots.map(([t, c]) => (
              <button key={t} type="button" data-dot={t} aria-label={`Make the page ${t}`} aria-pressed={tone === t} onClick={() => setTone(t)} className="group grid h-11 w-8 place-items-center">
                <i className="size-[18px] rounded-full ring-white transition-[transform,box-shadow] duration-200 group-hover:scale-115" style={{ background: c, boxShadow: `inset 0 1px 2px rgb(255 255 255/.5), 0 0 0 ${tone === t ? 2.5 : 1}px rgb(255 255 255/${tone === t ? 1 : 0.55})` }} />
              </button>
            ))}
          </div>
          <a href="#install" className="btn !h-11 bg-white !px-5 !text-[15px] text-ink hover:bg-ice">Get Flick</a>
        </div>
      </div>
    </header>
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
  useEffect(() => {
    if (still || matchMedia("(pointer: coarse)").matches) return
    const lenis = new Lenis({ lerp: 0.12, anchors: true, autoRaf: true })
    page.lenis = lenis
    return () => { lenis.destroy(); page.lenis = undefined }
  }, [])
  return (
    <>
      <a href="#call" className="fixed left-4 top-4 z-50 -translate-y-24 rounded-full bg-white px-5 py-3 text-[15px] font-semibold text-ink focus:translate-y-0">Skip to what it does</a>
      <div aria-hidden className="fixed inset-x-0 top-0 -z-10 h-lvh" style={{ background: "linear-gradient(118deg, var(--deep) 20%, var(--mid) 62%, var(--lit))" }}>
        <canvas ref={canvas} className="block size-full transition-opacity duration-700" style={{ opacity: lit ? 1 : 0 }} />
      </div>
      <Header />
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
    </>
  )
}
