import { useEffect, useRef } from "react"
import { SmoothScroll, useSmoothScroll } from "@/components/motion/smooth-scroll"
import { Companion } from "@/ui/Companion"
import { Nav } from "@/ui/Nav"
import { Hero } from "@/sections/Hero"
import { Together } from "@/sections/Together"
import { Background } from "@/sections/Background"
import { Say } from "@/sections/Say"
import { Nook } from "@/sections/Nook"
import { Footer, Install, Questions } from "@/sections/Install"
import { page } from "@/page"
import { still } from "@/platform"

/** Lets the pill scroll the page the way a wheel does. */
function Reach() {
  const { scrollTo } = useSmoothScroll()
  useEffect(() => { page.scrollTo = scrollTo }, [scrollTo])
  return null
}

export function App() {
  const slot = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let gone = false
    // The glass is the heavy part, so the words come first.
    import("@/glass").then(({ startGlass }) => {
      if (gone) return
      try {
        page.glass = startGlass(still)
      } catch { /* No WebGL: the panels are plain frosted glass. */ }
    })
    return () => { gone = true; page.glass?.stop(); page.glass = undefined }
  }, [])
  return (
    <SmoothScroll lerp={0.075}>
      <a href="#together" className="tint fixed left-4 top-4 z-[60] -translate-y-24 rounded-full px-5 py-3 text-[15px] font-semibold focus:translate-y-0">Skip to what it does</a>
      <Nav />
      <main>
        <Hero slot={slot} />
        <Together />
        <Background />
        <Say />
        <Nook />
        <Install />
        <Questions />
      </main>
      <Footer />
      {/* After the hero, which holds its place. */}
      <Companion slot={slot} />
      <Reach />
    </SmoothScroll>
  )
}
