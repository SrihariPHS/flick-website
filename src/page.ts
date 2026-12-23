import { animate } from "motion/react"
import { onWindows, still } from "./platform"

/** Links glide down the page. A wheel, a finger or a key takes over at once. */
export function glideTo(top: number) {
  const to = Math.min(top, document.documentElement.scrollHeight - innerHeight)
  if (still) return scrollTo(0, to)
  const moving = animate(scrollY, to, { duration: 1.3, ease: [0.65, 0, 0.2, 1], onUpdate: (y) => scrollTo({ top: y, behavior: "instant" }), onComplete: () => over() })
  const halt = () => { moving.stop(); over() }
  const kinds = ["wheel", "touchstart", "keydown", "pointerdown"] as const
  const over = () => kinds.forEach((k) => removeEventListener(k, halt))
  kinds.forEach((k) => addEventListener(k, halt, { passive: true }))
}

/** Goes up to the practice computer and asks Flick for this there. */
export function askFlick(text: string) {
  goTo("top")
  dispatchEvent(new CustomEvent("flick-ask", { detail: text }))
}

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (el) glideTo(el.getBoundingClientRect().top + scrollY)
}

export const ways = {
  mac: { name: "Mac", app: "Terminal", line: "curl -fsSL https://flick.inkwork.studio/mac.txt | bash", needs: "Any M-series Mac with macOS 26" },
  windows: { name: "Windows", app: "PowerShell", line: "irm https://flick.inkwork.studio/windows.txt | iex", needs: "Windows 11 with Intel or AMD" },
}
export const mine = onWindows ? ways.windows : ways.mac
export const others = onWindows ? ways.mac : ways.windows
