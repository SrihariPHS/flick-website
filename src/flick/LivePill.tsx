import { useCallback, useEffect, useRef, useState, type RefObject } from "react"
import { AnimatePresence, animate, motion, useDragControls, useMotionValue } from "motion/react"
import { AppWindow, ArrowUp, ArrowUpToLine, Camera, Clipboard, Clock, Copy, Eye, FileText, Layers, List, Mic, MicOff, Paperclip, Phone, PhoneOff, Pin, Plus, Settings, SquarePen, TextCursor, X } from "lucide-react"
import { Ask, Asking, Bars, Beats, Done, Fold, Head, Held, PauseKey, StopKey, Told } from "@/ui/Pill"
import { Filling } from "@/ui/Controls"
import { Morph, shape } from "@/ui/Morph"
import { onWindows, still } from "@/platform"
import { allow, appName, close, endCall, hide, newChat, pause, resume, run, startCall, stop } from "./brain"
import { brief, front, set, underway, useFlick } from "./store"
import { Menu, type Entry, type Where } from "./Menu"

export const keys = onWindows ? { ask: "Ctrl Alt →", call: "Ctrl Alt .", stop: "", settings: "" } : { ask: "⌘ →", call: "⌘ .", stop: "⌃ ⌥ →", settings: "⌘," }
const Part = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <motion.div className={className} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.2 }}>{children}</motion.div>
)
const Timer = ({ from }: { from: number }) => {
  const [, again] = useState(0)
  useEffect(() => { const t = setInterval(() => again((n) => n + 1), 500); return () => clearInterval(t) }, [])
  const s = Math.floor((Date.now() - from) / 1000)
  return <span className="mr-1.5 text-[12px] font-medium tabular-nums text-ink/70">{Math.floor(s / 60)}:{String(s % 60).padStart(2, "0")}</span>
}
const Chip = ({ icon, text, remove, onRemove }: { icon: React.ReactNode; text: string; remove: string; onRemove: () => void }) => (
  <span className="flex h-[30px] items-center gap-1.5 rounded-[9px] bg-signal/[0.14] pl-2.5 pr-1 text-[12px] font-medium">{icon}<span className="max-w-[150px] truncate">{text}</span><button type="button" aria-label={remove} onClick={onRemove} className="grid size-6 place-items-center text-ink/65"><X size={11} strokeWidth={3} /></button></span>
)

/** The pill itself, working: type, talk, pause, stop, fold, attach, right-click, drag. */
export type Idea = { text: string; t: number; playing: boolean; go: () => void }
export function LivePill({ within, onUse, idea }: { within: RefObject<HTMLElement | null>; onUse?: () => void; idea?: Idea }) {
  const s = useFlick()
  const [menu, setMenu] = useState<{ which: "add" | "more"; at: Where } | null>(null)
  const input = useRef<HTMLTextAreaElement>(null)
  const file = useRef<HTMLInputElement>(null)
  const drag = useDragControls()
  const moved = useRef(false)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const home = () => { animate(x, 0, shape); animate(y, 0, shape) }
  const [over, setOver] = useState(false)

  const under = underway(s)
  const short = brief(s)
  const header = under || (!!s.reply && !short)
  const typing = !s.access && (!under || s.inline)
  const [writing, setWriting] = useState(false)
  // Between jobs it offers something to ask for. The confirmation has its moment first.
  const offer = idea && !s.draft && !writing && !under && !s.background && !s.attached && !s.pinned && (!s.reply || (short && idea.t > 0.45)) ? idea : undefined
  const confirming = short && !s.draft && !writing && !offer
  const reply = !!s.reply && !short && !under
  const title = s.access ? "Needs approval" : s.paused ? "Paused" : s.busy ? (s.muted ? "Working · muted" : "Working…") : s.call ? (s.muted ? "Muted" : "Listening") : s.outcome === "ask" ? "Your turn" : s.outcome === "stopped" ? "Stopped" : s.outcome === "told" ? "Last reply" : "Done"
  const note = s.added || (s.access || s.paused ? "" : s.call ? (s.busy || s.muted ? "" : s.heard) : s.busy ? (s.away ? "In the background" : "") : s.asked)

  const write = () => setTimeout(() => input.current?.focus({ preventScroll: true }), 40)
  const beginInline = () => { if (s.access) return; if (under) set({ inline: true }); write() }
  const send = () => { onUse?.(); const t = s.draft.trim(); if (t) run(t); else if (s.attached || s.pinned) set({ attached: "", pinned: "", reply: "I can only read files in the real app.", outcome: "told" }) }
  const open = (which: "add" | "more") => (e: React.MouseEvent) => { e.preventDefault(); onUse?.(); const b = e.currentTarget.getBoundingClientRect(); setMenu({ which, at: which === "add" || !e.clientX ? { x: b.left, y: b.bottom } : { x: e.clientX, y: e.clientY } }) }
  const shutMenu = useCallback(() => setMenu(null), [])
  const selected = () => { const t = getSelection()?.toString().trim() || (within.current?.querySelector<HTMLTextAreaElement>("textarea:focus")?.value ?? ""); return t.slice(0, 60) }
  const ink = { size: 14, strokeWidth: 2.2 }
  const app = s.open.at(-1)
  const adding: Entry[] = [
    { name: "Attach file…", icon: <Paperclip {...ink} />, act: () => file.current?.click() },
    { name: "Capture screen…", icon: <Camera {...ink} />, act: () => { set({ attached: "Practice screen.png" }); write() } },
    { name: "Use selected text", icon: <TextCursor {...ink} />, act: () => { const t = selected(); set(t ? { attached: t } : { hint: "Select some text first." }); write() } },
    { name: "Paste from clipboard", icon: <Clipboard {...ink} />, act: () => { navigator.clipboard?.readText().then((t) => set({ draft: (s.draft + " " + t).trim().slice(0, 300) }), () => set({ hint: "Your browser didn’t allow that." })); write() } },
    { name: app ? `Include ${appName(app)}` : "Include current app", icon: <AppWindow {...ink} />, off: !app, act: () => { set({ draft: `${s.draft}${s.draft ? " " : ""}[App: ${appName(app!)}]` }); write() } },
    ...(s.busy ? [] : ["-" as const, { name: "Run in the background", icon: <Layers {...ink} />, on: s.background, act: () => { set({ background: !s.background }); write() } }]),
  ]
  const more: Entry[] = [
    ...(s.reply ? [{ name: "Copy reply", icon: <Copy {...ink} />, act: () => { navigator.clipboard?.writeText(s.reply).catch(() => {}) } }] : []),
    ...(s.busy ? [{ name: "Show steps", icon: <List {...ink} />, on: s.steps, act: () => set({ steps: !s.steps }) }] : []),
    { name: "New chat", icon: <SquarePen {...ink} />, keys: onWindows ? "" : "⌘N", off: s.busy, act: newChat },
    ...(s.entries.length && !s.private ? [{ name: "Recent", icon: <Clock {...ink} />, more: [...s.entries.slice(0, 5).map((e) => ({ name: e.title, off: under, act: () => set({ asked: e.title, reply: e.detail, outcome: "told" as const, folded: false }) })), { name: "All activity…", act: () => { set({ tab: "Activity" }); front("settings") } }] }] : []),
    "-",
    { name: s.pinned ? "Unpin selection" : "Pin selected text", icon: <Pin {...ink} />, act: () => { const t = selected(); set(s.pinned ? { pinned: "" } : t ? { pinned: t } : { hint: "Select some text first." }) } },
    s.watching ? { name: "Stop watching Trip plan.txt", icon: <Eye {...ink} />, act: () => set({ watching: false }) }
      : { name: "Tell me when a file changes…", icon: <Eye {...ink} />, act: () => { set({ watching: true, hint: "Watching Trip plan.txt" }); setTimeout(() => set((v) => (v.watching ? { watching: false, hint: "Trip plan.txt has changed" } : {})), 7000) } },
    { name: "Call options", icon: <Phone {...ink} />, more: [
      ...["Quiet room", "Everyday", "Noisy"].map((room) => ({ name: room, on: s.room === room, act: () => set({ room }) })),
      { name: "Only answer to “Flick”", on: s.onlyNamed, act: () => set({ onlyNamed: !s.onlyNamed }) },
      { name: `Ignore videos on this ${onWindows ? "PC" : "Mac"}`, on: s.videoMode, act: () => set({ videoMode: !s.videoMode }) },
      { name: "Say “unmute” to unmute", on: s.voiceUnmute, act: () => set({ voiceUnmute: !s.voiceUnmute }) },
    ] },
    "-",
    { name: "Reset position", icon: <ArrowUpToLine {...ink} />, act: home },
    { name: "Settings…", icon: <Settings {...ink} />, keys: keys.settings, act: () => front("settings") },
    { name: s.call ? "Hide · call continues" : s.busy ? "Hide · task continues" : "Hide Flick", icon: <X {...ink} />, act: hide },
  ]
  // Settings can put it back too.
  useEffect(() => { const back = () => home(); addEventListener("flick-home", back); return () => removeEventListener("flick-home", back) })

  const grab = (e: React.PointerEvent) => { moved.current = false; drag.start(e) }
  const mark = s.access ? <Asking /> : s.paused ? <Held /> : s.busy ? <Beats /> : s.call ? <Bars on={!s.muted} /> : s.outcome === "ask" || s.outcome === "told" ? <Told ask={s.outcome === "ask"} /> : <Done stopped={s.outcome === "stopped"} />
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[60] flex justify-center px-2">
      <AnimatePresence>
        {s.shown && (
          <motion.div data-pill drag dragListener={false} dragControls={drag} dragConstraints={within} dragElastic={0} dragMomentum={false} onDragStart={() => { moved.current = true }}
            onContextMenu={open("more")} onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)}
            style={{ x, y }} initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.9, marginTop: -10 }} animate={{ opacity: 1, scale: 1, marginTop: 0 }} exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.9, marginTop: -10 }} transition={still ? { duration: 0.12 } : { type: "spring", visualDuration: 0.3, bounce: 0.1 }}
            className="pill pointer-events-auto relative h-fit max-w-full origin-top">
            <div onPointerDown={grab} onDoubleClick={home} title="Drag to move. Double-click to put it back" className="absolute left-1/2 top-0 z-10 h-3 w-32 -translate-x-1/2 cursor-grab touch-none active:cursor-grabbing"><i className={`mx-auto mt-[3px] block h-[3px] w-7 rounded-full transition-colors duration-200 ${over ? "bg-ink/35" : "bg-signal/[0.24]"}`} /></div>
            <Morph>
              <AnimatePresence initial={false} mode="popLayout">
                {header && (
                  <Part key="head">
                    <div onPointerDown={(e) => { if (!(e.target as HTMLElement).closest("button")) grab(e) }} onClick={(e) => { if (!moved.current && !(e.target as HTMLElement).closest("button")) { onUse?.(); beginInline() } }} className={`touch-none ${s.access ? "" : "cursor-text"}`}>
                      <Head mark={mark} title={title} note={note}>
                        {s.call > 0 && <Timer from={s.call} />}
                        {reply && <Fold folded={s.folded} onClick={() => set({ folded: !s.folded })} />}
                        {s.busy && !s.access && <PauseKey paused={s.paused} onClick={() => { onUse?.(); if (s.paused) resume(); else pause() }} />}
                        {s.busy && <StopKey onClick={() => { onUse?.(); stop() }} />}
                        {s.call > 0 && <>
                          <button type="button" className={`key ${s.muted ? "!bg-[#ff9500]" : "bg-signal/17"}`} aria-label={s.muted ? "Unmute" : "Mute"} onClick={() => set({ muted: !s.muted })}>{s.muted ? <MicOff size={15} strokeWidth={2.4} /> : <Mic size={14} fill="currentColor" strokeWidth={2} />}</button>
                          <button type="button" className="key !w-10 !bg-[#ff383c] text-white" aria-label="End call" onClick={endCall}><PhoneOff size={14} fill="currentColor" strokeWidth={2} /></button>
                        </>}
                      </Head>
                    </div>
                  </Part>
                )}
                {s.access && <Part key="ask"><Ask yes={s.lasting && !s.private ? "Always allow" : "Allow"} onAnswer={(ok) => { onUse?.(); allow(ok) }}>{s.access}</Ask></Part>}
                {(reply || (s.call > 0 && !!s.reply && !s.busy)) && !s.folded && <Part key="reply"><p className={`select-text px-4 pb-3.5 pt-0.5 leading-[1.42] ${s.call ? "text-[17px]" : "text-[15px]"}`}>{s.reply}</p></Part>}
                {s.steps && s.busy && !s.access && <Part key="steps" className="h-[76px] px-4 pb-2 text-[12px] leading-[17px] text-ink/70">{s.trail.map((t, i) => <span key={i} className="block truncate">{t}</span>)}</Part>}
                {typing && (
                  <Part key="type">
                    {header && <i className="mx-3.5 block h-px bg-signal/17" />}
                    {(s.background || s.attached || s.pinned || s.learned > 0 || s.hint) && (
                      <div className="flex flex-col gap-1.5 px-3 pt-2.5">
                        {(s.background || s.attached || s.pinned) && <div className="flex flex-wrap gap-1.5">
                          {s.attached && <Chip icon={<FileText size={12} />} text={s.attached} remove="Remove attachment" onRemove={() => set({ attached: "" })} />}
                          {s.pinned && <Chip icon={<Pin size={12} />} text={s.pinned} remove="Unpin selection" onRemove={() => set({ pinned: "" })} />}
                          {s.background && <Chip icon={<Layers size={12} />} text="In the background" remove="Run normally" onRemove={() => set({ background: false })} />}
                        </div>}
                        {(s.hint || s.learned > 0) && <div className="flex items-center gap-2 pl-1.5 text-[12px] font-medium text-ink/70"><span className="flex-1">{s.hint || "Saved to memory"}</span>
                          {!s.hint && <button type="button" className="min-h-6 font-semibold text-signal" onClick={() => set((v) => ({ facts: v.facts.filter((f) => f.id !== v.learned), learned: 0, reply: "Forgotten.", outcome: "done" }))}>Undo</button>}
                          <button type="button" aria-label="Clear message" className="grid size-6 place-items-center" onClick={() => set({ hint: "", learned: 0 })}><X size={11} strokeWidth={3} /></button></div>}
                      </div>
                    )}
                    <form className="flex min-h-12 items-end gap-1 p-2" onSubmit={(e) => { e.preventDefault(); send() }}>
                      <button type="button" className="key" aria-label="Add to request" aria-haspopup="menu" onClick={open("add")}><span className="grid place-items-center *:col-start-1 *:row-start-1"><Plus size={18} strokeWidth={2.4} className="transition-opacity duration-200" style={{ opacity: confirming ? 0 : 1 }} /><span className="transition-opacity duration-200" style={{ opacity: confirming ? 1 : 0 }}><Done stopped={s.outcome === "stopped"} /></span></span></button>
                      <span className="relative flex min-h-8 min-w-0 flex-1 items-center">
                        <textarea ref={input} rows={1} value={s.draft} onChange={(e) => { onUse?.(); set({ draft: e.target.value }) }} onFocus={() => setWriting(true)} onBlur={() => setWriting(false)} aria-label="Ask Flick"
                          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }} enterKeyHint="send" spellCheck={false}
                          placeholder={confirming || offer ? "" : s.background ? "Name the app and task…" : s.busy ? "Add to this task…" : s.call ? "Type a message…" : s.reply ? "Ask a follow-up…" : "Ask Flick…"}
                          className="block max-h-[150px] w-full resize-none bg-transparent px-1 py-[5px] text-[16px] leading-[22px] placeholder:text-ink/60 md:text-[15px]" style={{ fieldSizing: "content" } as React.CSSProperties} />
                        {confirming && <span className="pointer-events-none absolute inset-0 flex items-center truncate px-1 text-[15px] font-medium">{s.reply}</span>}
                        <AnimatePresence initial={false}>{offer && <motion.span key={offer.text} aria-hidden className="pointer-events-none absolute inset-0 flex items-center px-1 text-[15px] text-ink/70" initial={{ opacity: 0, filter: "blur(5px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(5px)", transition: { duration: 0.15 } }} transition={{ duration: 0.45 }}><span className="truncate">“{offer.text}”</span></motion.span>}</AnimatePresence>
                      </span>
                      {offer && <button type="button" onClick={offer.go} aria-label={`Ask Flick: ${offer.text}`} className="soft flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-[13px] font-semibold max-md:h-9">Try it{offer.playing && <Filling on t={offer.t} className="!w-6" />}</button>}
                      {s.draft.trim() || s.attached || s.pinned || under ? <button className="key tint disabled:opacity-40" disabled={!s.draft.trim() && !s.attached && !s.pinned} aria-label="Send"><ArrowUp size={17} strokeWidth={2.6} /></button>
                        : <button type="button" className="key" aria-label="Talk hands-free" title={`Talk hands-free${keys.call ? " · " + keys.call : ""}`} onClick={() => { onUse?.(); startCall() }}><Mic size={16} fill="currentColor" strokeWidth={2} /></button>}
                      <button type="button" className="key" aria-label={under ? "Close typing" : "Close Flick"} onClick={() => { onUse?.(); close() }}><X size={16} strokeWidth={2.6} /></button>
                    </form>
                  </Part>
                )}
              </AnimatePresence>
            </Morph>
          </motion.div>
        )}
      </AnimatePresence>
      <input ref={file} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) set({ attached: f.name }); e.target.value = ""; write() }} />
      <Menu at={menu?.at ?? null} label={menu?.which === "add" ? "Add to request" : "Flick"} items={menu?.which === "more" ? more : adding} onClose={shutMenu} />
      <span aria-live="polite" className="sr-only">{s.access || (s.busy ? "" : s.reply)}</span>
    </div>
  )
}
