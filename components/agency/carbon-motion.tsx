'use client'

import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { AnimateUIProvider } from '@animate-ui/react/provider'
import { Button } from '@animate-ui/react/primitives/buttons/button'
import { MotionConfig } from 'motion/react'

export const carbon = {
  press: 0.98,
  quick: 0.16,
  change: 0.24,
  ease: [0.22, 1, 0.36, 1] as const,
  story: { question: 0, answer: 0.45, source: 2.05, rule: 2.85, vehicle: 3.28, interest: 3.78, end: 4.42 },
} as const

// Mount once around the agency surface. Server-rendered children stay server-rendered.
export function CarbonMotion({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: carbon.quick, ease: carbon.ease }}>
      <AnimateUIProvider reducedMotion="user" tempo={1}>
        {children}
      </AnimateUIProvider>
    </MotionConfig>
  )
}

// Render the anchor inside this client boundary. Animate UI Slot drops RSC children after hydration.
export function CarbonLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <Button asChild hoverScale={1} tapScale={carbon.press}>
      <a {...props}>{children}</a>
    </Button>
  )
}
