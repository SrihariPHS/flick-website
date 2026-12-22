import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { AnimatePresence, motion, useDragControls, useTransform } from "motion/react"
import { ArrowUp, ChevronLeft, Copy, Eraser, MessageCircle, Pause, Play, Plus, RotateCw, Share, SkipBack, SkipForward, Trash2, Undo2, X } from "lucide-react"
import { pathOf } from "@/drawings"
import { still, useWidth } from "@/platform"
import { Dock, DockItem, DockSeparator } from "@/components/motion/dock"
import { DrawCheckbox } from "@/components/easyui/DrawCheckbox"
import { MessageBubble, MessageBubbleContent, MessageBubbleGroup } from "@/components/agents/message-bubble"
import { Tooltip, TooltipProvider } from "@/components/motion/tooltip"
import { FluidSlider } from "@/components/motion/range-slider-fluid"
import { Layer } from "@/ui/Depth"
import { addItem, appName, close, endCall, hide, openSite, sendMessage, setDesk, show, sites, spot, startCall, takeOver, toggleItem, under } from "./brain"
import { keys, LivePill, type Idea } from "./LivePill"
import { Menu, type Where } from "./Menu"
import { SettingsWindow } from "./Settings"
import { days, front, get, id, receipts, set, shut, useFlick, type App } from "./store"

/* The practice computer: six small apps that really work, by hand or through Flick. */

const Around = createContext<RefObject<HTMLDivElement | null>>({ current: null })
const places: Record<App, string> = {
  notes: "left-[1.5%] top-[84px] w-[460px] h-[min(384px,100%-172px)]",
  messages: "right-[1.5%] top-[84px] w-[384px] h-[min(384px,100%-172px)]",
  calendar: "left-[calc(50%-340px)] top-[84px] w-[680px] h-[min(384px,100%-172px)]",
  safari: "left-[25%] top-[76px] w-[600px] h-[min(370px,100%-154px)]",
  freeform: "left-[29%] top-[80px] w-[500px] h-[min(370px,100%-158px)]",
  music: "right-[6%] top-[88px] w-[330px] h-[228px]",
  settings: "left-[calc(50%-320px)] top-[72px] w-[640px] h-[min(500px,100%-150px)]",
}
function Win({ app, title, tools, children, plain }: { app: App; title?: ReactNode; tools?: ReactNode; children: ReactNode; plain?: (drag: (e: React.PointerEvent) => void) => ReactNode }) {
  const s = useFlick()
  const desk = useContext(Around)
  const drag = useDragControls()
  const phone = useWidth() < 760
  const z = s.open.indexOf(app)
  const first = s.open.at(-1) === app
  // The one in use faces you. The rest stand further back on a curve, turned towards you and a little out of focus.
  const side = { notes: 1, messages: -1, calendar: 0.35, safari: -0.35, freeform: -0.3, music: -1, settings: 0 }[app]
  const stand = phone || still ? { rotateY: 0, scale: 1, z: 0 } : first ? { rotateY: 0, scale: 1, z: 0 } : { rotateY: side * 16, scale: 0.96, z: app === "calendar" || app === "safari" || app === "freeform" ? -210 : -50 }
  const focus = phone || still || first ? "blur(0px)" : `blur(${Math.min(2, 0.8 + (s.open.length - 1 - z) * 0.7)}px)`
  const start = (e: React.PointerEvent) => { if (!phone && !(e.target as HTMLElement).closest("button,input")) drag.start(e) }
  return (
    <Layer z={phone ? 0 : first ? 11 : 5} className="pointer-events-none absolute inset-0" style={{ zIndex: z + 1, perspective: 1500 }}>
    <motion.div role="group" aria-label={appName(app)} drag={!phone} dragListener={false} dragControls={drag} dragConstraints={desk} dragElastic={0} dragMomentum={false} onPointerDownCapture={() => { if (s.open.at(-1) !== app) front(app) }}
      initial={still ? { opacity: 0 } : { opacity: 0, scale: 0.9, filter: "blur(8px)" }} animate={{ opacity: 1, ...stand, filter: focus, ...(first ? { transitionEnd: { filter: "none" } } : {}) }} exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: "blur(6px)", transition: { duration: 0.18 } }} transition={still ? { duration: 0.1 } : { type: "spring", visualDuration: 0.5, bounce: 0.04, filter: { duration: 0.45, ease: "easeOut" } }}
      data-near={first || phone} className={`app pointer-events-auto absolute flex flex-col max-md:!inset-x-2 max-md:!bottom-[70px] max-md:!top-[60px] max-md:!h-auto max-md:!w-auto ${places[app]} ${app === "settings" ? "rounded-[30px]" : "rounded-[26px]"}`} >
      {plain ? plain(start) : <>
        <div onPointerDown={start} className="flex h-12 shrink-0 items-center gap-3 px-5">
          <button type="button" data-at={`close-${app}`} data-what="That’s Close. It closes this window." aria-label={`Close ${appName(app)}`} onClick={() => shut(app)} className="group flex gap-2 py-3"><i className="grid size-3 place-items-center rounded-full bg-[#ff5f57]"><X size={9} strokeWidth={4} className="text-black/60 opacity-0 transition-opacity group-hover:opacity-100" /></i><i className="size-3 rounded-full bg-signal/25" /><i className="size-3 rounded-full bg-signal/25" /></button>
          <b className="truncate text-[13.5px] font-semibold">{title ?? appName(app)}</b><span className="ml-auto flex items-center gap-1">{tools}</span>
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </>}
    </motion.div>
    </Layer>
  )
}
const Tool = ({ what, at, label, onClick, children, off }: { what: string; at?: string; label: string; onClick: (e: React.MouseEvent) => void; children: ReactNode; off?: boolean }) => <button type="button" data-what={what} data-at={at} aria-label={label} disabled={off} onClick={onClick} className="key !size-8 disabled:opacity-30">{children}</button>

function Notes() {
  const s = useFlick()
  const lists = ["Groceries", "Trip", "Receipts"]
  const rows = useRef<HTMLDivElement>(null)
  useEffect(() => { rows.current?.scrollTo({ top: 9999, behavior: "smooth" }) }, [s.receipts])
  return (
    <Win app="notes">
      <div className="flex h-full">
        <div className="flex w-[128px] shrink-0 flex-col gap-0.5 p-2 pl-3 max-md:w-[108px]">
          {lists.map((l) => <button key={l} type="button" data-at={`list-${l}`} data-what={`That opens the ${l} list.`} onClick={() => set({ list: l, field: "" })} className={`flex h-9 items-center rounded-full px-3.5 text-left text-[13px] transition-colors duration-300 ${s.list === l ? "bg-blue/[0.16] font-semibold" : "hover:bg-signal/[0.10]"}`}>{l}</button>)}
        </div>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={s.list} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.25 }} className="flex min-w-0 flex-1 flex-col p-4 pb-3">
            <h3 className="text-[18px] font-semibold tracking-[-0.02em]">{s.list}</h3>
            {s.list === "Receipts" ? (
              <div ref={rows} className="mt-2 min-h-0 flex-1 overflow-y-auto text-[13px] tabular-nums [scrollbar-width:none]">
                {!s.receipts && !s.part && <p className="pt-1 text-ink/70">Eight paper receipts to type in. Ask Flick to do it.</p>}
                {receipts.slice(0, s.receipts + (s.part ? 1 : 0)).map(([d, w, a], i) => { const k = i < s.receipts ? 1 : s.part; return <div key={i} className={`grid h-8 grid-cols-[54px_1fr_auto] items-center border-b border-signal/15 transition-colors duration-700 ${k < 1 ? "bg-blue/10" : ""}`}><span className="text-ink/70">{d}</span><span className="truncate">{w.slice(0, Math.ceil(k * w.length))}</span><span>{k > 0.8 && `$${a.toFixed(2)}`}</span></div> })}
              </div>
            ) : <>
              <div className="-mx-1.5 mt-1.5 min-h-0 flex-1 overflow-y-auto [scrollbar-width:none]">
                <AnimatePresence initial={false}>
                  {s.lists[s.list].map((i) => (
                    <motion.div key={i.id} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={still ? { duration: 0 } : { type: "spring", visualDuration: 0.35, bounce: 0.15 }} className="overflow-hidden">
                      <button type="button" role="checkbox" aria-checked={!!i.done} data-at={`item-${i.id}`} data-what={`That ticks off ${i.text.toLowerCase()}.`} onClick={() => toggleItem(s.list, i.id)} className="flex h-9 w-full items-center gap-2.5 rounded-[12px] px-1.5 text-left text-[14px] hover:bg-signal/[0.07]">
                        <DrawCheckbox on={!!i.done} /><span className={`truncate transition-opacity duration-300 ${i.done ? "line-through opacity-55" : ""}`}>{i.text}</span>
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); addItem() }} className="mt-2 shrink-0"><input data-at="field" data-what="That’s where you write a new item. Press Return to add it." value={s.field} onChange={(e) => set({ field: e.target.value })} aria-label="New item" placeholder="New item" enterKeyHint="done" className="h-10 w-full rounded-full bg-signal/[0.10] px-4 text-[16px] placeholder:text-ink/60 md:text-[14px]" /></form>
            </>}
          </motion.div>
        </AnimatePresence>
      </div>
    </Win>
  )
}

function Messages() {
  const s = useFlick()
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => { list.current?.scrollTo({ top: 9999, behavior: "smooth" }) }, [s.chat, s.writing])
  return (
    <Win app="messages" title="Maya">
      <div className="flex h-full flex-col">
        <div ref={list} className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-3.5 [scrollbar-width:none]">
          <span className="mt-auto" />
          <MessageBubbleGroup><AnimatePresence initial={false}>
            {[...s.chat, ...(s.writing ? [{ id: -1, me: false, text: "" }] : [])].map((c) => (
              <MessageBubble key={c.id} align={c.me ? "end" : "start"} variant={c.me ? "solid" : "soft"} animateIn exit={{ opacity: 0, transition: { duration: 0.08 } }}>
                <MessageBubbleContent className="px-3.5 py-2 text-[14px] leading-snug [overflow-wrap:anywhere]">{c.text || <span className="flex h-[19px] items-center gap-1" aria-label="Maya is typing">{[0, 1, 2].map((i) => <i key={i} className="beat size-1.5 rounded-full bg-ink/60" style={{ animationDelay: `${i * 0.17}s` }} />)}</span>}</MessageBubbleContent>
              </MessageBubble>
            ))}
          </AnimatePresence></MessageBubbleGroup>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); sendMessage() }} className="flex shrink-0 items-center gap-2 p-3 pt-1">
          <input data-at="message" data-what="That’s where you write to Maya." value={s.message} onChange={(e) => set({ message: e.target.value })} aria-label="Message Maya" placeholder="Message" enterKeyHint="send" className="h-9 min-w-0 flex-1 rounded-full bg-signal/[0.10] px-4 text-[16px] placeholder:text-ink/60 md:text-[14px]" />
          <button data-at="send" data-what="That’s Send. It sends your message to Maya." aria-label="Send" className="key tint disabled:opacity-40" disabled={!s.message.trim()}><ArrowUp size={17} strokeWidth={2.6} /></button>
        </form>
      </div>
    </Win>
  )
}

const hours = [8, 10, 12, 14, 16, 18, 20]
const clock = (h: number) => `${h > 12 ? h - 12 : h} ${h < 12 ? "am" : "pm"}`
function Calendar() {
  const s = useFlick()
  const [chosen, choose] = useState(0)
  const phone = useWidth() < 760
  const from = phone ? (s.events.some((e) => e.day > 4) ? 4 : s.events.at(-1)!?.day >= 3 ? 3 : 1) : 0
  const shown = days.map((d, i) => [d, i] as const).slice(from, phone ? from + 3 : 7)
  const add = (day: number, hour: number) => { const n = id(); set((v) => ({ events: [...v.events, { id: n, name: "New event", day, hour, new: true }] })); choose(n) }
  return (
    <Win app="calendar" title="This week" tools={<>
      <AnimatePresence>{s.events.some((e) => e.id === chosen) && <motion.span key="bin" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}><Tool what="That deletes the event you’ve chosen." label="Delete event" onClick={() => { set((v) => ({ events: v.events.filter((e) => e.id !== chosen) })); choose(0) }}><Trash2 size={15} /></Tool></motion.span>}</AnimatePresence>
      <Tool at="event-new" what="That’s New event. It adds one to your week." label="New event" onClick={() => add(from + 2, 14)}><Plus size={17} strokeWidth={2.4} /></Tool></>}>
      <div className="grid h-full pr-2" style={{ gridTemplateColumns: `52px repeat(${shown.length},1fr)`, gridTemplateRows: "30px 1fr" }}>
        <span />{shown.map(([d]) => <b key={d} className="self-center text-center text-[12px] font-semibold text-ink/75">{d}</b>)}
        <div className="relative">{hours.map((h, i) => <span key={h} className="absolute right-2 -translate-y-1/2 whitespace-nowrap text-[10.5px] text-ink/65" style={{ top: `${((i + 0.5) / 7.4) * 100}%` }}>{clock(h)}</span>)}</div>
        {shown.map(([d, day]) => (
          <div key={d} data-at={`day-${day}`} data-what={`That’s ${d}. Click a time to add an event.`} className="relative cursor-pointer border-l border-signal/15 transition-colors duration-200 hover:bg-signal/[0.04]"
            onClick={(e) => { if (e.target !== e.currentTarget) return; const r = e.currentTarget.getBoundingClientRect(); add(day, Math.min(20, 7 + Math.round(((e.clientY - r.top) / r.height) * 14))) }}>
            {hours.map((h, i) => <i key={h} className="pointer-events-none absolute inset-x-0 h-px bg-signal/[0.10]" style={{ top: `${((i + 0.5) / 7.4) * 100}%` }} />)}
            <AnimatePresence initial={false}>
              {s.events.filter((e) => e.day === day).map((e) => (
                <motion.div key={e.id} layoutId={still ? undefined : `event-${e.id}`} onClick={() => choose(e.id === chosen ? 0 : e.id)} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.12 }}
                  className={`absolute inset-x-[3px] min-h-[38px] overflow-hidden rounded-[11px] px-2 py-1 text-[11.5px] font-semibold leading-tight transition-colors duration-300 ${e.id === chosen ? "bg-blue text-ink" : "bg-[#b4e5fd] text-[#07415f]"}`} style={{ top: `${(((e.hour - 8) / 2 + 0.5) / 7.4) * 100}%` }}>
                  {e.new ? <input autoFocus={e.id === chosen} defaultValue={e.name} aria-label="Event name" onFocus={(v) => v.target.select()} onKeyDown={(v) => v.key === "Enter" && v.currentTarget.blur()} onBlur={(v) => { const name = v.target.value.trim(); set((x) => ({ events: name ? x.events.map((y) => (y.id === e.id ? { ...y, name, new: false } : y)) : x.events.filter((y) => y.id !== e.id) })) }} className="w-full bg-transparent" /> : <span className="line-clamp-2">{e.name}</span>}
                  <span className="font-medium opacity-80">{clock(e.hour)}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </Win>
  )
}

const pages: Record<string, ReactNode> = {
  walks: <><h3>Quiet walks from the station</h3>{[["River loop", "4 km, about an hour. Flat the whole way, with benches by the water."], ["Old orchard path", "6 km, about two hours. One hill, and a bakery at the top of it."], ["Lakeside", "3 km, about 45 minutes. Best early, before the boats go out."], ["Mill lane", "5 km, about 80 minutes. Shaded, and good after rain."]].map(([a, b]) => <p key={a}><b>{a}</b>{b}</p>)}</>,
  weather: <><h3>This weekend</h3>{[["Saturday", "Dry and 19°. A light wind from the west."], ["Sunday", "Cloud first, then sun. 17°."], ["Monday", "Rain from the afternoon. 14°."]].map(([a, b]) => <p key={a}><b>{a}</b>{b}</p>)}</>,
  recipes: <><h3>Oat pancakes</h3>{[["You need", "A cup of oats, an egg, a banana and a splash of oat milk."], ["Mix", "Blend everything until smooth. Leave it for five minutes."], ["Cook", "Two minutes on each side, over a low heat."]].map(([a, b]) => <p key={a}><b>{a}</b>{b}</p>)}</>,
}
function Safari() {
  const s = useFlick()
  const [spin, setSpin] = useState(0)
  const [sharing, setSharing] = useState<Where | null>(null)
  const done = useCallback(() => setSharing(null), [])
  const url = s.site ? `practice/${s.site}` : ""
  return (
    <Win app="safari" title={<span className="sr-only">Safari</span>} tools={<>
      <Tool what="That’s Back. It returns to the page before." label="Back" off={!s.back.length} onClick={() => set((v) => ({ site: v.back.at(-1)!, back: v.back.slice(0, -1) }))}><ChevronLeft size={18} strokeWidth={2.2} /></Tool>
      <button type="button" data-at="address" data-what="That’s the address. It shows the page you’re on." onClick={() => openSite("")} className="h-8 w-[min(290px,34vw)] truncate rounded-full bg-signal/[0.10] px-4 text-[13px] text-ink/75">{url || "Favourites"}</button>
      <Tool what="That’s Reload. It loads the page again." label="Reload" onClick={() => setSpin((n) => n + 1)}><RotateCw size={15} strokeWidth={2.2} className="transition-transform duration-700 ease-out" style={{ rotate: `${spin * 360}deg` }} /></Tool>
      <Tool at="share" what="That’s Share. It sends the page to another app or person." label="Share" onClick={(e) => { const b = e.currentTarget.getBoundingClientRect(); setSharing({ x: b.left - 180, y: b.bottom }) }}><Share size={15} strokeWidth={2.2} /></Tool>
      <Tool what="That’s New tab. It opens your favourites." label="New tab" onClick={() => openSite("")}><Plus size={17} strokeWidth={2.2} /></Tool>
    </>}>
      <Menu at={sharing} label="Share" onClose={done} items={[
        { name: "Copy link", icon: <Copy size={14} />, act: () => { navigator.clipboard?.writeText(url || "practice").catch(() => {}) } },
        { name: "Send to Maya", icon: <MessageCircle size={14} />, act: () => { set({ message: `Have a look at this: ${url || "my favourites"}` }); front("messages") } },
      ]} />
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={s.site + spin} data-page data-lenis-prevent initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.3 }} className="h-full overflow-y-auto overscroll-contain px-7 py-6 max-md:px-5">
          {s.site ? <div className="page">{pages[s.site]}</div> : <><h3 className="text-[15px] font-semibold">Favourites</h3><div className="mt-4 grid grid-cols-3 gap-3">{Object.entries(sites).map(([k, n]) => <button key={k} type="button" data-at={`site-${k}`} data-what={`That opens ${n}.`} onClick={() => openSite(k)} className="press grid justify-items-center gap-2 rounded-[22px] p-3 text-[13px] font-medium hover:bg-signal/[0.09]"><img src={`icons/${{ walks: "maps", weather: "photos", recipes: "notes" }[k]}.png`} alt="" className="size-14" />{n}</button>)}</div></>}
        </motion.div>
      </AnimatePresence>
    </Win>
  )
}

function Freeform() {
  const s = useFlick()
  const line = useRef<[number, number][] | null>(null)
  const at = (e: React.PointerEvent): [number, number] => { const r = e.currentTarget.getBoundingClientRect(), k = Math.min(r.width, r.height); return [((e.clientX - r.left - (r.width - k) / 2) / k) * 100, ((e.clientY - r.top - (r.height - k) / 2) / k) * 100] }
  return (
    <Win app="freeform" tools={<><Tool what="That’s Undo. It takes away your last line." label="Undo" off={!s.ink.length} onClick={() => set((v) => ({ ink: v.ink.slice(0, -1) }))}><Undo2 size={16} strokeWidth={2.2} /></Tool><Tool what="That’s Clear. It empties the board." label="Clear" off={!s.ink.length} onClick={() => set({ ink: [] })}><Eraser size={16} strokeWidth={2.2} /></Tool></>}>
      <div className="h-full p-4">
        <svg data-at="board" data-what="That’s the board. Draw on it with your pointer." viewBox="0 0 100 100" className="size-full cursor-crosshair touch-pan-y overflow-visible" fill="none" stroke="#0e93d6" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" role="img" aria-label="Drawing board"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); line.current = [at(e)]; set((v) => ({ ink: [...v.ink, pathOf([at(e), at(e)])] })) }}
          onPointerMove={(e) => { const l = line.current; if (!l) return; l.push(at(e)); set((v) => ({ ink: [...v.ink.slice(0, -1), pathOf(l)] })) }}
          onPointerUp={() => { line.current = null }} onPointerCancel={() => { if (line.current) set((v) => ({ ink: v.ink.slice(0, -1) })); line.current = null }}>
          <rect x={-100} y={-20} width={300} height={140} fill="transparent" stroke="none" />
          {s.ink.map((d, i) => <path key={i} d={d} />)}
        </svg>
        {!s.ink.length && <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[13px] text-ink/65">Draw here, or ask Flick to.</p>}
      </div>
    </Win>
  )
}

const songs = [["Slow Morning", "The Low Tides", "#ffd9a8,#ff9d7c"], ["Long Way Round", "Pale Harbour", "#a9e6da,#2f9fd8"], ["Window Seat", "Juniper Lane", "#c9d8ff,#5f8bf0"]]
function Music() {
  const s = useFlick()
  const [name, by, art] = songs[s.track]
  const [k, setK] = useState(18)
  useEffect(() => { setK(0) }, [s.track])
  useEffect(() => { if (!s.playing) return; const t = setInterval(() => setK((v) => (v + 0.5) % 100), 500); return () => clearInterval(t) }, [s.playing])
  const skip = (by: number) => set({ track: (s.track + by + songs.length) % songs.length, playing: true })
  return (
    <Win app="music">
      <div className="flex h-full flex-col justify-between p-4 pt-3">
        <div className="flex items-center gap-3.5">
          <motion.i key={s.track} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="size-14 shrink-0 rounded-[11px]" style={{ background: `linear-gradient(135deg,${art})` }} />
          <div className="min-w-0 flex-1"><b className="block truncate text-[14.5px] font-semibold">{name}</b><span className="block truncate text-[12.5px] text-ink/70">{by}</span><i className="mt-2 block h-1 overflow-hidden rounded-full bg-signal/17"><i className="block h-full rounded-full bg-ink/45 transition-[width] duration-500 ease-linear" style={{ width: `${k}%` }} /></i></div>
        </div>
        <div className="flex justify-center gap-3">
          <Tool what="That’s Back. It plays the song before." label="Previous song" onClick={() => skip(-1)}><SkipBack size={17} fill="currentColor" /></Tool>
          <Tool at="play" what={s.playing ? "That’s Pause. It pauses the music." : "That’s Play. It starts the music."} label={s.playing ? "Pause music" : "Play music"} onClick={() => set({ playing: !s.playing })}>{s.playing ? <Pause size={19} fill="currentColor" strokeWidth={0} /> : <Play size={19} fill="currentColor" strokeWidth={0} />}</Tool>
          <Tool at="next" what="That’s Next. It skips to the next song." label="Next song" onClick={() => skip(1)}><SkipForward size={17} fill="currentColor" /></Tool>
        </div>
        <div data-at="volume" data-what="That’s the volume. Drag it left or right."><FluidSlider label="Volume" value={s.volume} onValueChange={(volume) => set({ volume })} min={0} max={100} className="!h-9 touch-pan-y" /></div>
      </div>
    </Win>
  )
}

const dock: App[] = ["notes", "messages", "calendar", "safari", "freeform", "music"]
const art = (a: App) => (a === "freeform" ? <span className="freeform grid size-full place-items-center rounded-[22.5%]"><svg viewBox="0 0 24 24" className="w-[64%]" fill="none" stroke="#0e93d6" strokeWidth={2.2} strokeLinecap="round"><path d="M3 15c3-9 6-9 7-3s4 6 5 0 4-5 6-3" /></svg></span> : <img src={`icons/${a}.png`} alt="" className="size-full" draggable={false} />)

export function Desk({ onUse, idea }: { onUse?: () => void; idea?: Idea }) {
  const s = useFlick()
  const ref = useRef<HTMLDivElement>(null)
  const near = useRef(false)
  const thumb = useRef(false)
  const phone = useWidth() < 760
  useEffect(() => { setDesk(ref.current); return () => setDesk(null) }, [])
  // The app's own keys, while the pointer or the keyboard is on the practice computer.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!near.current && !ref.current!.contains(document.activeElement)) return
      const mod = e.metaKey || (e.ctrlKey && e.altKey)
      if (mod && e.key === "ArrowRight") { e.preventDefault(); onUse?.(); if (get().shown && !get().busy) hide(); else show(); setTimeout(() => ref.current?.querySelector<HTMLElement>("[data-pill] textarea")?.focus({ preventScroll: true }), 60) }
      else if (mod && e.key === ".") { e.preventDefault(); onUse?.(); if (get().call) endCall(); else startCall() }
      else if (mod && e.key === ",") { e.preventDefault(); front("settings") }
      else if (e.key === "Escape") { if (get().ring || get().popup) set({ ring: false, popup: "" }); else close() }
    }
    addEventListener("keydown", on)
    return () => removeEventListener("keydown", on)
  }, [onUse])
  const Apps: Record<App, () => ReactNode> = { notes: Notes, messages: Messages, calendar: Calendar, safari: Safari, freeform: Freeform, music: Music, settings: () => <Win app="settings" plain={(drag) => <SettingsWindow drag={drag} tab={s.tab} onTab={(tab) => set({ tab })} onClose={() => shut("settings")} />}>{null}</Win> }
  const settings = Apps.settings
  const ringX = useTransform(spot.press, [0, 1], [1, 0.7])
  const tone = useTransform(spot.press, [0, 1], [0.14, 0.35])
  const [mine, setMine] = useState<Where>({ x: -99, y: -99 })
  return (
    <Around.Provider value={ref}>
      <div ref={ref} role="region" aria-label="Practice computer" className="desk relative isolate size-full" style={{ fontFamily: "var(--font-app)" }}
        onPointerEnter={() => { near.current = true }} onPointerLeave={() => { near.current = false }}
        onPointerMove={(e) => { const w = (e.target as HTMLElement).closest<HTMLElement>("[data-what]"); if (w) under.what = w.dataset.what!; if (s.ring) { const r = ref.current!.getBoundingClientRect(); setMine({ x: e.clientX - r.left, y: e.clientY - r.top }) } }}
        onPointerDownCapture={(e) => { const use = !(thumb.current = e.pointerType === "touch"); if (use) onUse?.(); const w = (e.target as HTMLElement).closest<HTMLElement>("[data-what]"); if (w) under.what = w.dataset.what!; if (use && !(e.target as HTMLElement).closest("[data-pill]")) takeOver() }}
        // A thumb may only be scrolling past, so it counts once it has tapped.
        onClickCapture={(e) => { if (!thumb.current || !e.isTrusted) return; onUse?.(); if (!(e.target as HTMLElement).closest("[data-pill]")) takeOver() }}>
        <AnimatePresence>{s.open.map((a) => (a === "settings" ? <div key={a} className="contents">{settings()}</div> : <Open key={a} app={Apps[a]} />))}</AnimatePresence>
        {/* What it is about to press, as the app marks it */}
        <Aim at={s.aim} desk={ref} />
        <AnimatePresence>
          {s.popup && <motion.div key="note" initial={{ opacity: 0, y: -10, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} className="app absolute right-4 top-12 z-[58] flex max-w-[260px] items-start gap-3 rounded-[16px] py-3 pl-4 pr-2 text-[14.5px] font-medium max-md:top-[150px]"><span className="pt-1">{s.popup}</span><button type="button" className="key !size-7" aria-label="Dismiss" onClick={() => set({ popup: "" })}><X size={14} strokeWidth={2.6} /></button></motion.div>}
        </AnimatePresence>
        <Layer z={phone ? 0 : 17} className="pointer-events-none absolute inset-0 z-[60]"><LivePill within={ref} onUse={onUse} idea={idea} /></Layer>
        <AnimatePresence>
          {!s.shown && <motion.button key="back" type="button" onClick={show} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.25 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="pill absolute left-1/2 top-1 z-[57] flex h-10 !w-auto -translate-x-1/2 items-center gap-2 whitespace-nowrap px-4 text-[13.5px] font-medium">Bring Flick back<kbd className="rounded-[6px] bg-signal/[0.14] px-1.5 py-0.5 font-sans text-[12px] font-semibold max-md:hidden">{keys.ask}</kbd></motion.button>}
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 z-[54] flex justify-center">
          <TooltipProvider><Dock size={phone ? 42 : 48} className="dock border-0 !rounded-[26px] !px-2 !py-2 max-md:gap-1">
            {dock.map((a) => <DockItem key={a}><Tooltip content={appName(a)} sideOffset={10} className="tip"><button type="button" data-at={`dock-${a}`} data-what={`That opens ${appName(a)}.`} aria-label={`Open ${appName(a)}`} onClick={() => front(a)} className="dockicon relative size-full">{art(a)}<i className={`absolute -bottom-[4px] left-1/2 size-[3.5px] -translate-x-1/2 rounded-full bg-ink/70 transition-opacity duration-300 ${s.open.includes(a) ? "" : "opacity-0"}`} /></button></Tooltip></DockItem>)}
            <DockSeparator className="h-8 bg-signal/25 max-md:mx-0" />
            <DockItem><Tooltip content="Flick" sideOffset={10} className="tip"><button type="button" aria-label={s.shown ? "Hide Flick" : "Show Flick"} data-what="That’s Flick. It shows or hides the pill." onClick={() => (s.shown ? hide() : show())} className="dockicon size-full"><img src="flick.svg" alt="" className="size-full" draggable={false} /></button></Tooltip></DockItem>
          </Dock></TooltipProvider>
        </div>
        {s.ring && <i className="pointer-events-none absolute left-0 top-0 z-[80] -ml-[22px] -mt-[22px] size-11 rounded-full border-[3px] border-line bg-blue/10" style={{ transform: `translate(${mine.x}px,${mine.y}px)` }} />}
        {/* Flick's pointer: a ring, and an arrow */}
        <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 z-[75]" style={{ x: spot.x, y: spot.y, opacity: spot.on }}>
          <motion.i className="absolute -left-[15px] -top-[15px] size-[30px] rounded-full border-[2.5px] border-line" style={{ scale: ringX }}><motion.i className="absolute inset-0 rounded-full bg-blue" style={{ opacity: tone }} /></motion.i>
          <svg width={17} height={24} viewBox="0 0 22 31" className="absolute overflow-visible"><path d="M2 2v22.2l5.3-5 3.4 8 3.9-1.7-3.3-7.7h7.4z" fill="#000" stroke="#fff" strokeWidth={2} strokeLinejoin="round" /></svg>
        </motion.div>
      </div>
    </Around.Provider>
  )
}
const Open = ({ app: A }: { app: () => ReactNode }) => <A />

/** The outline on the control Flick is about to use. It keeps up if the window moves. */
function Aim({ at, desk }: { at: string; desk: RefObject<HTMLDivElement | null> }) {
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number; r: string } | null>(null)
  useEffect(() => {
    if (!at) return setBox(null)
    const look = () => {
      const el = desk.current?.querySelector<HTMLElement>(`[data-at="${CSS.escape(at)}"]`)
      if (!el || at.startsWith("day-")) return setBox(null)
      const [b, d] = [el.getBoundingClientRect(), desk.current!.getBoundingClientRect()]
      setBox({ x: b.left - d.left - 3, y: b.top - d.top - 3, w: b.width + 6, h: b.height + 6, r: getComputedStyle(el).borderTopLeftRadius })
    }
    look()
    const t = setInterval(look, 120)
    return () => clearInterval(t)
  }, [at, desk])
  return <AnimatePresence>{box && <motion.i key={at} aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="aim pointer-events-none absolute z-[53]" style={{ left: box.x, top: box.y, width: box.w, height: box.h, borderRadius: `calc(${box.r} + 3px)` }} />}</AnimatePresence>
}
