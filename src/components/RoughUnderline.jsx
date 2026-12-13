import { useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

const paths = [
  'M2 13 C16 10 25 14 39 11 C52 8 63 14 76 11 C85 9 92 9 98 10',
  'M98 11 C85 8 74 13 61 10 C48 7 37 14 24 11 C15 9 8 9 2 10',
]

function RoughUnderline({
  children,
  className = '',
  delay = 0,
  duration = 680,
  variant = 0,
}) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, amount: 0.6 })
  const prefersReducedMotion = useReducedMotion()
  const isVisible = isInView || prefersReducedMotion

  return (
    <span
      className={`rough-underline${isVisible ? ' rough-underline--visible' : ''}${className ? ` ${className}` : ''}`}
      ref={ref}
      style={{
        '--rough-underline-delay': `${delay}ms`,
        '--rough-underline-duration': `${duration}ms`,
      }}
    >
      <span className="rough-underline__text">{children}</span>
      <svg
        aria-hidden="true"
        className="rough-underline__svg"
        focusable="false"
        preserveAspectRatio="none"
        viewBox="0 0 100 20"
      >
        <path
          className="rough-underline__path"
          d={paths[Math.abs(variant) % paths.length]}
          pathLength="100"
        />
      </svg>
    </span>
  )
}

export default RoughUnderline
