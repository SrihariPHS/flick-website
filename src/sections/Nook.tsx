import { useState } from "react"
import { AnimatePresence, motion, useMotionValue, animate } from "motion/react"
import { Bars, Grip, Head } from "@/ui/Pill"
import { still } from "@/platform"

/** The top of a screen. Push the pill into the notch and it stays there; press the notch and it comes back out. */
export function Nook() {
  const [inside, setInside] = useState(false)
  const y = useMotionValue(0)
  const spring = still ? { duration: 0 } : ({ type: "spring", visualDuration: 0.42, bounce: 0.18 } as const)
  return (
    <section id="nook" className="scroll-mt-16 py-[13vh]">
      <div className="wrap">
        <div data-own-pill className="relative h-[400px] select-none overflow-hidden rounded-t-[30px] border-[10px] border-b-0 border-black bg-black shadow-[0_40px_90px_-30px_rgb(3_19_47/0.8)] md:h-[460px]" style={{ WebkitMaskImage: "linear-gradient(#000 72%, transparent)", maskImage: "linear-gradient(#000 72%, transparent)" }}>
          <div className="absolute inset-0 rounded-t-[20px]" style={{ background: "radial-gradient(60% 80% at 80% 10%, #e4f6ff, transparent 70%), radial-gradient(80% 90% at 10% 90%, var(--mid), transparent 70%), linear-gradient(170deg, var(--lit), var(--mid))" }} />
          <motion.button type="button" onClick={() => setInside(!inside)} aria-label={inside ? "Take Flick out of the notch" : "Put Flick in the notch"} initial={false} animate={{ width: inside ? 340 : 190, height: inside ? 46 : 32 }} transition={spring}
            className="absolute left-1/2 top-0 z-10 flex -translate-x-1/2 items-center justify-between overflow-hidden rounded-b-[16px] bg-black px-3 text-white" style={{ fontFamily: "var(--font-app)" }}>
            {inside && <><Bars on /><motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="text-[13px] font-semibold">Listening</motion.span></>}
          </motion.button>
          <AnimatePresence>
            {!inside && (
              <div className="absolute inset-x-0 top-[96px] flex justify-center">
                <motion.div className="pill relative w-[min(408px,88%)] cursor-grab touch-pan-x active:cursor-grabbing" style={{ y }} drag="y" dragConstraints={{ top: -96, bottom: 90 }} dragElastic={0.15}
                  onDragEnd={(_, i) => { if (i.offset.y < -48 || i.velocity.y < -500) setInside(true); else animate(y, 0, spring) }}
                  initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.6, y: -90 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.5, y: -100 }} transition={spring}>
                  <Grip /><Head mark={<Bars on />} title="Listening"><span className="mr-2 text-[12px] font-medium text-white/70">0:12</span></Head>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
          <p className="absolute inset-x-0 top-[186px] text-center text-[15px] font-medium text-ink md:top-[200px]">{inside ? "Press the notch to take it out." : "Push the pill up into the notch."}</p>
        </div>
        <div className="mt-2 grid items-end gap-6 md:grid-cols-[1.15fr_1fr] md:gap-16">
          <h2 className="display text-[clamp(38px,5.2vw,76px)]">Have Nook? Keep Flick in it.</h2>
          <p className="lede max-w-[32em] text-white/90">Calls, answers and approvals can show in the notch in place of the pill. <a className="underline decoration-white/50 underline-offset-4 hover:decoration-white" href="https://nook.inkwork.studio">Nook</a> is a separate app, also free, for Mac and Windows.</p>
        </div>
      </div>
    </section>
  )
}
