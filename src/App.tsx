import { memo, startTransition, useEffect, useState } from "react"
import { SmoothScroll, useSmoothScroll } from "@/components/motion/smooth-scroll"
import { reasons } from "@/film/scenes"
import { page } from "@/page"
import { Film } from "@/sections/Film"
import { Hero } from "@/sections/Hero"
import { Install, Questions, Report } from "@/sections/Install"
import { Nook } from "@/sections/Nook"
import { Options } from "@/sections/Options"

/** Lets links scroll the page the way a wheel does. */
function Reach() {
  const { scrollTo } = useSmoothScroll()
  useEffect(() => { page.scrollTo = scrollTo }, [scrollTo])
  return null
}

const Rest = memo(() => (
  <>
        <Options id="why" title="Hand over the *boring *bits." intro="Say what you want done. Flick does the clicking and typing, and you get your time back." of={reasons} />
        <Film />
        <Nook />
        <Install />
        <Questions />
        <Report />
  </>
))

export function App() {
  // The first screen comes first. The rest is built straight after, in pieces small enough not to hold anything up.
  const [more, setMore] = useState(false)
  useEffect(() => { const t = setTimeout(() => startTransition(() => setMore(true)), 60); return () => clearTimeout(t) }, [])
  return (
    <SmoothScroll lerp={0.085}>
      <a href="#learn" className="tint fixed left-4 top-4 z-[90] -translate-y-24 rounded-full px-5 py-3 text-[15px] font-semibold focus:translate-y-0">Skip to how it works</a>
      <main>
        <Hero />
        {more ? <Rest /> : <div style={{ height: "600vh" }} />}
      </main>
      <Reach />
    </SmoothScroll>
  )
}
