import { Marquee } from "@/components/motion/marquee"
import { askFlick } from "@/page"
import { SendIcon } from "@/ui/Icons"
import { Reveal } from "@/ui/Reveal"

const asks = ["Put dinner on Saturday at 6", "Find a quiet walk near a station", "Fill in my receipts", "What’s the weather", "Tell Maya I’m on my way", "Open Safari, then the weather", "Tick off eggs", "Play the next song", "Remember that I like tea"]
/** Things to ask, going by slowly. Each one runs on the practice computer at the top. */
export const Asks = () => (
  <section aria-label="Things to ask" className="py-[clamp(36px,7svh,72px)]">
    <Reveal className="wrap">
      <p className="mb-5 text-center text-[17px] font-medium text-ink/80">Try one. It runs at the top of this page.</p>
      <div className="grid gap-2.5 max-md:-mx-6">{[asks.slice(0, 5), asks.slice(5)].map((row, n) => <Marquee key={n} speed={n ? 58 : 50} direction={n ? "right" : "left"} gap="10px">{[...row, ...row].map((a, i) => <button key={i} type="button" tabIndex={i < row.length ? undefined : -1} aria-hidden={i >= row.length} onClick={() => askFlick(a)} className="ask flex h-12 items-center gap-2.5 whitespace-nowrap rounded-full pl-5 pr-4 text-[16px] font-medium">{a}<span className="text-signal"><SendIcon size={16} /></span></button>)}</Marquee>)}</div>
    </Reveal>
  </section>
)
