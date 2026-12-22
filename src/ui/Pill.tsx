import type { ReactNode } from "react"
import { CircleCheck, Hand, Mic, Pause, PhoneOff, Play, Square } from "lucide-react"
import { TextMorph } from "@/components/motion/text-morph"

/* The parts of Flick's pill, as the app draws them. */

export const Grip = () => <span aria-hidden className="absolute left-1/2 top-[3px] h-[3px] w-7 -translate-x-1/2 rounded-full bg-white/20" />

export const Beats = ({ on = true }: { on?: boolean }) => (
  <span aria-hidden className="flex w-6 shrink-0 justify-center gap-[2px]">
    {[0, 1, 2].map((i) => <i key={i} className={`size-[5px] rounded-full bg-mint ${on ? "beat" : ""}`} style={{ animationDelay: `${i * 0.17}s` }} />)}
  </span>
)
export const Bars = ({ on }: { on: boolean }) => (
  <span aria-hidden className="flex h-[18px] w-6 shrink-0 items-center justify-center gap-[2.5px]">
    {[8, 14, 18, 13, 8].map((h, i) => (
      <i key={i} className={`w-[2.5px] rounded-full bg-mint ${on ? "level" : ""}`} style={{ height: on ? h : 4, animationDelay: `${-i * 0.13}s` }} />
    ))}
  </span>
)
export const Done = () => <CircleCheck aria-hidden size={20} className="mx-0.5 shrink-0 text-mint" fill="currentColor" stroke="#141a23" strokeWidth={2.4} />
export const Asking = () => <Hand aria-hidden size={18} className="mx-[3px] shrink-0 text-mint" fill="currentColor" strokeWidth={1.4} />

export function Head({ mark, title, note, children }: { mark: ReactNode; title: string; note?: string; children?: ReactNode }) {
  return (
    <div className="flex h-12 items-center gap-2.5 pl-3.5 pr-2">
      {mark}
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[14px] font-semibold"><TextMorph>{title}</TextMorph></div>
        {note && <div className="truncate text-[12px] text-white/70">{note}</div>}
      </div>
      {children}
    </div>
  )
}
export const PauseKey = ({ paused, onClick }: { paused: boolean; onClick?: () => void }) => (
  <button type="button" className="key" onClick={onClick} aria-label={paused ? "Resume" : "Pause"}>
    {paused ? <Play size={14} fill="currentColor" strokeWidth={0} /> : <Pause size={14} fill="currentColor" strokeWidth={0} />}
  </button>
)
export const StopKey = ({ onClick, label = "Stop" }: { onClick?: () => void; label?: string }) => (
  <button type="button" className="key" onClick={onClick} aria-label={label}><Square size={12} fill="currentColor" strokeWidth={0} /></button>
)
/** The call's own buttons. In a film they are part of the picture. */
export const CallKeys = ({ time }: { time: string }) => (
  <span aria-hidden className="flex items-center gap-1">
    <span className="mr-2 text-[12px] font-medium tabular-nums text-white/70">{time}</span>
    <span className="key bg-white/10"><Mic size={14} fill="currentColor" strokeWidth={2} /></span>
    <span className="key !w-10 bg-[#ff453a]"><PhoneOff size={14} fill="currentColor" strokeWidth={2} /></span>
  </span>
)
export function Ask({ children, yes = "Always allow", onAnswer }: { children: ReactNode; yes?: string; onAnswer: (ok: boolean) => void }) {
  return (
    <div className="px-4 pb-3.5 pt-0.5">
      <p className="text-[15px] font-medium leading-snug">{children}</p>
      <div className="mt-3 flex justify-end gap-2">
        <button type="button" className="choice bg-white/12" onClick={() => onAnswer(false)}>Deny</button>
        <button type="button" className="choice bg-send" onClick={() => onAnswer(true)}>{yes}</button>
      </div>
    </div>
  )
}
