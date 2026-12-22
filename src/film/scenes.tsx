import type { ReactNode } from "react"
import { ArrowUp, Bold, ChevronLeft, FileText, Image as Picture, Italic, List, Mic, Pause, Play, Plus, RotateCw, Share, X } from "lucide-react"
import { drawings, follow, pathOf } from "@/drawings"
import { Tick } from "@/flick/Desk"
import { keys } from "@/flick/LivePill"
import { clamp, ease } from "@/platform"
import { Ask, Asking, Bars, Beats, CallKeys, Done, Grip, Head, Held, Told } from "@/ui/Pill"
import { Cursor } from "@/ui/Pointer"
import { Morph } from "@/ui/Morph"

/* Short pieces of Flick at work. Each is drawn from the seconds since it began, so it can be played, stopped and dragged through.
   The pill goes above and what it does goes below. The space below is 400 by 230. */

export type Piece = { name: string; line: string; say?: string; length: number; pill: (t: number) => ReactNode; art: (t: number) => ReactNode }

const typed = (text: string, t: number, a: number, b: number) => text.slice(0, Math.round(clamp((t - a) / (b - a)) * text.length))
const Pill = ({ children }: { children: ReactNode }) => <div className="pill relative mx-auto overflow-hidden"><Grip /><Morph>{children}</Morph></div>
const Field = ({ text, hint = "Ask Flick…", mark }: { text?: string; hint?: string; mark?: ReactNode }) => (
  <div className="flex h-12 items-center gap-1 px-2 text-[15px]"><span className="key">{mark ?? <Plus size={18} strokeWidth={2.4} />}</span><span className={`flex-1 truncate px-1 ${text ? "" : "text-ink/60"}`}>{text || hint}{text && !mark && <i className="ml-px inline-block h-[17px] w-[1.5px] translate-y-[3px] bg-blue" />}</span>
    {text && !mark ? <span className="key tint"><ArrowUp size={17} strokeWidth={2.6} /></span> : <span className="key"><Mic size={16} fill="currentColor" strokeWidth={2} /></span>}<span className="key"><X size={16} strokeWidth={2.6} /></span></div>
)
const Stop = () => <i className="block size-[11px] rounded-[2px] bg-current" />
const Busy = ({ note, paused, stop }: { note?: string; paused?: boolean; stop?: number }) => <Head mark={paused ? <Held /> : <Beats />} title={paused ? "Paused" : "Working…"} note={note}><span className="key">{paused ? <Play size={14} fill="currentColor" strokeWidth={0} /> : <Pause size={15} fill="currentColor" strokeWidth={0} />}</span><span className="key" style={{ background: `rgb(12 19 32 / ${0.2 * (stop ?? 0)})`, transform: `scale(${1 - 0.12 * (stop ?? 0)})` }}><Stop /></span></Head>
const Call = ({ said, busy }: { said?: string; busy?: boolean }) => <Head mark={busy ? <Beats /> : <Bars on />} title={busy ? "Working…" : "Listening"} note={said}><CallKeys time="0:14" working={busy} /></Head>
const Reply = ({ asked, children, ask }: { asked?: string; children: ReactNode; ask?: boolean }) => <><Head mark={ask ? <Told ask /> : <Told />} title={ask ? "Your turn" : "Last reply"} note={asked} /><p className="px-4 pb-3.5 pt-0.5 text-[15px] leading-[1.42]">{children}</p></>

const Win = ({ title, children, className = "inset-x-0 top-0 h-[230px]", tools, style }: { title?: ReactNode; children?: ReactNode; className?: string; tools?: ReactNode; style?: React.CSSProperties }) => (
  <div className={`app absolute overflow-hidden rounded-[14px] ${className}`} style={style}><div className="flex h-9 items-center gap-2.5 border-b border-ink/[0.07] px-3 text-[13px] font-semibold"><span className="flex gap-1.5">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-2.5 rounded-full" style={{ background: c }} />)}</span>{title}<span className="ml-auto flex items-center gap-3 text-ink/70">{tools}</span></div>{children}</div>
)
/** Goes from place to place, easing at both ends, and presses where it is told to. */
function Hand({ t, path, press = [] }: { t: number; path: [number, number, number][]; press?: number[] }) {
  let [, x, y] = path[0]
  for (let i = 1; i < path.length; i++) { const k = ease(t, path[i][0] - 0.55, path[i][0]); x += (path[i][1] - x) * k; y += (path[i][2] - y) * k }
  const down = Math.max(0, ...press.map((p) => ease(t, p - 0.06, p) * (1 - ease(t, p + 0.08, p + 0.3))))
  return <i className="absolute left-0 top-0 z-20" style={{ transform: `translate(${x}px,${y}px)`, opacity: ease(t, path[0][0], path[0][0] + 0.25) }}><i className="absolute -left-[15px] -top-[15px] size-[30px] rounded-full border-[2.5px] border-blue" style={{ background: `rgb(11 107 242 / ${0.14 + down * 0.25})`, transform: `scale(${1 - down * 0.3})` }} /><Cursor /></i>
}
const aim = (on: number) => ({ boxShadow: `0 0 0 ${2.5 * on}px rgb(11 107 242 / ${on})` })
const Item = ({ k = 1, done = false, children }: { k?: number; done?: boolean; children: ReactNode }) => <div className="flex items-center gap-2.5 overflow-hidden text-[14px]" style={{ height: 31 * k, opacity: k }}><Tick on={done} />{children}</div>
const app = (name: string, size = 44, style?: React.CSSProperties) => <img key={name} src={`/icons/${name}.png`} alt="" width={size} height={size} style={style} />
const castle = follow(drawings.castle)
const inkAt = (k: number) => { const total = castle.reduce((a, s) => a + s.length, 0); let n = Math.floor(k * total); const out: string[] = []; let tip: [number, number] = castle[0][0]; for (const s of castle) { if (n <= 0) break; const part = s.slice(0, Math.max(2, n)); out.push(pathOf(part)); tip = part.at(-1)!; n -= s.length } return { out, tip } }
const rows: [string, string, string][] = [["3 Dec", "Train to the city", "$8.40"], ["3 Dec", "Lunch", "$16.50"], ["4 Dec", "Printer paper", "$12.95"], ["7 Dec", "Coffee", "$9.80"], ["8 Dec", "Taxi", "$27.60"], ["9 Dec", "Notebooks", "$18.00"]]
const Sheet = ({ k, className, h }: { k: number; className?: string; h?: number }) => <Win title="Receipts" className={className}><div className="px-4 pt-1.5 text-[13px] tabular-nums" style={{ height: h }}>{rows.map(([d, w, a], i) => { const q = clamp(k - i); return q > 0 && <div key={w} className="grid h-[29px] grid-cols-[52px_1fr_auto] items-center border-b border-ink/[0.07]" style={{ background: `rgb(11 107 242 / ${q < 1 ? 0.1 : 0})` }}><span className="text-ink/70">{d}</span><span>{w.slice(0, Math.ceil(q * w.length))}</span><span>{q > 0.7 && a}</span></div> })}</div></Win>
const Week = ({ day, k, name = "Dinner", from = 3 }: { day: number; k: number; name?: string; from?: number }) => (
  <Win title="This week"><div className="grid h-[194px] grid-cols-4 text-center text-[12px] font-semibold text-ink/75">{["Wed", "Thu", "Fri", "Sat"].map((d) => <span key={d} className="border-l border-ink/[0.07] pt-2 first:border-0">{d}</span>)}</div>
    {[0, 1, 2].map((i) => <i key={i} className="absolute inset-x-0 h-px bg-ink/[0.06]" style={{ top: 76 + i * 48 }} />)}
    <div className="absolute rounded-[7px] bg-[#d5e7ff] px-2 py-1.5 text-[12px] font-semibold leading-tight text-[#0a3f8f]" style={{ left: 4, top: 84, width: 92, height: 42 }}>Lunch<br /><span className="font-medium opacity-80">12 pm</span></div>
    <div className="tint absolute rounded-[7px] px-2 py-1.5 text-[12px] font-semibold leading-tight" style={{ left: 104 + (day - from) * 100, top: 138, width: 92, height: 46, opacity: k, transform: `scale(${0.85 + 0.15 * k})` }}>{name}<br /><span className="font-medium opacity-85">7 pm</span></div>
  </Win>
)
const Key = ({ children, k }: { children: ReactNode; k: number }) => <kbd className="keycap grid h-14 min-w-14 place-items-center rounded-[14px] px-3 font-sans text-[22px] font-medium" style={{ transform: `translateY(${k * 3}px) scale(${1 - k * 0.05})` }}>{children}</kbd>
const Chat = ({ sent, draft, reply = 0 }: { sent: number; draft: string; reply?: number }) => (
  <Win title="Maya"><div className="flex h-[194px] flex-col p-3.5 text-[14px]"><p className="w-fit rounded-[16px] bg-ink/[0.08] px-3.5 py-2">Are we still on for tonight?</p>
    <p className="mt-2 w-fit origin-bottom-right self-end rounded-[16px] bg-blue px-3.5 py-2 text-white" style={{ opacity: sent, transform: `translateY(${(1 - sent) * 26}px) scale(${0.9 + sent * 0.1})` }}>Yes. I’m on my way.</p>
    <p className="mt-2 w-fit rounded-[16px] bg-ink/[0.08] px-3.5 py-2" style={{ opacity: reply, transform: `translateY(${(1 - reply) * 10}px)` }}>Perfect.</p>
    <div className="mt-auto flex h-9 items-center rounded-full bg-ink/[0.06] pl-4 pr-1"><span className={draft ? "" : "text-ink/60"}>{draft || "Message"}</span><span className={`key ml-auto !size-7 ${draft ? "tint" : ""}`}><ArrowUp size={15} strokeWidth={2.6} /></span></div></div></Win>
)

/** The film: what using Flick is like, start to finish. */
export const film: Piece[] = [
  {
    name: "Ask", line: `Press ${keys.ask.replaceAll(" ", " ")}, then say what you want in your own words.`, length: 5.4,
    pill: (t) => <div style={{ opacity: ease(t, 1, 1.3), transform: `translateY(${(1 - ease(t, 1, 1.4)) * -12}px) scale(${0.92 + 0.08 * ease(t, 1, 1.4)})` }}><Pill>{t < 4.6 ? <Field text={typed("Add oat milk to my groceries", t, 1.6, 3.9)} /> : <Busy />}</Pill></div>,
    art: (t) => { const k = ease(t, 0.55, 0.7) * (1 - ease(t, 1, 1.2)); return <div className="grid h-full place-content-center justify-items-center gap-5"><div className="flex gap-2.5">{keys.ask.split(" ").map((c) => <Key key={c} k={k}>{c}</Key>)}</div><p className="text-[15px] font-medium text-ink/75">Works from any app</p></div> },
  },
  {
    name: "Watch", line: "It opens the app and does it for you.", length: 6,
    pill: (t) => <Pill>{t < 4.7 ? <Busy /> : <Field text="Added oat milk." mark={<Done />} />}</Pill>,
    art: (t) => <><Win title="Notes"><div className="flex h-[194px]"><div className="flex w-[116px] flex-col gap-1 border-r border-ink/[0.07] bg-ink/[0.03] p-2 text-[13px]">{["Trip", "Groceries", "Receipts"].map((l) => <span key={l} className="rounded-[7px] px-2.5 py-1.5" style={{ background: `rgb(11 107 242 / ${0.16 * (l === "Groceries" ? ease(t, 1.1, 1.25) : l === "Trip" ? 1 - ease(t, 1.1, 1.25) : 0)})` }}>{l}</span>)}</div>
      <div className="flex-1 p-3.5"><b className="text-[16px] font-semibold">{t < 1.15 ? "Trip" : "Groceries"}</b><div className="mt-1.5">{(t < 1.15 ? ["Big tent", "Water bottles"] : ["Eggs", "Bread"]).map((i) => <Item key={i}>{i}</Item>)}<Item k={ease(t, 4, 4.35)}>Oat milk</Item></div><p className={`absolute bottom-3 left-[130px] right-3.5 h-8 rounded-[8px] bg-ink/[0.06] px-3 py-1.5 text-[13.5px] ${t > 2.4 && t < 4 ? "" : "text-ink/60"}`} style={aim(ease(t, 1.7, 1.9) * (1 - ease(t, 2.4, 2.6)))}>{(t < 4 && typed("Oat milk", t, 2.5, 3.6)) || "New item"}</p></div></div></Win><Hand t={t} path={[[0.2, 330, 10], [1, 62, 84], [2.2, 230, 206]]} press={[1.1, 2.3]} /></>,
  },
  {
    name: "Change your mind", line: "On a call, just keep talking. It keeps up when you change your mind.", length: 6.6,
    pill: (t) => <Pill><Call busy={t > 2.1 && t < 5.4} said={t < 2.1 ? `“${typed("Put dinner on Thursday", t, 0.2, 1.7)}”` : t < 5.4 ? `“${typed("No, make it Friday", t, 2.9, 4)}”` : undefined} />{t > 5.4 && <p className="px-4 pb-3.5 pt-0.5 text-[17px]">Dinner is on Friday at 7.</p>}</Pill>,
    art: (t) => <Week k={ease(t, 2.4, 2.8)} day={3 + ease(t, 4.2, 4.9)} />,
  },
  {
    name: "Point at it", line: "Not sure what something is? Point at it and ask.", say: "What is this button?", length: 5.6,
    pill: (t) => <Pill>{t < 2.6 ? <Field text={typed("What is this button?", t, 0.9, 2.1)} /> : t < 3.1 ? <Busy /> : <Reply asked="What is this button?">That’s Share. It sends the page to another app or person.</Reply>}</Pill>,
    art: (t) => <><Win tools={<><RotateCw size={16} /><span className="grid size-8 place-items-center rounded-full" style={{ background: `rgb(12 19 32 / ${0.1 * ease(t, 0.7, 0.9)})`, ...aim(ease(t, 3, 3.3)) }}><Share size={16} /></span><Plus size={17} /></>} title={<><ChevronLeft size={16} className="ml-1 text-ink/70" /><span className="w-[170px] rounded-[8px] bg-ink/[0.06] px-3 py-1 text-[12px] font-normal text-ink/70">practice/walks</span></>}><div className="p-5"><b className="text-[19px] font-semibold tracking-[-0.02em]">Quiet walks from the station</b><p className="mt-2 text-[14px] leading-relaxed text-ink/80"><b>River loop.</b> 4 km, about an hour. Flat the whole way, with benches by the water.</p></div></Win><Hand t={t} path={[[0, 240, 150], [0.8, 340, 20]]} /></>,
  },
  {
    name: "Stay in charge", line: "It asks first before it sends, deletes or pays for anything.", length: 6.4,
    pill: (t) => <Pill>{t < 1.9 ? <Busy note="Tell Maya I’m on my way" /> : t < 4.1 ? <><Head mark={<Asking />} title="Needs approval"><span className="key"><Stop /></span></Head><div className="pointer-events-none" inert><Ask yes="Allow" onAnswer={() => {}}>Send in Messages?</Ask></div></> : <Field text="Sent to Maya." mark={<Done />} />}</Pill>,
    art: (t) => <><Chat draft={t < 4.1 ? typed("Yes. I’m on my way.", t, 0.3, 1.6) : ""} sent={ease(t, 4.1, 4.5)} reply={ease(t, 5.3, 5.6)} />{t > 2.4 && t < 5 && <Hand t={t} path={[[2.4, 330, 60], [3.6, 350, -46]]} press={[3.95]} />}</>,
  },
  {
    name: "Carry on", line: "It can work in the background while you do something else.", length: 6.6,
    pill: (t) => <Pill>{t < 5.9 ? <Busy note="In the background" /> : <Field text="Added 6 receipts." mark={<Done />} />}</Pill>,
    art: (t) => <><Sheet k={0.5 + t * 0.95} className="left-0 top-0 h-[216px] w-[290px]" /><Win title="Letter" tools={<><Bold size={13} /><Italic size={13} /><List size={14} /></>} className="bottom-0 right-0 z-10 h-[158px] w-[268px]"><p className="p-4 text-[15px] leading-relaxed">{typed("Dear Tom, thank you for the lovely weekend. We still talk about the lake.", t, 0.3, 5.6)}<i className="ml-px inline-block h-[17px] w-[1.5px] translate-y-[3px] bg-blue" /></p></Win></>,
  },
  {
    name: "Stop", line: "Pause or stop it whenever you like. You always have the last word.", length: 5.4,
    pill: (t) => <Pill>{t < 1.5 ? <Busy /> : t < 3.4 ? <Busy paused stop={ease(t, 3.1, 3.3)} /> : <Field text="Stopped." mark={<Done stopped />} />}</Pill>,
    art: (t) => <><Sheet k={1 + Math.min(t, 1.5) * 1.1} />{t < 4.4 && <Hand t={t} path={[[0.2, 200, 120], [1.3, 339, -42], [3, 374, -42]]} press={[1.45, 3.2]} />}</>,
  },
]

const PLAY = 3.2
/** What it can do with your apps. */
export const apps: Piece[] = [
  {
    name: "Open anything", line: "Apps, sites and pages, by name.", say: "Open Safari, then the weather.", length: PLAY,
    pill: (t) => <Pill>{t < 2 ? <Busy note="Open Safari, then the weather" /> : <Field text="Opened Weather." mark={<Done />} />}</Pill>,
    art: (t) => { const k = ease(t, 0.75, 1.15), w = ease(t, 1.5, 1.8); return <><Win className="inset-x-6 top-0 h-[160px]" style={{ opacity: k, transform: `translateY(${(1 - k) * 60}px) scale(${0.7 + 0.3 * k})` }} title={<span className="ml-2 w-[190px] rounded-[8px] bg-ink/[0.06] px-3 py-1 text-[12px] font-normal text-ink/70">{w > 0.5 ? "practice/weather" : "Favourites"}</span>}><div className="relative p-5"><div style={{ opacity: 1 - w }} className="absolute flex gap-6">{["maps", "photos", "notes"].map((i) => app(i, 48))}</div><div style={{ opacity: w }}><b className="text-[34px] font-semibold tracking-[-0.03em]">19°</b><p className="text-[14px] text-ink/75">Saturday. Dry, with a light wind.</p></div></div></Win>
      <div className="dock absolute inset-x-0 bottom-0 mx-auto flex w-fit gap-2 rounded-[18px] p-1.5">{["notes", "messages", "safari", "calendar", "music"].map((i) => app(i, 42, i === "safari" ? { transform: `scale(${1 - 0.14 * ease(t, 0.62, 0.7) * (1 - ease(t, 0.75, 1))})` } : undefined))}</div><Hand t={t} path={[[0, 300, 120], [0.6, 199, 206]]} press={[0.7]} /></> },
  },
  {
    name: "Fill things in", line: "It clicks, types and moves between boxes.", say: "Book the table for four on Friday.", length: PLAY,
    pill: (t) => <Pill>{t < 2.6 ? <Busy note="Book a table for four on Friday" /> : <><Head mark={<Asking />} title="Needs approval" /><div inert><Ask yes="Allow" onAnswer={() => {}}>Book in Safari?</Ask></div></>}</Pill>,
    art: (t) => <><Win title="Book a table">{[["Name", "Alex", 0.4, 0.8], ["Day", "Friday, 7 pm", 1.1, 1.6], ["People", "4", 1.9, 2.1]].map(([l, v, a, b], i) => <div key={l} className="mx-5 mt-3.5 flex items-center gap-3 text-[14px]"><span className="w-16 text-ink/70">{l}</span><span className="h-9 flex-1 rounded-[8px] bg-ink/[0.06] px-3 py-1.5" style={aim(ease(t, (a as number) - 0.15, a as number) * (1 - ease(t, b as number, (b as number) + 0.2)))}>{typed(v as string, t, a as number, b as number)}</span></div>)}<i className="absolute bottom-3.5 right-5 h-8 w-[84px] rounded-[8px] bg-blue text-center text-[13px] font-semibold not-italic leading-8 text-white">Book</i></Win><Hand t={t} path={[[0, 330, 20], [0.4, 150, 71], [1.1, 210, 120], [1.9, 140, 170], [2.6, 330, 206]]} press={[0.4, 1.1, 1.9]} /></>,
  },
  {
    name: "Look things up", line: "It answers in the pill and says where it looked.", say: "Find a quiet walk near a station.", length: PLAY,
    pill: (t) => <Pill>{t < 1 ? <Busy note="Find a quiet walk near a station" /> : <Reply ask asked="Find a quiet walk near a station">The River loop starts at the station and takes about an hour. That’s from Walks. Shall I open it?</Reply>}</Pill>,
    art: (t) => <div className="absolute inset-x-0 top-0 h-[230px] overflow-hidden rounded-[14px] bg-[#e4f1e2]"><svg viewBox="0 0 400 230" className="size-full" fill="none"><path d="M-10 170C70 120 110 210 200 160S330 60 420 90V240H-10Z" fill="#a9d4f5" /><path d="M0 60L160 0M60 240L330 -10M230 240L400 150" stroke="#fff" strokeWidth={9} /><path d="M96 112C140 84 176 126 222 108S318 34 336 62 270 128 232 134 130 156 96 112Z" stroke="#0b6bf2" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ease(t, 1, 2.6)} /><circle cx={96} cy={112} r={9} fill="#fff" stroke="#0b6bf2" strokeWidth={5} /></svg><b className="absolute left-[52px] top-[74px] rounded-full bg-white px-2.5 py-0.5 text-[12.5px] font-semibold">Station</b></div>,
  },
  {
    name: "Show you where", line: "It rings the right button and leaves the click to you.", say: "Where do I add a picture?", length: PLAY,
    pill: (t) => <Pill>{t < 0.9 ? <Busy note="Where do I add a picture?" /> : <Field text="Here. This one adds a picture." mark={<Done />} />}</Pill>,
    art: (t) => <Win title="Letter" tools={<><Bold size={15} /><Italic size={15} /><List size={16} /><span className="grid size-8 place-items-center rounded-[9px] text-ink" style={{ boxShadow: `0 0 0 2.5px rgb(11 107 242 / ${ease(t, 1, 1.25)}), 0 0 0 ${2.5 + 7 * ((t * 1.1) % 1)}px rgb(11 107 242 / ${ease(t, 1, 1.25) * 0.35 * (1 - ((t * 1.1) % 1))})` }}><Picture size={17} /></span><Share size={15} /></>}><div className="p-5 text-[15px] leading-relaxed"><b className="text-[20px] font-semibold tracking-[-0.02em]">Weekend away</b><p className="mt-1.5">Let’s leave on Saturday morning, before the traffic. I’ll bring the big tent and the good coffee.</p></div></Win>,
  },
  {
    name: "Draw it", line: "It holds the pen in Freeform until you say stop.", say: "Draw a castle until I stop you.", length: PLAY,
    pill: () => <Pill><Busy note="Draw a castle until I stop you" /></Pill>,
    art: (t) => { const { out, tip } = inkAt(0.12 + 0.88 * clamp(t / 2.9)); return <Win title="Freeform"><svg viewBox="0 0 100 100" className="absolute left-[106px] top-[40px] size-[184px]" fill="none" stroke="#0b6bf2" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{out.map((d, i) => <path key={i} d={d} />)}</svg><i className="absolute left-0 top-0" style={{ transform: `translate(${106 + tip[0] * 1.84}px,${40 + tip[1] * 1.84}px)` }}><Cursor /></i></Win> },
  },
  {
    name: "Tidy your files", line: "Rename, sort and save them. It never replaces one by accident.", say: "Rename this and put it in Trip.", length: PLAY,
    pill: (t) => <Pill>{t < 2.4 ? <Busy note="Rename this and put it in Trip" /> : <Field text="Moved Packing list to Trip." mark={<Done />} />}</Pill>,
    art: (t) => { const k = ease(t, 1.5, 2.2); return <><Win title="Documents"><div className="relative h-[190px] text-[13px] font-medium"><span className="absolute left-[270px] top-[52px] grid w-24 justify-items-center gap-2" style={{ transform: `scale(${1 + 0.08 * ease(t, 1.9, 2.1) * (1 - ease(t, 2.2, 2.5))})` }}><i className="folder" />Trip</span><span className="absolute left-[52px] top-[52px] grid w-28 justify-items-center gap-2" style={{ transform: `translate(${k * 210}px,${-k * 4 - Math.sin(k * Math.PI) * 26}px) scale(${1 - k * 0.6})`, opacity: 1 - ease(t, 2.1, 2.3) }}><FileText size={54} strokeWidth={1.2} className="text-blue" fill="#fff" /><span className="rounded-[5px] px-1.5" style={{ background: `rgb(11 107 242 / ${0.18 * ease(t, 0.3, 0.45) * (1 - ease(t, 1.3, 1.5))})` }}>{t < 0.45 ? "notes 2.txt" : typed("Packing list", t, 0.45, 1.2) || " "}</span></span></div></Win><Hand t={t} path={[[0, 260, 60], [0.35, 110, 112], [1.4, 110, 112], [2.2, 318, 104]]} press={[0.35]} /></> },
  },
]

/** How it fits around you. */
export const life: Piece[] = [
  {
    name: "Talk, hands free", line: "Start a call and speak. It skips the TV, and answers in writing.", say: "Turn the music down a little.", length: PLAY,
    pill: (t) => <Pill><Call busy={t > 1.5 && t < 2.4} said={t < 2.4 ? `“${typed("Turn the music down a little", t, 0.1, 1.4)}”` : undefined} />{t > 2.4 && <p className="px-4 pb-3.5 pt-0.5 text-[17px]">Turned it down.</p>}</Pill>,
    art: (t) => { const v = 78 - 38 * ease(t, 1.6, 2.3); return <Win title="Music" className="inset-x-6 top-4 h-[170px]"><div className="flex items-center gap-4 p-5 pb-3"><i className="size-16 rounded-[12px] bg-[linear-gradient(135deg,#a9e6da,#2f9fd8)]" /><span><b className="text-[16px] font-semibold">Long Way Round</b><br /><span className="text-[13px] text-ink/70">Pale Harbour</span></span></div><div className="mx-5 h-1.5 rounded-full bg-ink/10"><i className="relative block h-full rounded-full bg-blue" style={{ width: `${v}%` }}><i className="absolute -right-2.5 -top-[7px] size-5 rounded-full border border-ink/15 bg-white" /></i></div></Win> },
  },
  {
    name: "Write what you say", line: "Dictate into any box, commas and all.", say: "Hi Tom, Sunday works for us.", length: PLAY,
    pill: () => <Pill><Head mark={<Bars on />} title="Dictating"><CallKeys time="0:09" /></Head></Pill>,
    art: (t) => <Win title="New email"><div className="text-[14px]">{[["To", "Tom"], ["Subject", "Sunday"]].map(([a, b]) => <p key={a} className="mx-5 flex h-9 items-center gap-3 border-b border-ink/[0.07]"><span className="w-14 text-ink/70">{a}</span>{b}</p>)}<p className="px-5 pt-3 text-[15px] leading-relaxed">{typed("Hi Tom, Sunday works for us. Shall we say eleven, by the boathouse?", t, 0.1, 2.8)}<i className="ml-px inline-block h-[17px] w-[1.5px] translate-y-[3px] bg-blue" /></p></div></Win>,
  },
  {
    name: "Take on long jobs", line: "Leave it running. Pause it, then pick up where it was.", say: "Type in all of these receipts.", length: PLAY,
    pill: (t) => <Pill><Busy paused={t > 1.1 && t < 1.9} note={t > 1.1 && t < 1.9 ? undefined : "Type in all of these receipts"} /></Pill>,
    art: (t) => <Sheet k={2.2 + Math.min(t, 1.1) * 1.4 + Math.max(0, t - 1.9) * 1.7} />,
  },
  {
    name: "Remember things", line: "Tell it once. You can edit or remove anything it keeps.", say: "Remember that Maya is vegetarian.", length: PLAY,
    pill: (t) => <Pill>{t < 0.9 ? <Busy note="Remember that Maya is vegetarian" /> : <><div className="flex items-center gap-2 px-5 pt-3 text-[12px] font-medium text-ink/70"><span className="flex-1">Saved to memory</span><b className="font-semibold text-signal">Undo</b><X size={11} strokeWidth={3} className="mx-1.5" /></div><Field text="I’ll remember that." mark={<Done />} /></>}</Pill>,
    art: (t) => <Win title="Memory"><div className="px-5 pt-1">{[["Maya is vegetarian", "Everywhere · Note"], ["Keep answers short", "Everywhere · Note"], ["Open Calendar and play music", "Say “Run Morning” · Shortcut"]].map(([a, b], i) => { const k = i ? 1 : ease(t, 1, 1.4); return <div key={a} className="overflow-hidden border-b border-ink/[0.07]" style={{ height: 58 * k, opacity: k }}><p className="pt-2.5 text-[14px] font-medium">{a}</p><p className="text-[12px] text-ink/70">{b}</p></div> })}</div></Win>,
  },
  {
    name: "Run your shortcuts", line: "Name a few steps, then say the name.", say: "Run Morning.", length: PLAY,
    pill: (t) => <Pill>{t < 2.3 ? <Busy note="Run Morning" /> : <Field text="Ran Morning." mark={<Done />} />}</Pill>,
    art: (t) => { const a = ease(t, 0.5, 0.95), b = ease(t, 1.3, 1.75); return <><Win title="Today" className="left-0 top-0 h-[196px] w-[250px]" style={{ opacity: a, transform: `translateY(${(1 - a) * 26}px) scale(${0.92 + 0.08 * a})` }}><div className="space-y-2 p-3.5 text-[13px] font-semibold text-[#0a3f8f]">{["Dentist, 10 am", "Lunch with Tom, 12 pm"].map((e) => <p key={e} className="rounded-[8px] bg-[#d5e7ff] px-3 py-2.5">{e}</p>)}</div></Win><Win title="Music" className="bottom-0 right-0 z-10 h-[132px] w-[236px]" style={{ opacity: b, transform: `translateY(${(1 - b) * 26}px) scale(${0.92 + 0.08 * b})` }}><div className="flex items-center gap-3 p-4"><i className="size-14 rounded-[11px] bg-[linear-gradient(135deg,#ffd9a8,#ff9d7c)]" /><span className="text-[14px]"><b className="font-semibold">Slow Morning</b><br /><span className="text-[12.5px] text-ink/70">Playing</span></span><Bars on={t > 1.8} color="bg-blue" /></div></Win></> },
  },
  {
    name: "Keep an eye out", line: "It can watch a file, or leave a note on your screen.", say: "Tell me when the plan changes.", length: PLAY,
    pill: (t) => <Pill>{t < 1.5 ? <Field text="Watching Trip plan.txt" mark={<Done />} /> : <Reply>Trip plan.txt has changed. Tom added “Leave at eight”.</Reply>}</Pill>,
    art: (t) => <><Win title="Trip plan.txt" className="inset-x-0 top-0 h-[196px]"><div className="p-5 text-[15px] leading-[1.9]"><p>Pack on Friday night.</p><p style={{ opacity: ease(t, 1, 1.4), background: `rgb(11 107 242 / ${0.13 * (1 - ease(t, 2.4, 3))})` }} className="-mx-1.5 rounded-[6px] px-1.5">Leave at eight.</p><p>Lunch by the lake.</p></div></Win><div className="app absolute bottom-0 right-4 rounded-[14px] px-4 py-3 text-[14px] font-medium" style={{ opacity: ease(t, 2, 2.3), transform: `translateY(${(1 - ease(t, 2, 2.4)) * 14}px)` }}>Remember the oven</div></>,
  },
]
