import type Lenis from "lenis"
import type { Field, Tone } from "./field"
import { onWindows, still } from "./platform"

/** What Flick can reach on this page: its colour, its scrolling and its glass. */
export const page: { lenis?: Lenis; field?: Field; tone: Tone; ask?: (text: string) => void } = { tone: "blue" }

export function setTone(tone: Tone) {
  page.tone = tone
  document.documentElement.dataset.tone = tone
  page.field?.tone(tone)
  dispatchEvent(new Event("tone"))
}
export function goTo(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  if (page.lenis) page.lenis.scrollTo(el, { duration: 1.3 })
  else el.scrollIntoView({ behavior: still ? "auto" : "smooth" })
}

export const ways = {
  mac: { name: "Mac", app: "Terminal", line: "curl -fsSL https://flick.inkwork.studio/mac.txt | bash", needs: "Apple silicon, macOS 26 or later" },
  windows: { name: "Windows", app: "PowerShell", line: "irm https://flick.inkwork.studio/windows.txt | iex", needs: "Windows 11, Intel or AMD" },
}
export const mine = onWindows ? ways.windows : ways.mac
export const others = onWindows ? ways.mac : ways.windows
