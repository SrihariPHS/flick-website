import { MotionConfig } from 'motion/react'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { Asks, Foot, Start } from '@/page/End'
import { Five } from '@/page/Five'
import { Settle } from '@/page/Hold'
import { Nav } from '@/page/Nav'
import { Hero, Say } from '@/page/Open'
import { Proof, Safe } from '@/page/Safe'
import { Talk } from '@/page/Talk'
import { Learn, Try } from '@/page/Try'

/* One day, from first light to night. Flick does the clicking, so there is something to look at. */
export const App = () => (
  <MotionConfig transition={{ type: 'spring', duration: 0.7, bounce: 0 }}><SmoothScroll lerp={0.085} wheelMultiplier={0.8}>
    <a className="skip" href="#try">Skip to the practice computer</a>
    <Nav />
    <Settle />
    <main><Hero /><Say /><Talk /><Try /><Learn /><Five /><Safe /><Proof /><Start /><Asks /></main>
    <Foot />
  </SmoothScroll></MotionConfig>
)
