import type { ScrollTarget, ScrollToOptions } from "@/components/motion/smooth-scroll"
import type { Glass } from "./glass"
import { onWindows } from "./platform"

export const page: { scrollTo?: (to: ScrollTarget, how?: ScrollToOptions) => void; glass?: Glass } = {}

export function goTo(id: string) {
  const el = document.getElementById(id)
  if (el) page.scrollTo?.(el, { duration: 1.8 })
}

export const ways = {
  mac: { name: "Mac", app: "Terminal", line: "curl -fsSL https://flick.inkwork.studio/mac.txt | bash", needs: "Any M-series Mac with macOS 26" },
  windows: { name: "Windows", app: "PowerShell", line: "irm https://flick.inkwork.studio/windows.txt | iex", needs: "Windows 11 with Intel or AMD" },
}
export const mine = onWindows ? ways.windows : ways.mac
export const others = onWindows ? ways.mac : ways.windows
