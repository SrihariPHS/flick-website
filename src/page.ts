import { animate } from "motion/react"
import { onWindows, still } from "./platform"

/** Links glide down the page. A wheel, a finger or a key takes over at once. */
export function glideTo(top: number, sectionLink = false) {
  const to = Math.min(top, document.documentElement.scrollHeight - innerHeight)
  if (still) return scrollTo(0, to)
  const screens = Math.abs(to - scrollY) / innerHeight
  const duration = sectionLink ? Math.min(1.15, 0.58 + screens * 0.075) : 1.3
  const moving = animate(scrollY, to, {
    duration,
    ease: sectionLink ? [0.36, 0.12, 0.35, 1] : [0.65, 0, 0.2, 1],
    onUpdate: (y) => scrollTo({ top: y, behavior: "instant" }),
    onComplete: () => over(),
  })
  const halt = () => { moving.stop(); over() }
  const kinds = ["wheel", "touchstart", "keydown", "pointerdown"] as const
  const over = () => kinds.forEach((k) => removeEventListener(k, halt))
  kinds.forEach((k) => addEventListener(k, halt, { passive: true }))
}

/** Goes up to the practice computer and asks Flick for this there. */
export function askFlick(text: string) {
  glideTo(0)
  dispatchEvent(new CustomEvent("flick-ask", { detail: text }))
}

export function goTo(id: string) {
  const target = document.getElementById(id)
  if (target) glideTo(scrollY + target.getBoundingClientRect().top, true)
  else pendingSection = id
}

// The hero accepts clicks before the rest of the page has mounted.
let pendingSection: string | undefined
export function sectionsReady() {
  const id = pendingSection
  pendingSection = undefined
  if (id) goTo(id)
}

export const ways = {
  mac: { name: "Mac", app: "Terminal", line: "curl -fsSL https://flick.inkwork.studio/mac.txt | bash", needs: "Any M-series Mac with macOS 26" },
  windows: { name: "Windows", app: "PowerShell", line: "irm https://flick.inkwork.studio/windows.txt | iex", needs: "Windows 11 with Intel or AMD" },
}
export const mine = onWindows ? ways.windows : ways.mac
export const others = onWindows ? ways.mac : ways.windows
