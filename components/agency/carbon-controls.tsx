'use client'
import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { Collapsible } from '@animate-ui/react/primitives/base-ui/collapsible'
import { carbon } from './carbon-motion'

export function ServiceCount({ active }: { active: string }) {
  const reduce = useReducedMotion()
  return (
    <span className="agency-services-count c17-count">
      {active} / 05
      <span aria-hidden="true">
        <motion.span
          initial={false}
          animate={{ scaleX: Number(active) / 5 }}
          transition={{ duration: reduce ? 0 : carbon.change, ease: carbon.ease }}
        />
      </span>
    </span>
  )
}

export function ReviewNotes() {
  const [value, setValue] = useState('')
  const reduce = useReducedMotion()
  // Preserve notes in FormData even if the disclosure panel is unmounted during exit.
  return (
    <Collapsible.Root className="agency-notes">
      <Collapsible.Trigger className="agency-notes-toggle" type="button">
        Add more context (optional)
      </Collapsible.Trigger>
      <input type="hidden" name="notes" value={value} />
      <Collapsible.Panel
        id="review-notes-panel"
        keepMounted
        transition={{ duration: reduce ? 0 : carbon.change, ease: carbon.ease }}
      >
        <label htmlFor="review-notes">
          Additional details
          <textarea id="review-notes" rows={4} value={value} onChange={(e) => setValue(e.target.value)} />
        </label>
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
