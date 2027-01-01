import type { ReactNode } from "react"
import { ChevronUp, CircleCheck, CircleHelp, CircleStop, MessageCircle } from "lucide-react"
import { HandIcon, HangUpIcon, MicIcon, PauseIcon, PlayIcon, StopIcon } from "@/ui/Icons"
import { TextMorph } from "@/components/motion/text-morph"
import { Button } from "@/components/motion/button/base"

/* Flick's pill, part by part, at the app's own sizes and colours (Pill.swift, Activity.swift). */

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
export const Done = ({ stopped }: { stopped?: boolean }) => <span className="grid size-6 shrink-0 place-items-center">{stopped ? <CircleStop aria-hidden size={19} className="text-ink/55" strokeWidth={2.4} /> : <CircleCheck aria-hidden size={19} className={mark} fill="currentColor" stroke="#1d2630" strokeWidth={2.5} />}</span>
/** It said something, or is waiting for you to. */
export const Told = ({ ask }: { ask?: boolean }) => <span className="grid size-6 shrink-0 place-items-center">{ask ? <CircleHelp aria-hidden size={19} className={mark} strokeWidth={2.4} /> : <MessageCircle aria-hidden size={17} className={mark} fill="currentColor" strokeWidth={1} />}</span>
export const Asking = () => <span className="grid size-6 shrink-0 place-items-center"><span className={mark}><HandIcon size={20} /></span></span>
export const Held = () => <span className="grid size-6 shrink-0 place-items-center"><span className={mark}><PauseIcon size={18} /></span></span>

export function Head({ mark, title, note, children }: { mark: ReactNode; title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex h-[42px] items-center gap-2.5 pl-3.5 pr-2">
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
  <Button variant="bare" size="bare" className="key" onClick={onClick} aria-expanded={!folded} aria-label={folded ? "Show reply" : "Hide reply"}><ChevronUp size={16} strokeWidth={2.6} className="transition-transform duration-500" style={{ transform: folded ? "rotate(180deg)" : undefined }} /></Button>
)
export const PauseKey = ({ paused, onClick }: { paused: boolean; onClick?: () => void }) => (
  <Button variant="bare" size="bare" className="key" onClick={onClick} aria-label={paused ? "Resume" : "Pause"}>
    {paused ? <PlayIcon size={16} /> : <PauseIcon size={16} />}
  </Button>
)
export const StopKey = ({ onClick, label = "Stop" }: { onClick?: () => void; label?: string }) => (
  <Button variant="bare" size="bare" className="key" onClick={onClick} aria-label={label}><StopIcon size={16} /></Button>
)
/** The call's own buttons. In a film they are part of the picture. */
export const CallKeys = ({ time, working }: { time: string; working?: boolean }) => (
  <span aria-hidden className="flex items-center gap-1">
    <span className="mr-1.5 text-[12px] font-medium tabular-nums text-ink/70">{time}</span>
    {working && <span className="key"><StopIcon size={16} /></span>}
    <span className="key bg-signal/17"><MicIcon size={16} /></span>
    <span className="key !w-10 bg-[#ff383c] text-white"><HangUpIcon size={20} /></span>
  </span>
)
export function Ask({ children, yes = "Always allow", onAnswer }: { children: ReactNode; yes?: string; onAnswer: (ok: boolean) => void }) {
  return (
    <div className="px-4 pb-3.5 pt-0.5">
      <p className="text-[15px] font-medium leading-[1.35]">{children}</p>
      <div className="mt-3 flex justify-end gap-2">
        <Button variant="bare" size="bare" className="choice bg-signal/[0.19]" onClick={() => onAnswer(false)}>Deny</Button>
        <Button variant="bare" size="bare" className="choice tint" onClick={() => onAnswer(true)}>{yes}</Button>
      </div>
    </div>
  )
}
