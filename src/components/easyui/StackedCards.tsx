import { useRef, type ReactNode } from "react"
import { motion, useTransform, type MotionValue } from "framer-motion"
import { cn } from "@/lib/utils"
import { useScene } from "@/scroll"
import { still } from "@/platform"

/* EasyUI's Stacked Cards (easyui.site), taking any picture instead of a photograph and moving on the page's own damped spring. */

export interface StackedCard { id: string; title: string; description: string; visual: ReactNode; className: string }

function Card({ card, index, total, progress }: { card: StackedCard; index: number; total: number; progress: MotionValue<number> }) {
  // A card starts to shrink back once the next one arrives. Deeper cards end up a little smaller.
  const scale = useTransform(progress, [index / total, 1], [1, still ? 1 : 1 - (total - index - 1) * 0.055])
  const rotateX = useTransform(progress, [index / total, 1], [0, still ? 0 : -(total - index - 1) * 5])
  return (
    <div className="sticky w-full" style={{ top: `calc(max(5.5rem, 50svh - 250px) + ${index * 18}px)`, zIndex: index + 1 }}>
      <motion.article style={{ scale, rotateX, transformPerspective: 1400, transformOrigin: "top center" }} className={cn("slab grid overflow-hidden rounded-[30px] md:min-h-[440px] md:grid-cols-2", card.className)}>
        <div className="flex flex-col justify-between gap-8 p-7 sm:p-11">
          <h3 className="display text-[clamp(30px,3.6vw,54px)]">{card.title}</h3>
          <p className="max-w-[28em] text-[17px] leading-relaxed">{card.description}</p>
        </div>
        <div className="relative grid min-h-[230px] place-items-center overflow-hidden p-6">{card.visual}</div>
      </motion.article>
    </div>
  )
}

export function StackedCards({ cards, className }: { cards: StackedCard[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const progress = useScene(ref)
  return (
    <div ref={ref} className={cn("relative flex flex-col gap-[22vh] pb-[18vh]", className)}>
      {cards.map((c, i) => <Card key={c.id} card={c} index={i} total={cards.length} progress={progress} />)}
    </div>
  )
}
