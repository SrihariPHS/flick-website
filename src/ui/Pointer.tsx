/** The Mac's own arrow, which is what Flick moves when it works in front of you. */
export const Cursor = ({ press = 0 }: { press?: number }) => (
  <svg aria-hidden width={22} height={31} viewBox="0 0 22 31" style={{ display: "block", overflow: "visible", margin: "-2px 0 0 -2px", transform: `scale(${1 - press * 0.12})`, transformOrigin: "2px 2px", transition: "transform .2s" }}>
    <path d="M2 2v22.2l5.3-5 3.4 8 3.9-1.7-3.3-7.7h7.4z" fill="#000" stroke="#fff" strokeWidth={1.7} strokeLinejoin="round" />
  </svg>
)
