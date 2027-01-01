import { useSyncExternalStore } from "react"

/* One practice computer and one Flick for the whole page. Whatever changes here (a setting, a memory, a list) changes everywhere. */

export type App = "notes" | "messages" | "calendar" | "safari" | "freeform" | "music" | "settings"
export type Item = { id: number; text: string; done?: boolean }
export type Event = { id: number; name: string; day: number; hour: number; new?: boolean; /** Hours it takes, two if it doesn’t say. */ long?: number; /** Which calendar it’s in, by colour. Anything added here is blue. */ tone?: string }
export type Fact = { id: number; text: string; kind: "Note" | "Procedure" | "Shortcut"; name?: string; scope: string }
export type Entry = { id: number; title: string; detail: string; state: string; secs: number; at: Date }
export type Tab = "General" | "Intelligence" | "Voice" | "Computer use" | "Memory" | "Activity" | "Privacy" | "About"
export type Outcome = "" | "done" | "stopped" | "ask" | "told" | "off"

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
export const receipts: [string, string, number][] = [
  ["3 Dec", "Train to the city", 8.4], ["3 Dec", "Lunch", 16.5], ["4 Dec", "Printer paper", 12.95], ["7 Dec", "Coffee", 9.8],
  ["8 Dec", "Taxi", 27.6], ["9 Dec", "Notebooks", 18], ["10 Dec", "Train home", 8.4], ["11 Dec", "Lunch", 14.2],
]
let last = 100
export const id = () => ++last

const start = {
  // The practice computer
  open: ["calendar"] as App[], // the last one is in front
  list: "Trip",
  lists: { Groceries: [{ id: 1, text: "Eggs" }, { id: 2, text: "Bread" }, { id: 14, text: "Tomatoes", done: true }], Trip: [{ id: 3, text: "Sleeping bags", done: true }, { id: 4, text: "Big tent" }, { id: 5, text: "Water bottles" }] } as Record<string, Item[]>,
  field: "",
  receipts: 0,
  part: 0, // how much of the next receipt is written, 0 to 1
  chat: [{ id: 11, me: false, text: "I found the good bakery." }, { id: 12, me: true, text: "The one by the lake?" }, { id: 13, me: false, text: "Yes! Saturday, then." }, { id: 6, me: false, text: "Are we still on for tonight?" }] as { id: number; me: boolean; text: string }[],
  message: "",
  writing: false, // Maya
  events: [{ id: 7, name: "Dentist", day: 1, hour: 10, tone: "#b52a70" }, { id: 8, name: "Lunch", day: 3, hour: 12, tone: "#6b47c7" }, { id: 15, name: "Swim", day: 0, hour: 17, long: 2.5, tone: "#00786e" }, { id: 16, name: "Pack", day: 5, hour: 9, long: 3, tone: "#86770f" }, { id: 17, name: "Choir", day: 2, hour: 16, long: 3, tone: "#6b47c7" }, { id: 18, name: "Beach", day: 6, hour: 11, long: 6, tone: "#00786e" }] as Event[],
  site: "" as string,
  back: [] as string[],
  ink: [] as string[],
  playing: false,
  track: 0,
  volume: 45,
  popup: "",
  ring: false,
  aim: "", // the control it is about to use, or is showing you
  edges: false,
  // The pill
  shown: true,
  draft: "",
  inline: false, // typing under a task or a call
  busy: false,
  paused: false,
  away: false, // this task works in the background
  call: 0, // when it started
  muted: false,
  hearing: false, // the microphone is really on
  heard: "",
  access: "",
  lasting: false,
  asked: "",
  reply: "",
  outcome: "" as Outcome,
  folded: false,
  added: "",
  hint: "",
  learned: 0,
  background: false, // the next one will
  attached: "",
  pinned: "",
  steps: false,
  trail: [] as string[],
  watching: false,
  tab: "General" as Tab,
  // Settings
  login: true, nook: true, claude: false, claudeModel: "Sonnet", fast: false, effort: 1, adaptive: true, notes: "",
  voice: 0, // 0 none, 1 to 23 reading aloud, 24 set up
  useVoice: true, room: "Everyday", onlyNamed: false, videoMode: false, voiceUnmute: true, largeSpeech: true,
  allowApps: true, approved: [] as string[], earlyOpen: true, yieldControl: true, pointing: true, reviewOnly: false,
  private: false, remember: true, learn: true,
  facts: [
    { id: 9, text: "Open Calendar and play music", kind: "Shortcut", name: "Morning", scope: "Everywhere" },
    { id: 10, text: "Maya is vegetarian", kind: "Note", scope: "Everywhere" },
  ] as Fact[],
  entries: [] as Entry[],
}
export type State = typeof start

let now = start
const all = new Set<() => void>()
export const get = () => now
export function set(change: Partial<State> | ((s: State) => Partial<State>)) {
  now = { ...now, ...(typeof change === "function" ? change(now) : change) }
  all.forEach((f) => f())
}
export function useFlick() {
  return useSyncExternalStore((f) => { all.add(f); return () => all.delete(f) }, get)
}
export const working = (s: State) => s.busy && !s.paused
export const underway = (s: State) => s.busy || s.call > 0 || !!s.access
/** “Opened Safari.” fits where you type, so it needs no box of its own. */
export const brief = (s: State) => !underway(s) && s.outcome !== "off" && s.outcome !== "ask" && !!s.reply && s.reply.length <= 34
export const front = (app: App) => set((s) => ({ open: [...s.open.filter((a) => a !== app), app] }))
export const shut = (app: App) => set((s) => ({ open: s.open.filter((a) => a !== app) }))
