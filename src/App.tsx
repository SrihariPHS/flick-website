import { memo, startTransition, useEffect, useState } from "react"
import { sectionsReady } from "@/page"
import { Asks } from "@/sections/Asks"
import { Hero } from "@/sections/Hero"
import { Install, Questions, Report } from "@/sections/Install"
import { Nook } from "@/sections/Nook"
import { Steps } from "@/sections/Steps"

const Rest = memo(() => (
  <>
        <Steps />
        <Asks />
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
  useEffect(() => { if (more) sectionsReady() }, [more])
  return (
    <>
      <a href="#learn" className="tint fixed left-4 top-4 z-[90] -translate-y-24 rounded-full px-5 py-3 text-[15px] font-semibold focus:translate-y-0">Skip to how it works</a>
      <main>
        <Hero />
        {more ? <Rest /> : <div style={{ height: "700vh" }} />}
      </main>
    </>
  )
}
