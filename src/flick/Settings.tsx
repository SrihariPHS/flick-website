import { useEffect, useRef, useState, type ReactNode } from "react"
import { AnimatePresence, motion } from "motion/react"
import { AudioLines, Bookmark, Brain, CircleCheck, Clock, EyeOff, Hand, Info, MousePointerClick, Search, Settings as Gear, Trash2, X } from "lucide-react"
import { Switch } from "@/components/motion/switch"
import { goTo } from "@/page"
import { onWindows, still } from "@/platform"
import { Filling, glide, Segments, Slider } from "@/ui/Controls"
import { id, set, shut, useFlick, type Fact, type State, type Tab } from "./store"
import { keys } from "./LivePill"

/* Flick's own Settings window (Settings.swift and Calls.swift), working on the page's shared Flick. */

const tabs: [Tab, typeof Gear][] = [["General", Gear], ["Intelligence", Brain], ["Voice", AudioLines], ["Computer use", MousePointerClick], ["Memory", Bookmark], ["Activity", Clock], ["Privacy", Hand], ["About", Info]]
const mac = onWindows ? "PC" : "Mac"

const Row = ({ title, about, children, beta }: { title: string; about?: string; children?: ReactNode; beta?: boolean }) => (
  <div className={`flex min-h-7 flex-wrap justify-between gap-x-4 gap-y-2 ${about ? "items-start" : "items-center"}`}>
    <div className="min-w-0 flex-1 basis-[180px]"><div className="flex items-center gap-2 text-[14px] font-medium leading-snug">{title}{beta && <span className="rounded-full bg-blue/15 px-1.5 py-0.5 text-[10px] font-semibold">Beta</span>}</div>{about && <p className="mt-0.5 text-[12px] leading-[1.4] text-ink/70">{about}</p>}</div>
    <div className="shrink-0">{children}</div>
  </div>
)
type Flag = { [K in keyof State]: State[K] extends boolean ? K : never }[keyof State]
const Line = () => <i className="block h-px shrink-0 bg-signal/17" />
const Btn = ({ children, onClick, off }: { children: ReactNode; onClick?: () => void; off?: boolean }) => <button type="button" disabled={off} onClick={onClick} className="soft min-h-7 rounded-full px-3.5 text-[13px] font-medium disabled:opacity-40 max-md:min-h-9">{children}</button>
const box = "w-full rounded-[14px] bg-signal/[0.14] px-3.5 text-[16px] md:text-[13px] placeholder:text-ink/55"
const Nothing = ({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) => <div className="grid h-full min-h-[180px] place-content-center justify-items-center gap-1.5 text-center"><span className="text-ink/45">{icon}</span><b className="text-[15px] font-semibold">{title}</b><p className="max-w-[24em] text-[12.5px] text-ink/70">{children}</p></div>

function Toggle({ title, about, of, beta, off }: { title: string; about?: string; of: Flag; beta?: boolean; off?: boolean }) {
  const s = useFlick()
  return <Row title={title} about={about} beta={beta}><Switch checked={s[of] as boolean} disabled={off} onCheckedChange={(v) => set({ [of]: v })} ariaLabel={title} className="switch" /></Row>
}

function General() {
  return <>
    <Toggle title="Open at login" of="login" />
    <Toggle title="Show Flick in Nook’s notch" about="Used when Nook is open and you have allowed it." of="nook" />
    <Row title="Position" about="Drag the pill anywhere. It remembers its place on each display."><Btn onClick={() => dispatchEvent(new Event("flick-home"))}>Reset</Btn></Row>
    <Line />
    <b className="text-[14px] font-semibold">Keyboard</b>
    <div className="flex flex-col gap-2 text-[13px]">{[["Ask Flick, or put it away", keys.ask], ["Start or end a call", keys.call], ...(keys.stop ? [["Stop everything", keys.stop]] : []), ["Send, or a new line", "↩ or ⇧ ↩"], ["Close", "esc"]].map(([a, b]) => <div key={a} className="flex items-center justify-between gap-3"><span className="text-ink/70">{a}</span><kbd className="rounded-[6px] bg-signal/[0.14] px-2 py-0.5 font-sans text-[12px] font-semibold">{b}</kbd></div>)}</div>
    <Line />
    <Row title="Welcome guide"><Btn onClick={() => { shut("settings"); goTo("learn") }}>Open</Btn></Row>
  </>
}

const efforts = ["Low", "Medium", "High", "Extra high", "Max"]
function Intelligence() {
  const s = useFlick()
  const locked = s.busy || s.call > 0
  return <>
    <Row title="Provider"><Segments label="Provider" off={locked} value={s.claude ? "Claude" : "Codex"} of={["Codex", "Claude"]} onChange={(v) => set({ claude: v === "Claude" })} /></Row>
    {s.claude
      ? <Row title="Model" about={`${{ Sonnet: "Quick to start and strong at using the screen.", Opus: "Best for hard, long tasks. Slower.", Haiku: "Lightest. For simple steps." }[s.claudeModel]} Uses your Claude plan.`}><Segments label="Model" off={locked} value={s.claudeModel} of={["Sonnet", "Opus", "Haiku"]} onChange={(claudeModel) => set({ claudeModel })} /></Row>
      : <Row title="Speed" about={s.fast ? "Fast uses more of your allowance." : "Uses your Codex plan and its default model."}><Segments label="Speed" off={locked} value={s.fast ? "Fast" : "Normal"} of={["Normal", "Fast"]} onChange={(v) => set({ fast: v === "Fast" })} /></Row>}
    <Row title="Thinking"><div className={`flex items-center gap-2.5 ${locked ? "pointer-events-none opacity-45" : ""}`}><span className="w-[150px]"><Slider label="Thinking" value={s.effort} max={4} text={efforts[s.effort]} onChange={(effort) => set({ effort })} /></span><span className="w-[68px] text-right text-[13px]">{efforts[s.effort]}</span></div></Row>
    {locked && <p className="text-[12px] text-ink/70">Finish the current task or call to change the model.</p>}
    <Toggle title="Think harder on retries" of="adaptive" />
    <Line />
    <div><b className="text-[14px] font-medium">Standing instructions</b>
      <textarea rows={3} value={s.notes} disabled={s.private} onChange={(e) => set({ notes: e.target.value })} aria-label="Standing instructions" placeholder="For example, keep answers short" className={`${box} mt-2 resize-none py-2`} />
      <p className="mt-1.5 text-[12px] text-ink/70">Included with every request.</p></div>
  </>
}

const rooms: Record<string, string> = { "Quiet room": "Hears soft speech from further away.", Everyday: "Skips fans, typing and traffic.", Noisy: "Follows your voice and skips quieter ones behind it." }
function Voice() {
  const s = useFlick()
  const reading = s.voice > 0 && s.voice < 24
  // The real one counts clear speech. Here it fills by itself.
  useEffect(() => { if (!reading) return; const t = setTimeout(() => set((v) => (v.voice > 0 && v.voice < 24 ? { voice: v.voice + 1 } : {})), 170); return () => clearTimeout(t) }, [reading, s.voice])
  return <>
    <Row title="Personal voice focus" about={reading ? "Read aloud at your usual volume." : s.voice ? "Filters voices that sound different from yours." : "Turn the TV down, then read a short passage aloud."}>{s.voice === 24 && <Switch checked={s.useVoice} onCheckedChange={(useVoice) => set({ useVoice })} ariaLabel="Use voice profile" className="switch" />}</Row>
    {reading && <p className="text-[15px] font-medium leading-snug">“The blue umbrella is beside the green window. There are seven purple flowers on the kitchen table.”</p>}
    {reading ? <div className="flex items-center gap-3"><i className="h-1.5 flex-1 overflow-hidden rounded-full bg-signal/17"><i className="block h-full rounded-full bg-blue transition-[width] duration-200" style={{ width: `${(s.voice / 24) * 100}%` }} /></i><Btn onClick={() => set({ voice: 0 })}>Cancel</Btn></div>
      : <div className="flex gap-2"><Btn onClick={() => set({ voice: 1 })}>{s.voice ? "Record again" : "Set up my voice"}</Btn>{s.voice === 24 && <Btn onClick={() => set({ voice: 0 })}>Delete profile</Btn>}</div>}
    <Line />
    <div className="flex flex-col gap-2"><b className="text-[14px] font-medium">Background noise</b><Segments label="Background noise" value={s.room} of={["Quiet room", "Everyday", "Noisy"]} onChange={(room) => set({ room })} /><p className="text-[12px] text-ink/70">{rooms[s.room]}</p></div>
    <Line />
    <Toggle title="Only answer to “Flick”" about="Start with its name, like “Flick, scroll down”." of="onlyNamed" />
    <Toggle title={`Ignore videos on this ${mac}`} about="Follows your voice over a video, and turns the video down while you talk." of="videoMode" beta />
    <Toggle title="Say “unmute” to unmute" about="While muted, Flick listens for that word only." of="voiceUnmute" />
    {!onWindows && <><Line /><div className="flex flex-col gap-2"><b className="text-[14px] font-medium">Speech recognition</b><Segments label="Speech recognition" value={s.largeSpeech ? "Most accurate" : "Fastest"} of={["Most accurate", "Fastest"]} onChange={(v) => set({ largeSpeech: v === "Most accurate" })} /></div></>}
  </>
}

function Control() {
  const s = useFlick()
  return <>
    <Row title={`Control of your ${mac}`} about="Flick can read and use windows."><span className="flex items-center gap-1.5 text-[13px] font-medium text-[#1c7a3c]"><CircleCheck size={15} fill="currentColor" stroke="#fff" />Allowed</span></Row>
    <Toggle title="Use all apps without asking" about="Deleting, paying and sending still ask." of="allowApps" />
    <Row title="Saved approvals" about={s.approved.length ? s.approved.join(", ") : "What you chose Always allow for."}><Btn off={!s.approved.length} onClick={() => set({ approved: [] })}>Forget all</Btn></Row>
    <Line />
    <Toggle title="Prepare apps while you finish speaking" of="earlyOpen" />
    <Toggle title="Pause when you take over" about="Moving to the mouse or keyboard mid-task pauses it." of="yieldControl" />
    <Toggle title="Use the pointer for “this” and “here”" of="pointing" />
    <Toggle title="Ask the model to only look" of="reviewOnly" off={s.busy} />
  </>
}

function Memory() {
  const s = useFlick()
  const [kind, setKind] = useState<Fact["kind"]>("Note")
  const [text, setText] = useState("")
  const [name, setName] = useState("")
  const [find, setFind] = useState("")
  const [editing, setEditing] = useState(0)
  const [gone, setGone] = useState<Fact>()
  const field = useRef<HTMLInputElement>(null)
  const cut = kind === "Shortcut"
  const ok = !!text.trim() && (!cut || !!name.trim())
  const save = () => {
    if (!ok) return
    const f = { kind, text: text.trim(), name: cut ? name.trim() : undefined, scope: "Everywhere" }
    set((v) => ({ facts: editing ? v.facts.map((x) => (x.id === editing ? { ...x, ...f } : x)) : [{ id: id(), ...f }, ...v.facts] }))
    setText(""); setName(""); setEditing(0)
  }
  const list = s.facts.filter((f) => `${f.text} ${f.name ?? ""} ${f.kind}`.toLowerCase().includes(find.toLowerCase()))
  return <>
    <form className="flex flex-col gap-2" onSubmit={(e) => { e.preventDefault(); save() }}>
      <Segments label="Type" value={kind} of={["Note", "Procedure", "Shortcut"]} onChange={setKind} />
      <div className="flex gap-2">
        {cut && <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Name" placeholder="Name" className={`${box} h-8 max-w-[92px] max-md:h-10`} />}
        <input ref={field} value={text} onChange={(e) => setText(e.target.value)} aria-label="What to remember" placeholder={cut ? "Open Calendar and play music" : "What should Flick remember?"} className={`${box} h-8 min-w-0 max-md:h-10`} />
        <button disabled={!ok} className="tint min-h-8 shrink-0 rounded-full px-4 text-[13px] font-semibold disabled:opacity-40">{editing ? "Update" : "Save"}</button>
      </div>
    </form>
    <div className="flex items-center gap-2.5">
      <label className="relative w-[170px]"><Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ink/55" /><input value={find} onChange={(e) => setFind(e.target.value)} aria-label="Search memories" placeholder="Search" className={`${box} h-7 !pl-7 max-md:h-9`} /></label>
      <span className="ml-auto text-[12px] text-ink/70">{gone ? <button type="button" className="min-h-7 font-semibold text-line" onClick={() => { set((v) => ({ facts: [gone, ...v.facts] })); setGone(undefined) }}>Undo removal</button> : `${s.facts.length} saved`}</span>
    </div>
    {!list.length ? <Nothing icon={<Bookmark size={26} />} title={find ? "No matches" : "No saved memories"}>{find ? "Try another word." : "Say “remember that…”, or add one above."}</Nothing> : (
      <div className="-mt-1">
        <AnimatePresence initial={false}>
          {list.map((f) => (
            <motion.div key={f.id} layout={still ? false : "position"} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={glide} className="overflow-hidden">
              <div className="flex items-start gap-2 border-b border-signal/15 py-2.5">
                <div className="min-w-0 flex-1"><p className="text-[13px] font-medium leading-snug [overflow-wrap:anywhere]">{f.text}</p><p className="mt-0.5 text-[11.5px] text-ink/70">{f.name ? `Say “Run ${f.name}” · ` : ""}{f.scope} · {f.kind}</p></div>
                <Btn onClick={() => { setKind(f.kind); setText(f.text); setName(f.name ?? ""); setEditing(f.id); field.current?.focus({ preventScroll: true }) }}>Edit</Btn>
                <button type="button" aria-label={`Forget “${f.text}”`} className="soft grid size-7 place-items-center rounded-full max-md:size-9" onClick={() => { set((v) => ({ facts: v.facts.filter((x) => x.id !== f.id) })); setGone(f); if (editing === f.id) { setEditing(0); setText("") } }}><Trash2 size={14} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    )}
  </>
}

function Activity() {
  const s = useFlick()
  if (!s.entries.length) return <Nothing icon={<Clock size={26} />} title="Nothing yet">Finished requests appear here. Ask Flick for something and come back.</Nothing>
  return <>
    <div className="-mt-2">{s.entries.map((e) => <div key={e.id} className="border-b border-signal/15 py-2.5"><p className="text-[13px] font-semibold">{e.title}</p><p className="text-[13px]">{e.detail}</p><p className="mt-0.5 text-[11.5px] text-ink/70">{e.state} · {e.secs}s · {e.at.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p></div>)}</div>
    <div className="flex items-center justify-between text-[12px] text-ink/70">{s.entries.length} recent<Btn onClick={() => set({ entries: [] })}>Clear activity</Btn></div>
  </>
}

function Privacy() {
  const s = useFlick()
  return <>
    <Toggle title="Private session" about="Skips local history, memory and activity. Requests still go to the model provider." of="private" off={s.busy || s.call > 0} />
    <Row title={`Remember recent chat on this ${mac}`} about="Turning this off deletes the saved chat and activity."><Switch checked={s.remember} disabled={s.private} ariaLabel="Remember recent chat" className="switch" onCheckedChange={(remember) => set(remember ? { remember } : { remember, entries: [], reply: "", outcome: "" })} /></Row>
    <Toggle title="Learn from corrections" about="Saves lasting preferences to Memory, where you can edit or remove them." of="learn" />
    <Line />
    <p className="text-[12px] leading-[1.5] text-ink/70">{onWindows ? "Speech is recognised by Microsoft online, or on this PC if you choose that." : "Speech is recognised on this Mac."} Your words, attachments and what is in the window Flick is using go to the model you chose. Password fields are never read.</p>
  </>
}

function About() {
  return <>
    <div className="flex items-center gap-3.5"><img src="/flick.svg" alt="" className="size-16" /><div><b className="text-[19px] font-semibold">Flick</b><p className="text-[12px] text-ink/70">The practice one, on this page</p></div></div>
    <Row title="Microphone and speech" about="Check your input and the speech model."><Btn onClick={() => set({ tab: "Voice" })}>Open Voice</Btn></Row>
    <Row title="Source and updates"><Btn onClick={() => open("https://github.com/SrihariPHS/Flick", "_blank", "noopener")}>Open GitHub</Btn></Row>
  </>
}
const Hidden = () => <Nothing icon={<EyeOff size={26} />} title="Private session">Saved memories and activity are hidden.</Nothing>
export function Page({ tab }: { tab: Tab }) {
  const s = useFlick()
  const hide = s.private && (tab === "Memory" || tab === "Activity")
  const P = hide ? Hidden : { General, Intelligence, Voice, "Computer use": Control, Memory, Activity, Privacy, About }[tab]
  return <P />
}

/** The whole window. `auto` is how far through its time the open page is, when the pages are playing by themselves. */
export function SettingsWindow({ tab, onTab, onClose, auto, drag }: { tab: Tab; onTab: (t: Tab) => void; onClose?: () => void; auto?: number; drag?: (e: React.PointerEvent) => void }) {
  const glider = onClose ? "desk-tab" : "tab"
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => { const b = strip.current?.querySelector<HTMLElement>('[aria-selected="true"]'), p = strip.current; if (b && p && p.scrollWidth > p.clientWidth) p.scrollTo({ left: b.offsetLeft - p.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" }) }, [tab])
  return (
    <div className="settings @container flex size-full overflow-hidden rounded-[30px]" style={{ fontFamily: "var(--font-app)" }}>
      <div className="flex size-full min-h-0 @max-[560px]:flex-col">
        <div className="flex w-[172px] shrink-0 flex-col bg-signal/[0.06] p-3 pt-4 @max-[560px]:w-full @max-[560px]:p-2" onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("button")) drag?.(e) }}>
          <div className="mb-3.5 flex items-center gap-2 pl-2.5 text-[15px] font-semibold @max-[560px]:hidden"><img src="/flick.svg" alt="" className="-m-1 size-7" />Settings</div>
          <div ref={strip} role="tablist" aria-label="Settings" className="relative flex flex-col gap-0.5 @max-[560px]:flex-row @max-[560px]:overflow-x-auto @max-[560px]:[scrollbar-width:none]">
            {tabs.map(([t, I], i) => {
              const on = t === tab
              return (
                <button key={t} type="button" role="tab" aria-selected={on} data-guide={auto !== undefined && on ? "0.94 0.7" : undefined} tabIndex={on ? 0 : -1} onClick={() => onTab(t)}
                  onKeyDown={(e) => { const by = /Down|Right/.test(e.key) ? 1 : /Up|Left/.test(e.key) ? -1 : 0; if (!by || !e.key.startsWith("Arrow")) return; e.preventDefault(); const n = (i + by + tabs.length) % tabs.length; onTab(tabs[n][0]); (e.currentTarget.parentElement!.children[n] as HTMLElement).focus({ preventScroll: true }) }}
                  className={`relative flex h-8 shrink-0 items-center gap-2.5 rounded-full px-2.5 text-[13px] font-medium transition-colors duration-200 @max-[560px]:h-9 ${on ? "" : "hover:bg-signal/[0.12]"}`}>
                  {on && <motion.i layoutId={glider} transition={glide} className="absolute inset-0 rounded-full bg-signal/[0.19]" />}
                  <I size={15} strokeWidth={2.1} className={`relative w-[18px] transition-colors duration-200 ${on ? "text-line" : "text-ink/60"}`} /><span className="relative whitespace-nowrap">{t}</span>
                  {auto !== undefined && on && <Filling t={auto} on className="relative ml-auto !w-6" />}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col pb-3 pl-[22px] pr-3 pt-3.5 @max-[560px]:pl-4 @max-[560px]:pt-1">
          <div className="flex h-9 shrink-0 items-center justify-between" onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("button")) drag?.(e) }}><h3 className="text-[19px] font-semibold tracking-[-0.02em]">{tab}</h3>{onClose && <button type="button" className="key" aria-label="Close settings" data-at="close-settings" onClick={onClose}><X size={16} strokeWidth={2.6} /></button>}</div>
          <div className="relative min-h-0 flex-1">
            <AnimatePresence initial={false}>
              <motion.div key={tab} role="tabpanel" aria-label={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} className="absolute inset-0 flex flex-col gap-4 overflow-y-auto overscroll-contain pb-2 pr-3 pt-3 [scrollbar-width:thin] *:shrink-0" data-lenis-prevent={onClose ? "" : undefined}><Page tab={tab} /></motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
