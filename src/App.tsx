import { useEffect } from "react"
import { SmoothScroll, useSmoothScroll } from "@/components/motion/smooth-scroll"
import { reasons } from "@/film/scenes"
import { page } from "@/page"
import { Film } from "@/sections/Film"
import { Hero } from "@/sections/Hero"
import { Install, Questions, Report } from "@/sections/Install"
import { Nook } from "@/sections/Nook"
import { Options } from "@/sections/Options"
import { Guide } from "@/ui/Guide"

/** Lets links scroll the page the way a wheel does. */
function Reach() {
  const { scrollTo } = useSmoothScroll()
  useEffect(() => { page.scrollTo = scrollTo }, [scrollTo])
  return null
}

export function App() {
  useEffect(() => {
    let gone = false
    // The glass is the heavy part, so the words come first.
    import("@/glass").then(({ startGlass }) => {
      if (gone) return
      try {
        page.glass = startGlass()
      } catch { /* No WebGL: the panels are plain frosted glass. */ }
    })
    return () => { gone = true; page.glass?.stop(); page.glass = undefined }
  }, [])
  return (
    <SmoothScroll lerp={0.085}>
      <a href="#learn" className="tint fixed left-4 top-4 z-[90] -translate-y-24 rounded-full px-5 py-3 text-[15px] font-semibold focus:translate-y-0">Skip to how it works</a>
      <main>
        <Hero />
        <Options id="why" title="Hand over the boring bits." intro="Say what you want done. Flick does the clicking and typing, and you get your time back." of={reasons} wall="0.62 0.6 0.62" />
        <Film />
        <Nook />
        <Install />
        <Questions />
        <Report />
      </main>
      <Guide />
      <Reach />
    </SmoothScroll>
  )
}
