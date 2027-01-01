import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { AnimatePresence, motion } from "motion/react"
import { Check, ChevronRight } from "lucide-react"
import { still } from "@/platform"
import { Button } from "@/components/motion/button/base"

export type Entry = "-" | { name: string; icon?: ReactNode; keys?: string; on?: boolean; off?: boolean; act?: () => void; more?: Entry[] }
export type Where = { x: number; y: number }

/** A menu at the pointer. What the app opens to the side opens underneath here, so it fits a phone too. */
export function Menu({ at, items, onClose, label }: { at: Where | null; items: Entry[]; onClose: () => void; label: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState("")
  const from = useRef<Element | null>(null)
  useEffect(() => {
    if (!at) return
    from.current = document.activeElement
    setOpen("")
    box.current?.querySelector<HTMLElement>("button:not(:disabled)")?.focus({ preventScroll: true })
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) onClose() }
    const y = scrollY
    const scrolled = () => { if (Math.abs(scrollY - y) > 60) onClose() }
    addEventListener("pointerdown", away, true)
    addEventListener("scroll", scrolled, { passive: true })
    return () => { removeEventListener("pointerdown", away, true); removeEventListener("scroll", scrolled) }
  }, [at, onClose])
  const keys = (e: React.KeyboardEvent) => {
    const all = [...box.current!.querySelectorAll<HTMLElement>("button:not(:disabled)")]
    const i = all.indexOf(document.activeElement as HTMLElement)
    if (e.key === "ArrowDown") all[(i + 1) % all.length].focus()
    else if (e.key === "ArrowUp") all[(i - 1 + all.length) % all.length].focus()
    else if (e.key === "Escape") { onClose(); (from.current as HTMLElement | null)?.focus?.({ preventScroll: true }) }
    else if (e.key === "Tab") return onClose()
    else return
    e.preventDefault()
    e.stopPropagation()
  }
  const row = (e: Entry, i: number, deep = false): ReactNode => {
    if (e === "-") return <i key={i} className="mx-2.5 my-1 block h-px bg-signal/17" />
    const down = open === e.name
    return (
      <div key={e.name}>
        <Button variant="bare" size="bare" role={e.on === undefined ? "menuitem" : "menuitemcheckbox"} aria-checked={e.on} aria-expanded={e.more ? down : undefined} disabled={e.off}
          onClick={() => { if (e.more) return setOpen(down ? "" : e.name); onClose(); e.act?.() }}
          className={`flex min-h-8 w-full items-center gap-2.5 rounded-[8px] px-2.5 text-left text-[13.5px] outline-none transition-colors duration-150 focus:bg-blue focus:text-ink enabled:hover:bg-blue enabled:hover:text-ink disabled:opacity-40 max-md:min-h-10 ${deep ? "pl-9" : ""}`}>
          {!deep && <span className="grid size-4 place-items-center">{e.on ? <Check size={14} strokeWidth={3} /> : e.icon}</span>}
          <span className="min-w-0 flex-1 truncate">{e.name}</span>
          {deep && e.on && <Check size={14} strokeWidth={3} />}
          {e.keys && <span className="text-[12px] opacity-60">{e.keys}</span>}
          {e.more && <ChevronRight size={14} strokeWidth={2.4} className="transition-transform duration-300" style={{ rotate: down ? "90deg" : "0deg" }} />}
        </Button>
        {e.more && (
          <AnimatePresence initial={false}>
            {down && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : { type: "spring", visualDuration: 0.28, bounce: 0 }} className="overflow-hidden">{e.more.map((x, j) => row(x, j, true))}</motion.div>}
          </AnimatePresence>
        )}
      </div>
    )
  }
  const [w, h] = [252, innerHeight]
  return createPortal(
    <AnimatePresence>
      {at && (
        <motion.div ref={box} role="menu" aria-label={label} onKeyDown={keys} data-lenis-prevent
          initial={{ opacity: 0, scale: still ? 1 : 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: still ? 1 : 0.97, transition: { duration: 0.12 } }} transition={{ type: "spring", visualDuration: 0.2, bounce: 0.1 }}
          className="menu fixed z-[70] origin-top-left overflow-y-auto rounded-[13px] p-1.5"
          style={{ width: w, left: Math.max(8, Math.min(at.x, document.documentElement.clientWidth - w - 8)), ...(at.y > h * 0.58 ? { bottom: h - at.y + 6, maxHeight: at.y - 20, transformOrigin: "0 100%" } : { top: at.y + 6, maxHeight: h - at.y - 20 }) }}>
          {items.map((e, i) => row(e, i))}
        </motion.div>
      )}
    </AnimatePresence>, document.body)
}
