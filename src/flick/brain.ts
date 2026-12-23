import { animate, motionValue } from "motion/react"
import { drawings, follow, pathOf } from "@/drawings"
import { still } from "@/platform"
import { days, front, get, id, receipts, set, shut, type App, type Outcome } from "./store"

/* How the practice Flick understands and does things. It knows a small number of requests by heart: nothing leaves the page. */

export const spot = { x: motionValue(0), y: motionValue(0), on: motionValue(0), press: motionValue(0) }
let desk: HTMLElement | null = null
export const setDesk = (el: HTMLElement | null) => { desk = el }
/** What the visitor's own pointer was last on. */
export const under = { what: "" }

const STOP = Symbol("stop")
let token = 0
const raw = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
/** Waits, and goes on waiting while paused. */
async function wait(ms: number) {
  const mine = token
  let left = still ? Math.min(ms, 40) : ms
  do {
    const part = Math.min(Math.max(left, 1), 50)
    await raw(part)
    if (mine !== token) throw STOP
    if (!get().paused) left -= part
  } while (left > 0 || get().paused)
}
const step = (text: string) => set((s) => ({ trail: [...s.trail, text].slice(-4) }))
const find = (at: string) => desk?.querySelector<HTMLElement>(`[data-at="${CSS.escape(at)}"]`)
const place = (el: HTMLElement) => {
  const [b, d] = [el.getBoundingClientRect(), desk!.getBoundingClientRect()]
  return { x: b.left - d.left + Math.min(b.width / 2, 90), y: b.top - d.top + b.height / 2 }
}
/** A new window needs a moment to be drawn where it will be. */
async function settle(at: string) {
  for (let i = 0; i < 20 && !find(at); i++) await wait(50)
  return find(at)
}
async function go(to: { x: number; y: number }) {
  if (spot.on.get() < 0.5) {
    const pill = desk?.querySelector("[data-pill]")
    if (pill) { const p = place(pill as HTMLElement); spot.x.jump(p.x); spot.y.jump(p.y) }
    animate(spot.on, 1, { duration: 0.2 })
  }
  const how = still ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.42, bounce: 0.14 }
  animate(spot.x, to.x, how)
  animate(spot.y, to.y, how)
  await wait(500)
}
async function press(at: string, act: () => void) {
  if (get().away) { await wait(260); act(); return }
  const el = await settle(at)
  if (el) {
    set({ aim: at })
    await go(place(el))
    animate(spot.press, 1, { duration: 0.08 })
    await wait(110)
  }
  act()
  animate(spot.press, 0, still ? { duration: 0 } : { type: "spring", visualDuration: 0.35, bounce: 0.5 })
  await wait(180)
  set({ aim: "" })
}
async function write(text: string, to: (so: string) => void) {
  for (let i = 1; i <= text.length; i++) { to(text.slice(0, i)); await wait(still ? 0 : 28) }
}
const leave = () => { animate(spot.on, 0, { duration: 0.35 }); set({ aim: "", edges: false }) }
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

const names: Record<App, string> = { notes: "Notes", messages: "Messages", calendar: "Calendar", safari: "Safari", freeform: "Freeform", music: "Music", settings: "Flick Settings" }
export const appName = (a: App) => names[a]
export const sites: Record<string, string> = { walks: "Walks", weather: "Weather", recipes: "Recipes" }

let answerer: ((ok: boolean) => void) | undefined
async function ask(text: string, lasting = false) {
  set({ access: text, lasting })
  const mine = token
  const ok = await new Promise<boolean>((r) => { answerer = r })
  if (mine !== token) throw STOP
  return ok
}
export function allow(ok: boolean) { set({ access: "" }); answerer?.(ok); answerer = undefined }

/** Before using an app: only looking, or an app it hasn't been let into yet. */
async function may(app: App) {
  const s = get()
  if (s.reviewOnly) throw "I can only look right now. You can change that in Settings, under Computer use."
  if (s.allowApps || s.approved.includes(names[app])) return
  if (!(await ask(`Allow computer use on ${names[app]}?`, true))) throw `Left ${names[app]} alone.`
  if (!get().private) set((v) => ({ approved: [...v.approved, names[app]] }))
}
async function use(app: App) {
  await may(app)
  if (get().open.at(-1) !== app) { step(`Open ${names[app]}`); await press(`dock-${app}`, () => front(app)); await wait(300) }
}
async function openList(name: string) {
  await use("notes")
  if (get().list !== name) { step(`Choose ${name}`); await press(`list-${name}`, () => set({ list: name, field: "" })); await wait(160) }
}
const listFor = (word = "") => (/trip|pack/i.test(word) ? "Trip" : /grocer|shop/i.test(word) ? "Groceries" : get().list === "Trip" && !word ? "Trip" : "Groceries")
const match = (word: string) => Object.entries(get().lists).flatMap(([list, items]) => items.map((i) => ({ list, ...i }))).find((i) => i.text.toLowerCase().includes(word.toLowerCase().replace(/^(the|my|some) /, "")))
const change = (list: string, to: (items: ReturnType<typeof get>["lists"][string]) => ReturnType<typeof get>["lists"][string]) => set((s) => ({ lists: { ...s.lists, [list]: to(s.lists[list]) } }))

const songs = 3
type Does = (m: RegExpMatchArray) => Promise<string | [string, Outcome]>
const know: [RegExp, Does][] = [
  [/^(?:save )?(?:a )?shortcut called (\w+) to (.+)/, async (m) => { learn(cap(m[2]), "Shortcut", cap(m[1])); return `Saved. Say “Run ${cap(m[1])}” to use it.` }],
  [/^remember (?:that )?(.+)/, async (m) => { await wait(400); if (get().private) return ["This is a private session, so nothing is saved.", "told"]; learn(cap(m[1])); return "I’ll remember that." }],
  [/what do you (?:remember|know)/, async () => { const f = get().facts.filter((x) => x.kind !== "Shortcut"); return [f.length ? f.map((x) => x.text + ".").join(" ") : "Nothing yet. Say “remember that…”", "told"] }],
  [/^run (\w+)/, async (m) => {
    const f = get().facts.find((x) => x.name?.toLowerCase() === m[1].toLowerCase())
    if (!f || get().private) return ["I don’t have a shortcut with that name.", "told"]
    for (const part of parts(f.text)) await act(part)
    return `Ran ${f.name}.`
  }],
  [/(?:pop ?up|note) (?:that says|saying) (.+)/, async (m) => { set({ popup: cap(m[1]) }); return "It’s on your screen." }],
  [/(?:dismiss|close|hide) (?:the )?pop ?up/, async () => { set({ popup: "" }); return "Closed it." }],
  [/show (?:me )?my cursor/, async () => { set({ ring: true }); return "There it is." }],
  [/hide (?:the )?(?:highlight|ring)/, async () => { set({ ring: false, aim: "" }); return "Hidden." }],
  [/what(?:'s| is| does) this/, async () => {
    if (!get().pointing) return ["I can’t tell what you’re pointing at. You can turn that on in Settings, under Computer use.", "told"]
    await wait(500)
    return [under.what || "Rest your pointer on a button first, then ask me again.", "told"]
  }],
  [/where (?:do|can|is|are)(.*)/, async (m) => {
    const [app, at, say]: [App, string, string] = /send|message|maya/.test(m[1]) ? ["messages", "send", "Here. Press the arrow to send."] : /share/.test(m[1]) ? ["safari", "share", "Here. This one shares the page."] : /event|calendar/.test(m[1]) ? ["calendar", "event-new", "Here. Press + for a new event."] : ["notes", "field", "Here. Write it in this row."]
    await use(app)
    await settle(at)
    set({ aim: at })
    setTimeout(() => get().aim === at && !get().busy && set({ aim: "" }), 5000)
    return say
  }],
  [/receipt/, async (m) => {
    if (/^open|^show/.test(m.input!)) { await openList("Receipts"); return "Opened Receipts." }
    if (/background/.test(m.input!)) set({ away: true, edges: false })
    if (get().receipts >= receipts.length) set({ receipts: 0 })
    if (get().away) { await may("notes"); if (!get().open.includes("notes")) set((s) => ({ open: ["notes", ...s.open] })) } else await openList("Receipts")
    for (let n = get().receipts; n < receipts.length; n++) {
      step(`Add ${receipts[n][1]}`)
      for (let k = 1; k <= 8; k++) { set({ part: k / 8 }); await wait(105) }
      set({ receipts: n + 1, part: 0 })
      await wait(160)
    }
    return `Added ${receipts.length} receipts. They come to $${receipts.reduce((a, r) => a + r[2], 0).toFixed(2)}.`
  }],
  [/^(?:put|add|book|schedule|move) (.+?) (?:on|to|for|in my calendar on)? ?(?:my calendar )?(?:on )?(mon|tues?|wed(?:nes)?|thur?s?|fri|sat(?:ur)?|sun)(?:day)?(?:,? (?:at )?(\d{1,2})(?::\d\d)?\s*(am|pm)?)?/, async (m) => {
    const day = days.findIndex((d) => m[2].startsWith(d.toLowerCase()))
    let hour = Number(m[3] ?? 12)
    if (m[4] === "pm" && hour < 12) hour += 12
    if (!m[4] && hour < 8) hour += 12
    const name = cap(m[1].replace(/^(a|my|the) /, ""))
    await use("calendar")
    await press(`day-${day}`, () => set((s) => {
      const old = s.events.find((e) => e.name.toLowerCase() === name.toLowerCase())
      return { events: old ? s.events.map((e) => (e === old ? { ...e, day, hour } : e)) : [...s.events, { id: id(), name, day, hour }] }
    }))
    return `${name} is on ${["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][day]} at ${hour > 12 ? hour - 12 : hour}.`
  }],
  [/^(?:text|message|tell|ask|reply to|send) (?:maya|her|them)(?: a message)?(?: that| saying| to say)?,? ?(.*)/, async (m) => {
    const words = (m[1] ? cap(m[1]) : "On my way").replace(/\bi('|’)?m\b/gi, "I’m").replace(/\bi\b/g, "I").replace(/[.!?]?$/, (e) => e || ".")
    await use("messages")
    step("Write the message")
    await press("message", () => {})
    await write(words, (message) => set({ message }))
    await wait(200)
    if (!(await ask("Send in Messages?"))) return "Left it for you to send."
    await press("send", sendMessage)
    return "Sent to Maya."
  }],
  [/^(?:add|write|put) (.+?)(?: (?:to|on|in) (?:my |the )?(.+?))?(?: list)?$/, async (m) => {
    const list = listFor(m[2])
    await openList(list)
    for (const what of m[1].split(/,? and |, /)) {
      step(`Add ${what}`)
      await press("field", () => {})
      await write(cap(what.replace(/^(some|a|an|the) /, "")), (field) => set({ field }))
      await wait(170)
      addItem()
      await wait(120)
    }
    return `Added ${m[1]}.`
  }],
  [/^(?:tick|check|cross|mark) (?:off )?(.+?)(?: off| as done| done)?$/, async (m) => {
    const it = match(m[1])
    if (!it) return ["I can’t see that on a list.", "told"]
    await openList(it.list)
    await press(`item-${it.id}`, () => change(it.list, (l) => l.map((i) => (i.id === it.id ? { ...i, done: true } : i))))
    return `Ticked off ${it.text.toLowerCase()}.`
  }],
  [/^(?:delete|remove|bin) (.+)/, async (m) => {
    const it = match(m[1].replace(/ from .*/, ""))
    if (!it) return ["I can’t see that on a list.", "told"]
    await openList(it.list)
    if (!(await ask(`Delete “${it.text}” in Notes?`))) return "Kept it."
    await press(`item-${it.id}`, () => change(it.list, (l) => l.filter((i) => i.id !== it.id)))
    return `Deleted ${it.text.toLowerCase()}.`
  }],
  [/(?:turn|volume|louder|quieter)/, async (m) => {
    const up = !/down|quiet|lower/.test(m.input!)
    await use("music")
    const to = Math.max(0, Math.min(100, get().volume + (up ? 25 : -25)))
    await press("volume", () => {})
    for (let v = get().volume; v !== to; v += up ? 1 : -1) { set({ volume: v }); await wait(12) }
    set({ volume: to })
    return up ? "Turned it up." : "Turned it down."
  }],
  [/^(?:play|resume|start) ?(?:some |the )?(?:music|song)?|^(?:pause|stop) (?:the )?(?:music|song)|^(?:next|skip)/, async (m) => {
    await use("music")
    if (/next|skip/.test(m[0])) { await press("next", () => set((s) => ({ track: (s.track + 1) % songs, playing: true }))); return "Next song." }
    const playing = !/pause|stop/.test(m[0])
    if (get().playing !== playing) await press("play", () => set({ playing }))
    return playing ? "Playing." : "Paused the music."
  }],
  [/draw|sketch|paint/, async (m) => {
    const on = m.input!
    const what = Object.keys(drawings).find((k) => on.includes(k)) ?? (/boat|ship/.test(on) ? "sailboat" : /face/.test(on) ? "smile" : /home/.test(on) ? "house" : "")
    if (!what) return ["On this practice board I know a sailboat, castle, house, star, heart and smile.", "told"]
    await use("freeform")
    const board = await settle("board")
    set({ ink: [] })
    if (!board) return "Drew it."
    step(`Draw a ${what}`)
    const at = () => { const [b, d] = [board.getBoundingClientRect(), desk!.getBoundingClientRect()], k = Math.min(b.width, b.height); return { x: b.left - d.left + (b.width - k) / 2, y: b.top - d.top + (b.height - k) / 2, k: k / 100 } }
    const done: string[] = []
    for (const s of follow(drawings[what])) {
      const o = at()
      if (!get().away) await go({ x: o.x + s[0][0] * o.k, y: o.y + s[0][1] * o.k })
      for (let i = 0, t = performance.now(); i < s.length - 1 && !still; ) {
        await wait(1)
        const n = performance.now()
        // By the clock, so it takes as long on a slow computer. A pause doesn't jump ahead.
        i = Math.min(s.length - 1, i + Math.max(1, Math.round((Math.min(n - t, 60) / 1000) * 85)))
        t = n
        const p = at()
        spot.x.jump(p.x + s[i][0] * p.k)
        spot.y.jump(p.y + s[i][1] * p.k)
        set({ ink: [...done, pathOf(s.slice(0, i + 1))] })
      }
      done.push(pathOf(s))
      set({ ink: [...done] })
    }
    return `Drew a ${what}.`
  }],
  [/weather|rain|sunny/, async (m) => {
    if (/^open|^show/.test(m.input!)) return visit("weather")
    await wait(1100)
    return ["Saturday looks dry and 19°, with a light wind. That’s from Weather.", "told"]
  }],
  [/walk/, async (m) => {
    if (/^open|^show/.test(m.input!)) return visit("walks")
    await wait(1300)
    return ["The River loop is quiet and flat. It starts at the station and takes about an hour. That’s from Walks. Shall I open it?", "ask"]
  }],
  [/^(?:yes|yeah|ok|open it|show me)/, async () => (get().site === "walks" && get().open.at(-1) === "safari" ? "It’s already open." : visit("walks"))],
  [/^scroll (up|down)?/, async (m) => { desk?.querySelector("[data-page]")?.scrollBy({ top: m[1] === "up" ? -220 : 220, behavior: "smooth" }); await wait(300); return "Scrolled." }],
  [/^(?:type|dictate|write down) (.+)/, async (m) => {
    const text = cap(m[1])
    if (get().open.at(-1) === "messages") { await press("message", () => {}); await write(text, (message) => set({ message })); return "Typed it. It’s yours to send." }
    if (get().list === "Receipts") await openList("Groceries"); else await use("notes")
    await press("field", () => {})
    await write(text, (field) => set({ field }))
    return "Typed it."
  }],
  [/^(?:close|quit) (.+)/, async (m) => { const a = appIn(m[1]); if (!a) return ["I can’t see that open.", "told"]; await press(`close-${a}`, () => shut(a)); return `Closed ${names[a]}.` }],
  [/^(?:open|go to|show|choose|switch to|bring up) (?:me |my |the )?(.+)/, async (m) => {
    const t = m[1]
    if (/grocer|shopping|trip/.test(t)) { const l = listFor(t); await openList(l); return `Opened ${l}.` }
    const site = Object.keys(sites).find((k) => t.includes(k.slice(0, -1)))
    if (site) return visit(site)
    const app = appIn(t)
    if (!app) return ["That isn’t on this practice computer. The real Flick opens anything you have.", "told"]
    if (app === "settings") { front("settings"); return "Opened Settings." }
    await use(app)
    return `Opened ${names[app]}.`
  }],
]
const appIn = (t: string) => (/setting/.test(t) ? "settings" : /browser|safari|internet/.test(t) ? "safari" : /note/.test(t) ? "notes" : /message/.test(t) ? "messages" : /calendar/.test(t) ? "calendar" : /freeform|board/.test(t) ? "freeform" : /music/.test(t) ? "music" : undefined) as App | undefined

async function visit(site: string) {
  await use("safari")
  if (get().site !== site) await press(get().site ? "address" : `site-${site}`, () => openSite(site))
  return `Opened ${sites[site]}.`
}
export const openSite = (site: string) => set((s) => (s.site === site ? {} : { site, back: [...s.back, s.site] }))
export function addItem() {
  const { field, list } = get()
  if (!field.trim()) return
  change(list, (l) => [...l.filter((i) => i.text.toLowerCase() !== field.trim().toLowerCase()), { id: id(), text: field.trim() }].slice(-6))
  set({ field: "" })
}
export const toggleItem = (list: string, it: number) => change(list, (l) => l.map((i) => (i.id === it ? { ...i, done: !i.done } : i)))
const answers = ["Perfect, see you soon.", "Lovely. I’ll put the kettle on.", "Great!"]
export function sendMessage() {
  const text = get().message.trim()
  if (!text) return
  set((s) => ({ chat: [...s.chat, { id: id(), me: true, text }].slice(-5), message: "" }))
  setTimeout(() => set({ writing: true }), 900)
  setTimeout(() => set((s) => ({ writing: false, chat: [...s.chat, { id: id(), me: false, text: answers[s.chat.filter((c) => c.me).length % 3] }].slice(-5) })), 2700)
}
export function learn(text: string, kind: "Note" | "Procedure" | "Shortcut" = "Note", name?: string) {
  const f = { id: id(), text, kind, name, scope: "Everywhere" }
  set((s) => ({ facts: [f, ...s.facts.filter((x) => !name || x.name !== name)], learned: f.id }))
}

const verbs = "open|add|tick|check|play|draw|put|text|tell|message|close|delete|remember|turn|show|type|run|go"
const parts = (text: string) => text.split(new RegExp(`,?\\s+(?:and )?then\\s+|,?\\s+and\\s+(?=(?:${verbs})\\b)`, "i"))
async function act(text: string): Promise<string | [string, Outcome]> {
  const t = text.trim().toLowerCase().replace(/’/g, "'").replace(/[.!?]+$/, "").replace(/^(?:(?:hey |ok )?flick,? |please |can you |could you |actually,? |no,? )+/, "")
  for (const [k, does] of know) { const m = t.match(k); if (m) return does(m) }
  return ["This is a small practice computer, so I can’t do that one here. The real Flick can use the apps you have.", "told"]
}

const queue: string[] = []
/** Everything you type or say comes through here. */
export async function run(text: string) {
  const said = text.trim()
  if (!said) return
  const word = said.toLowerCase().replace(/[.!]/g, "")
  if (get().busy) {
    if (/^(stop|cancel|never ?mind)/.test(word)) return stop()
    if (/^(pause|hold on|wait)/.test(word)) return pause()
    if (/^(resume|carry on|go on|continue)/.test(word)) return resume()
    // A change of mind takes over from what it was doing. Anything else waits its turn.
    if (!/^(actually|no\b)/.test(word)) { queue.push(said); set({ draft: "", inline: false, added: "Added · up next" }); setTimeout(() => set({ added: "" }), 2400); return }
    leave()
  }
  if (get().call && /^(mute|unmute)$/.test(word)) return set({ muted: word === "mute", draft: "", inline: false })
  if (get().call && /^(end call|hang up|goodbye|bye)/.test(word)) return endCall()
  if (/^(hide flick|go away)/.test(word)) return hide()
  const mine = ++token
  answerer = undefined
  const from = performance.now()
  set((s) => ({ busy: true, paused: false, access: "", asked: said, reply: "", outcome: "", folded: false, draft: "", inline: false, hint: "", added: "", learned: 0, attached: "", pinned: "", trail: [], shown: true, away: s.background || /in the background/i.test(said), background: false, aim: "", edges: !(s.background || /in the background/i.test(said)) }))
  let reply = "", outcome: Outcome = "done"
  try {
    await wait(280 + get().effort * 110)
    let opening = false
    for (const part of parts(said)) {
      // “Open Safari, then the weather”: the second part is to be opened as well.
      const r = await act(opening && !new RegExp(`^(${verbs})\\b`, "i").test(part) ? `open ${part}` : part)
      opening = /^(please )?open\b/i.test(part)
      ;[reply, outcome] = typeof r === "string" ? [reply && r.length + reply.length < 60 ? `${reply} ${r}` : r, "done"] : r
    }
  } catch (e) {
    if (e === STOP) { if (mine === token) leave(); return }
    if (typeof e !== "string") throw e
    ;[reply, outcome] = [e, "told"]
  }
  if (mine !== token) return
  finish(reply, outcome, from)
  const next = queue.shift()
  if (next) { await raw(700); if (mine === token) run(next) }
}
function finish(reply: string, outcome: Outcome, from: number) {
  leave()
  const kept = outcome === "off" ? "" : reply
  set((s) => ({ busy: false, paused: false, access: "", away: false, reply: kept, outcome, entries: s.private || !s.remember ? s.entries : [{ id: id(), title: s.asked, detail: reply, state: outcome === "stopped" ? "Stopped" : "Done", secs: Math.max(1, Math.round((performance.now() - from) / 1000)), at: new Date() }, ...s.entries].slice(0, 10) }))
}
export function stop() {
  token++
  queue.length = 0
  set({ field: "", part: 0, draft: "", inline: false, added: "" })
  finish("Stopped.", "stopped", performance.now())
}
export const pause = () => set({ paused: true, edges: false, draft: "", inline: false })
export const resume = () => set((s) => ({ paused: false, edges: !s.away, inline: false }))
/** You touched the computer in the middle of a job. */
export const takeOver = () => { const s = get(); if (s.busy && !s.away && !s.paused && !s.access && s.yieldControl) { pause(); leave() } }

// Showing, typing and closing, as in the app
export const show = () => set((s) => ({ shown: true, inline: s.busy || s.call > 0 }))
export const hide = () => set({ shown: false, inline: false, background: false })
export function close() {
  const s = get()
  if ((s.busy || s.call) && s.inline && !s.access) set({ inline: false, background: false })
  else hide()
}
export const newChat = () => { if (!get().busy) set({ reply: "", outcome: "", asked: "", draft: "", hint: "", learned: 0, trail: [], attached: "", pinned: "" }) }

// Talking
type Hears = { lang: string; continuous: boolean; interimResults: boolean; start(): void; abort(): void; onstart: () => void; onresult: (e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void; onend: () => void; onerror: (e: { error: string }) => void }
const w = window as unknown as Record<string, new () => Hears>
const Listener = w.SpeechRecognition ?? w.webkitSpeechRecognition
let ears: Hears | undefined
let pausing = 0
/** Says why it can't listen, and leaves you with the box to type in. */
const cannot = (why: string) => { endCall(); set({ shown: true, hint: why }) }
const reasons: Record<string, string> = { "not-allowed": "Your browser blocked the microphone. You can type.", "audio-capture": "No microphone found. You can type instead." }
export function startCall() {
  if (!Listener) return set({ hint: "This browser can’t listen. You can type instead." })
  set({ call: Date.now(), hearing: false, muted: false, heard: "", reply: "", outcome: "", asked: "", inline: false, shown: true, hint: "" })
  const r = new Listener()
  ears = r
  r.lang = navigator.language
  r.continuous = r.interimResults = true
  let began = 0, empty = 0
  const listen = () => { if (ears !== r) return; began = performance.now(); try { r.start() } catch { /* already going */ } }
  const said = (text: string) => { set({ heard: text }); if (!get().onlyNamed || /^flick\b/i.test(text)) run(text) }
  r.onstart = () => { if (ears === r) set({ hearing: true }) }
  r.onresult = (e) => {
    if (ears !== r) return
    clearTimeout(pausing)
    empty = 0
    const last = e.results[e.results.length - 1], text = last[0].transcript.trim()
    if (!text) return
    if (get().muted) { if (last.isFinal && get().voiceUnmute && /unmute/i.test(text)) set({ muted: false }); return }
    if (last.isFinal) return said(text)
    set({ heard: text })
    // Safari on an iPhone may never say that a sentence is finished. A pause means the same.
    pausing = window.setTimeout(() => { if (ears === r && !get().muted) { r.abort(); said(text) } }, 1500)
  }
  r.onerror = (e) => { if (ears === r && e.error !== "no-speech" && e.error !== "aborted") cannot(reasons[e.error] ?? "This browser can’t listen. You can type instead.") }
  r.onend = () => {
    if (ears !== r) return
    // It stops by itself now and then. If it stops straight away every time, it isn't working.
    empty = performance.now() - began < 400 ? empty + 1 : 0
    if (empty > 3) return cannot("This browser can’t listen. You can type instead.")
    setTimeout(listen, 200)
  }
  listen()
}
export function endCall() { const r = ears; ears = undefined; clearTimeout(pausing); r?.abort(); set({ call: 0, hearing: false, muted: false, heard: "", inline: false }) }
/** One of the lines under the computer. In a call it is said, otherwise typed. */
export async function say(line: string) {
  if (get().call) { set({ heard: line, muted: false }); await raw(500); return run(line) }
  set({ shown: true, draft: "" })
  if (!still && !get().busy) for (let i = 1; i <= line.length; i += 2) { set({ draft: line.slice(0, i) }); await raw(16) }
  run(line)
}
