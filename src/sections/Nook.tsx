import { useRef, useState } from "react"
import { motion, useMotionValueEvent } from "motion/react"
import { DynamicIsland, DynamicIslandView } from "@/components/motion/dynamic-island"
import { Bars, Grip, Head } from "@/ui/Pill"
import { still } from "@/platform"
import { usePart, useScene } from "@/scroll"

/** The top of a screen. Scrolling pushes the pill up into the notch, and the notch takes it in. */
export function Nook() {
  const ref = useRef<HTMLElement>(null)
  const p = useScene(ref)
  const arrive = useScene(ref, ["start end", "start start"])
  const [inside, setInside] = useState(still)
  useMotionValueEvent(p, "change", (v) => { if (!still) setInside(v > 0.56) })
  const screen = { y: usePart(arrive, [0, 1], [190, 0]), scale: usePart(arrive, [0, 1], [0.86, 1]), rotateX: usePart(arrive, [0.1, 1], [58, 0]), transformPerspective: 1300 }
  const pill = { y: usePart(p, [0.18, 0.58], [0, -106]), scale: usePart(p, [0.34, 0.6], [1, 0.52]), opacity: usePart(p, [0.5, 0.58], [1, 0]) }
  const words = { y: usePart(arrive, [0.3, 1], [80, 0]), opacity: usePart(arrive, [0.4, 0.95], [0, 1]) }
  return (
    <section ref={ref} id="nook" className="relative h-[250svh] motion-reduce:h-auto">
      <div className="sticky top-0 flex min-h-svh flex-col justify-center overflow-hidden py-16">
        <div className="wrap">
          <div className="relative"><i aria-hidden className="absolute -inset-x-[6%] -top-[24%] bottom-0" style={{ background: "radial-gradient(closest-side, rgb(var(--glow) / 0.5), transparent)" }} />
          <motion.div data-own-pill style={{ ...screen, WebkitMaskImage: "linear-gradient(#000 66%, transparent)", maskImage: "linear-gradient(#000 66%, transparent)" }} className="relative h-[min(400px,46svh)] origin-top overflow-hidden rounded-t-[30px] border-[10px] border-b-0 border-black bg-black shadow-[inset_0_2px_1px_rgb(255_255_255/0.3)] outline outline-1 outline-white/20 md:h-[min(470px,52svh)]">
            <div className="lit absolute inset-0 rounded-t-[20px]" />
            {/* Its top corners stay above the edge of the screen, which is what makes an island a notch. */}
            <div className="absolute inset-x-0 -top-8 z-10 flex justify-center">
              <DynamicIsland view={inside ? "call" : null} compact={<span className="block h-[54px] w-[150px]" />} className="bg-black !text-white shadow-none">
                <DynamicIslandView id="call" className="px-5 pb-3 pt-[42px]">
                  <span className="flex w-[min(330px,64vw)] items-center gap-3 text-[15px] font-semibold" style={{ fontFamily: "var(--font-app)" }}><Bars on />Listening<span className="ml-auto text-[13px] font-medium text-white/75">0:12</span></span>
                </DynamicIslandView>
              </DynamicIsland>
            </div>
            <div className="absolute inset-x-0 top-[106px] flex justify-center">
              <motion.div style={pill} className="pill relative w-[min(408px,88%)]"><Grip /><Head mark={<Bars on />} title="Listening"><span className="mr-2 text-[12px] font-medium text-white/70">0:12</span></Head></motion.div>
            </div>
          </motion.div></div>
          <motion.div style={words} className="mt-2 grid items-end gap-6 md:grid-cols-[1.15fr_1fr] md:gap-16">
            <h2 className="display text-[clamp(38px,5.2vw,76px)]">Have Nook? Keep Flick in it.</h2>
            <p className="lede max-w-[32em]">Calls, answers and approvals can show in the notch in place of the pill. <a className="underline decoration-white/50 underline-offset-4 hover:decoration-white" href="https://nook.inkwork.studio">Nook</a> is a separate app, also free, for Mac and Windows.</p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
