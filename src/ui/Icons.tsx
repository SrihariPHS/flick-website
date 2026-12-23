import { useId } from "react"

/* The pill's own symbols, solid like the app's. Each one sits in the middle of a 24 by 24 square. */
type Size = { size?: number }
const at = (size: number) => ({ width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": true, className: "block shrink-0" }) as const
const line = { stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const

const MicShape = () => <><rect x={8.25} y={2} width={7.5} height={12.5} rx={3.75} fill="currentColor" /><path d="M5 11v.5a7 7 0 0 0 14 0V11M12 18.5V22M8.75 22h6.5" {...line} /></>
export const MicIcon = ({ size = 18 }: Size) => <svg {...at(size)}><MicShape /></svg>
export function MicOffIcon({ size = 18 }: Size) {
  const id = useId()
  return (
    <svg {...at(size)}>
      <mask id={id} maskUnits="userSpaceOnUse" x={0} y={0} width={24} height={24}><path d="M0 0h24v24H0z" fill="#fff" /><path d="M3.5 3.5l17 17" stroke="#000" strokeWidth={6} strokeLinecap="round" /></mask>
      <g mask={`url(#${id})`}><MicShape /></g><path d="M3.5 3.5l17 17" {...line} strokeWidth={2.2} />
    </svg>
  )
}
/** A receiver put down. */
export const HangUpIcon = ({ size = 20 }: Size) => <svg {...at(size)}><path d="M12 8.2c-4 0-7.4 1.1-9.4 3-.9.9-1.1 2.200-.8 3.500l.2.9c.2.8 1 1.300 1.800 1.100l3-.7c.7-.2 1.200-.8 1.200-1.500v-1.700c1.200-.4 2.600-.6 4-.6s2.800.2 4 .6v1.700c0 .7.5 1.300 1.200 1.500l3 .7c.8.2 1.600-.3 1.800-1.100l.2-.9c.3-1.300.1-2.600-.8-3.500-2-1.900-5.400-3-9.400-3Z" fill="currentColor" /></svg>
export const SendIcon = ({ size = 18 }: Size) => <svg {...at(size)}><path d="M12 19.500V4.500M5.500 11 12 4.500l6.500 6.500" {...line} strokeWidth={2.7} /></svg>
export const StopIcon = ({ size = 18 }: Size) => <svg {...at(size)}><rect x={5} y={5} width={14} height={14} rx={3.200} fill="currentColor" /></svg>
export const PauseIcon = ({ size = 18 }: Size) => <svg {...at(size)}><rect x={5.500} y={4.500} width={4.600} height={15} rx={1.700} fill="currentColor" /><rect x={13.900} y={4.500} width={4.600} height={15} rx={1.700} fill="currentColor" /></svg>
export const PlayIcon = ({ size = 18 }: Size) => <svg {...at(size)}><path d="M7 5.600v12.800c0 1.200 1.300 1.900 2.300 1.300l10.200-6.400c1-.6 1-2 0-2.600L9.300 4.300C8.300 3.700 7 4.400 7 5.600Z" fill="currentColor" /></svg>
/** A raised hand: it is waiting for your yes. */
export const HandIcon = ({ size = 20 }: Size) => <svg {...at(size)}><path d="M7.700 12V6.200M11 11V3.800M14.300 11V4.800M17.600 12.500V7.700" {...line} strokeWidth={2.500} /><path d="M6.450 11h12.400v4.200c0 3.700-2.700 6.300-6.200 6.300-2.700 0-4.500-1.200-5.900-3.600l-3-5c-.4-.7-.2-1.500.4-1.900.7-.4 1.500-.2 2 .4l.3.400Z" fill="currentColor" /></svg>
