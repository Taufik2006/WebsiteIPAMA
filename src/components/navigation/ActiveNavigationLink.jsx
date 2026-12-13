import { motion, useReducedMotion } from 'motion/react'
import { NavLink } from 'react-router-dom'
import { navigationLinkClass } from './navigationData.js'

const liquidSpring = {
  type: 'spring',
  stiffness: 105,
  damping: 17.5,
  mass: 1.3,
}

export function ActiveNavigationBubble({ layoutId }) {
  const reduceMotion = useReducedMotion()

  return (
    <motion.span
      aria-hidden="true"
      className="navigation-link__active-bubble"
      initial={false}
      layout={!reduceMotion}
      layoutId={layoutId}
      transition={{
        layout: reduceMotion ? { duration: 0 } : liquidSpring,
      }}
    >
      <motion.span
        animate={
          reduceMotion
            ? { scaleX: 1, scaleY: 1 }
            : {
                scaleX: [1, 1.12, 0.97, 1],
                scaleY: [1, 0.94, 1.02, 1],
              }
        }
        className="navigation-link__active-bubble-surface"
        initial={false}
        transition={
          reduceMotion
            ? { duration: 0 }
            : liquidSpring
        }
      />
    </motion.span>
  )
}

function ActiveNavigationLink({ to, label, end, layoutId, onClick }) {
  return (
    <NavLink
      className={navigationLinkClass}
      end={end}
      onClick={onClick}
      to={to}
    >
      {({ isActive }) => (
        <>
          {isActive && <ActiveNavigationBubble layoutId={layoutId} />}
          <span className="navigation-link__label">{label}</span>
        </>
      )}
    </NavLink>
  )
}

export default ActiveNavigationLink
