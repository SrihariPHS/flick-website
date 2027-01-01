import { Tabs, TabsList, TabsTrigger } from "@/components/motion/tabs"
import { still } from "@/platform"

/** The app's spring for anything that glides to a new place. */
export const glide = still ? { duration: 0 } : { type: "spring" as const, visualDuration: 0.28, bounce: 0.1 }

/** A few choices in a row: beUI's tabs, in the icon's blue. */
export function Segments<T extends string>({ value, of, onChange, label, big, off }: { value: T; of: readonly T[]; onChange: (v: T) => void; label: string; big?: boolean; off?: boolean }) {
  return (
    <Tabs value={value} onValueChange={onChange} variant="segment" className={off ? "pointer-events-none opacity-45" : ""}>
      <TabsList aria-label={label} className={`bg-signal/[0.12] ${big ? "w-full p-1 *:flex-1" : "p-[3px]"}`}>
        {of.map((v) => <TabsTrigger key={v} value={v} disabled={off} className={`!text-ink ${big ? "min-h-11 w-full px-2 text-[14.5px] md:text-[15px]" : "min-h-7 px-3 py-0 text-[13px] max-md:min-h-9"}`}>{v}</TabsTrigger>)}
      </TabsList>
    </Tabs>
  )
}

/** A small pill that fills while something plays. `t` runs 0 to 1. */
export const Filling = ({ t, on, className = "" }: { t: number; on: boolean; className?: string }) => (
  <i aria-hidden className={`block h-[5px] overflow-hidden rounded-full bg-signal/25 transition-[width,opacity] duration-500 ${on ? "w-9 opacity-100" : "w-[5px] opacity-70"} ${className}`}><i className="block h-full origin-left rounded-full bg-blue" style={{ width: "100%", transform: `translateX(${(on ? t : 0) * 100 - 100}%)` }} /></i>
)
