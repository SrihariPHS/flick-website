import type { ReactNode } from "react"
import { ChevronUp, CircleCheck, CircleHelp, CircleStop, Hand, MessageCircle, Mic, Pause, PhoneOff, Play, Square } from "lucide-react"
import { TextMorph } from "@/components/motion/text-morph"

/* Flick's pill, part by part, at the app's own sizes and colours (Pill.swift, Activity.swift). */

export const Grip = () => <span aria-hidden className="absolute left-1/2 top-[3px] h-[3px] w-7 -translate-x-1/2 rounded-full bg-signal/[0.24]" />

export const Beats = ({ on = true }: { on?: boolean }) => (
  <span aria-hidden className="flex size-6 shrink-0 items-center justify-center gap-[2px]">
    {[0, 1, 2].map((i) => <i key={i} className={`size-[5px] rounded-full bg-signal ${on ? "beat" : ""}`} style={{ animationDelay: `${i * 0.17}s` }} />)}
  </span>
)
export const Bars = ({ on, color = "bg-signal" }: { on: boolean; color?: string }) => (
  <span aria-hidden className="flex size-6 shrink-0 items-center justify-center gap-[2.5px]">
    {[12, 18, 22, 17, 12].map((h, i) => (
      <i key={i} className={`w-[2.5px] rounded-full ${color} ${on ? "level" : ""}`} style={{ height: on ? h : 4, animationDelay: `${-i * 0.13}s` }} />
    ))}
  </span>
)
const mark = "mx-auto shrink-0 text-signal"
export const Done = ({ stopped }: { stopped?: boolean }) => <span className="grid size-6 shrink-0 place-items-center">{stopped ? <CircleStop aria-hidden size={19} className="text-ink/55" strokeWidth={2.4} /> : <CircleCheck aria-hidden size={19} className={mark} fill="currentColor" stroke="#fff" strokeWidth={2.5} />}</span>
/** It said something, or is waiting for you to. */
export const Told = ({ ask }: { ask?: boolean }) => <span className="grid size-6 shrink-0 place-items-center">{ask ? <CircleHelp aria-hidden size={19} className={mark} strokeWidth={2.4} /> : <MessageCircle aria-hidden size={17} className={mark} fill="currentColor" strokeWidth={1} />}</span>
export const Asking = () => <span className="grid size-6 shrink-0 place-items-center"><Hand aria-hidden size={17} className={mark} fill="currentColor" strokeWidth={1.4} /></span>
export const Held = () => <span className="grid size-6 shrink-0 place-items-center"><Pause aria-hidden size={16} className={mark} fill="currentColor" strokeWidth={0} /></span>

export function Head({ mark, title, note, children }: { mark: ReactNode; title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex h-12 items-center gap-2.5 pl-3.5 pr-2">
      {mark}
      <div className="min-w-0 flex-1 leading-[1.25]">
        <div className="truncate text-[14px] font-semibold"><TextMorph>{title}</TextMorph></div>
        {note && <div className="truncate text-[12px] text-ink/70">{note}</div>}
      </div>
      <div className="flex shrink-0 items-center gap-1">{children}</div>
    </div>
  )
}
export const Fold = ({ folded, onClick }: { folded: boolean; onClick: () => void }) => (
  <button type="button" className="key" onClick={onClick} aria-expanded={!folded} aria-label={folded ? "Show reply" : "Hide reply"}><ChevronUp size={16} strokeWidth={2.6} className="transition-transform duration-500" style={{ transform: folded ? "rotate(180deg)" : undefined }} /></button>
)
export const PauseKey = ({ paused, onClick }: { paused: boolean; onClick?: () => void }) => (
  <button type="button" className="key" onClick={onClick} aria-label={paused ? "Resume" : "Pause"}>
    {paused ? <Play size={14} fill="currentColor" strokeWidth={0} /> : <Pause size={15} fill="currentColor" strokeWidth={0} />}
  </button>
)
export const StopKey = ({ onClick, label = "Stop" }: { onClick?: () => void; label?: string }) => (
  <button type="button" className="key" onClick={onClick} aria-label={label}><Square size={12} fill="currentColor" strokeWidth={0} /></button>
)
/** The call's own buttons. In a film they are part of the picture. */
export const CallKeys = ({ time, working }: { time: string; working?: boolean }) => (
  <span aria-hidden className="flex items-center gap-1">
    <span className="mr-1.5 text-[12px] font-medium tabular-nums text-ink/70">{time}</span>
    {working && <span className="key"><Square size={12} fill="currentColor" strokeWidth={0} /></span>}
    <span className="key bg-signal/17"><Mic size={14} fill="currentColor" strokeWidth={2} /></span>
    <span className="key !w-10 bg-[#ff383c] text-white"><PhoneOff size={14} fill="currentColor" strokeWidth={2} /></span>
  </span>
)
export function Ask({ children, yes = "Always allow", onAnswer }: { children: ReactNode; yes?: string; onAnswer: (ok: boolean) => void }) {
  return (
    <div className="px-4 pb-3.5 pt-0.5">
      <p className="text-[15px] font-medium leading-[1.35]">{children}</p>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className="choice bg-signal/[0.19]" onClick={() => onAnswer(false)}>Deny</button>
        <button type="button" className="choice tint" onClick={() => onAnswer(true)}>{yes}</button>
      </div>
    </div>
  )
}
