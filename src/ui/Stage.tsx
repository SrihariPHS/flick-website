import { useEffect, useRef, useState, type ReactNode } from "react"

/** A scene laid out at a fixed size and scaled to the room there is. */
export function Stage({ w, h, children, className = "" }: { w: number; h: number; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setK(e.contentRect.width / w))
    ro.observe(ref.current!)
    return () => ro.disconnect()
  }, [w])
  return (
    <div ref={ref} className={`deep3d relative ${className}`} style={{ aspectRatio: `${w}/${h}` }}>
      <div className="deep3d absolute left-0 top-0 origin-top-left" style={{ width: w, height: h, transform: `scale3d(${k},${k},${k})`, visibility: k ? undefined : "hidden" }}>{children}</div>
    </div>
  )
}
export const Lights = () => <span aria-hidden className="flex gap-2">{["#ff5f57", "#febc2e", "#28c840"].map((c) => <i key={c} className="size-3 rounded-full" style={{ background: c }} />)}</span>
