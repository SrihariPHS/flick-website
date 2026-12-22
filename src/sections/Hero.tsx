import type { RefObject } from "react"
import { page } from "@/page"
import { onWindows } from "@/platform"

const tries = ["Make it night", "Draw a sailboat", "Copy the install line", "Show me it in the background"]

export function Hero({ slot }: { slot: RefObject<HTMLDivElement | null> }) {
  return (
    <section id="top" className="relative flex min-h-svh flex-col justify-end pb-[max(9vh,120px)] pt-24 md:justify-center md:pb-16">
      <div className="wrap">
        <h1 className="display max-w-[11ch] text-[clamp(46px,7.3vw,112px)]">
          {["A companion", "that works", "with you."].map((l, i) => (
            <span key={l} className="flicked block whitespace-nowrap" style={{ animationDelay: `${0.12 + i * 0.09}s` }}>{l}</span>
          ))}
        </h1>
        <p className="lede rise mt-6 max-w-[30em] text-white/90" style={{ animationDelay: "0.55s" }}>
          Say what you want done, or type it. Flick opens your apps, clicks the buttons and fills things in on your {onWindows ? "PC" : "Mac"}, while you get on with something else.
        </p>
        <div ref={slot} className="mt-9 hidden h-12 w-[408px] md:block" />
        <div className="rise mt-6 md:mt-5" style={{ animationDelay: "0.95s" }}>
          <p className="text-[14px] text-white/85">This one works on this page. Try it:</p>
          <div className="mt-3 flex max-w-[560px] flex-wrap gap-2">
            {tries.map((t) => (
              <button key={t} type="button" onClick={() => page.ask?.(t)} className="glass h-11 rounded-full px-4 text-[14px] font-medium transition-[background,transform] duration-200 hover:bg-white/22 active:scale-95">{t}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
