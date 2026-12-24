// Adapted from beui.dev/components/motion/expanding-arrow-button/expanding-arrow.
// Expand vertically inside the icon so the link label never moves or disappears.
import { motion, useReducedMotion } from 'motion/react'
import { EASE_OUT } from '@/lib/ease'
import { PressLink } from '@/components/easyui/press-button'

export function ExpandingArrowLink({ children, href }: { children: React.ReactNode; href: string }) {
  const reduce = useReducedMotion()
  return (
    <PressLink href={href} className="quiet">
      {children}
      <svg aria-hidden="true" width="20" height="24" viewBox="0 0 28 34" fill="currentColor">
        {[0.54, 1].map((opacity, index) => (
          <motion.g key={opacity}
            variants={{
              rest: { opacity: index, y: 7 },
              active: { opacity, y: index ? 13 : 1 },
            }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE_OUT }}
          >
            <circle cx="4" cy="5" r="2" />
            <circle cx="9" cy="10" r="2" />
            <circle cx="14" cy="15" r="2" />
            <circle cx="19" cy="10" r="2" />
            <circle cx="24" cy="5" r="2" />
          </motion.g>
        ))}
      </svg>
    </PressLink>
  )
}
