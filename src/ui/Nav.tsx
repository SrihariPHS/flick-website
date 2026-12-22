import { useEffect, useState } from "react"
import { GlassNavbar } from "@/components/easyui/GlassNavbar"
import { PressButton } from "@/components/easyui/PressButton"
import { goTo } from "@/page"

const links = [["together", "Talk"], ["background", "Work"], ["say", "Ask"], ["nook", "Nook"], ["questions", "Questions"]]

export function Nav() {
  const [here, setHere] = useState("top")
  useEffect(() => {
    // Whichever section crosses the middle of the screen is where you are.
    const io = new IntersectionObserver((all) => all.forEach((e) => e.isIntersecting && setHere(e.target.id)), { rootMargin: "-50% 0px -50% 0px" })
    for (const id of ["top", "install", ...links.map((l) => l[0])]) io.observe(document.getElementById(id)!)
    return () => io.disconnect()
  }, [])
  return (
    <GlassNavbar sticky={false} className="fixed inset-x-0 top-0" activeId={here} brandHref="#top"
      brand={<span className="flex items-center gap-1 text-[19px] font-semibold tracking-[-0.03em]"><img src="/flick.png" alt="" width={36} height={36} />Flick</span>}
      items={links.map(([id, label]) => ({ id, label, href: `#${id}`, onClick: (e) => { e.preventDefault(); goTo(id) } }))}
      cta={<PressButton data-press onClick={() => goTo("install")} className="tint h-11 rounded-[11px] px-5 text-[15px] font-semibold !text-white hover:opacity-100">Get Flick</PressButton>} />
  )
}
