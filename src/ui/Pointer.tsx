/** The pointer from Flick's icon. Its tip is at 0,0. */
export function Pointer({ size = 30, press = 0, className, fill = "#fff" }: { size?: number; press?: number; className?: string; fill?: string }) {
  return (
    <svg width={size} height={size * 1.42} viewBox="474 455 222 356" className={className} style={{ display: "block", overflow: "visible", transform: `translate(-6%,-2%) scale(${1 - press * 0.14})`, transformOrigin: "0 0", filter: "drop-shadow(0 3px 5px rgb(3 19 47 / .4))" }} aria-hidden>
      <path d="M475 487C474 459 501 449 521 468L681 620C701 639 692 660 667 663L623 668C615 669 611 672 614 679L647 755C666 801 598 830 578 784L546 707C543 700 540 699 534 705L500 735C480 753 456 740 458 713Z" fill={fill} stroke="#0b6bf2" strokeWidth={20} strokeLinejoin="round" />
    </svg>
  )
}

/** The six rays of the icon, thrown out once on a click. `k` runs 0 to 1. */
export function Rays({ k, size = 34 }: { k: number; size?: number }) {
  if (k <= 0 || k >= 1) return null
  const from = size * (0.35 + 0.65 * (1 - (1 - k) ** 3))
  return (
    <svg aria-hidden width={1} height={1} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: 1 - k * k }}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <line key={i} x1={from} x2={from + size * 0.45 * (1 - k)} y1={0} y2={0} transform={`rotate(${-i * 45})`} stroke="#0b6bf2" strokeWidth={size * 0.17} strokeLinecap="round" style={{ filter: "drop-shadow(0 1px 2px rgb(12 25 50/.2))" }} />
      ))}
    </svg>
  )
}

/** The Mac's own arrow, which is what Flick moves when it works in front of you. */
export const Cursor = ({ press = 0 }: { press?: number }) => (
  <svg aria-hidden width={22} height={31} viewBox="0 0 22 31" style={{ display: "block", overflow: "visible", margin: "-2px 0 0 -2px", transform: `scale(${1 - press * 0.12})`, transformOrigin: "2px 2px", transition: "transform .2s", filter: "drop-shadow(0 2px 3px rgb(0 0 0 / .35))" }}>
    <path d="M2 2v22.2l5.3-5 3.4 8 3.9-1.7-3.3-7.7h7.4z" fill="#000" stroke="#fff" strokeWidth={1.7} strokeLinejoin="round" />
  </svg>
)
