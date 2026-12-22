import { useSyncExternalStore } from "react"
import type { ScrollTarget, ScrollToOptions } from "@/components/motion/smooth-scroll"
import type { Field, Tone } from "./field"
import { onWindows } from "./platform"

/** What Flick can reach on this page: its colour, its scrolling and its glass. */
export const page: { scrollTo?: (to: ScrollTarget, how?: ScrollToOptions) => void; field?: Field; tone: Tone; perch?: HTMLElement | null; ask?: (text: string) => void } = { tone: "blue" }

export function setTone(tone: Tone) {
  page.tone = tone
  document.documentElement.dataset.tone = tone
  page.field?.tone(tone)
  dispatchEvent(new Event("tone"))
}
export function goTo(id: string) {
  const el = document.getElementById(id)
  if (el) page.scrollTo?.(el, { duration: 1.6 })
}

export const ways = {
  mac: { name: "Mac", app: "Terminal", line: "curl -fsSL https://flick.inkwork.studio/mac.txt | bash", needs: "Apple silicon, macOS 26 or later" },
  windows: { name: "Windows", app: "PowerShell", line: "irm https://flick.inkwork.studio/windows.txt | iex", needs: "Windows 11, Intel or AMD" },
}
export const mine = onWindows ? ways.windows : ways.mac
export const others = onWindows ? ways.mac : ways.windows

export function useTone() {
  return useSyncExternalStore((on) => { addEventListener("tone", on); return () => removeEventListener("tone", on) }, () => page.tone)
}
