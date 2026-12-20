'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const stages = [
  {
    id: 'discovery',
    n: '01',
    label: 'Discovery',
    title: 'A shopper question',
    body: '“What’s a good family SUV for Cleveland winters?”',
  },
  {
    id: 'action',
    n: '02',
    label: 'Action',
    title: 'Finding the Right SUV for Winter Driving',
    body: 'The shopper moves from that question toward matching all-wheel-drive inventory.',
  },
  {
    id: 'evidence',
    n: '03',
    label: 'Evidence',
    title: 'What the visit can show',
    lines: ['Research page viewed', 'Inventory clicked', 'Vehicle details viewed'],
  },
] as const

export function AgencyJourney() {
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const heldRef = useRef(false)
  const skipMotionRef = useRef(true)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const timers = [
      window.setTimeout(() => {
        if (!heldRef.current) setActive(1)
      }, 1800),
      window.setTimeout(() => {
        if (!heldRef.current) setActive(2)
      }, 3600),
      window.setTimeout(() => {
        if (!heldRef.current) setActive(0)
      }, 5600),
    ]

    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [])

  useGSAP(
    () => {
      const panel = panelRef.current
      if (!panel) return
      if (skipMotionRef.current) {
        skipMotionRef.current = false
        return
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

      gsap.fromTo(
        panel,
        { y: 8, autoAlpha: 0.35 },
        { y: 0, autoAlpha: 1, duration: 0.38, ease: 'power2.out', overwrite: 'auto' },
      )
    },
    { dependencies: [active], scope: rootRef },
  )

  const stage = stages[active] ?? stages[0]

  return (
    <div ref={rootRef} className="agency-journey">
      <p className="agency-journey-kicker">Illustrative shopper journey</p>
      <div className="agency-journey-stages" role="tablist" aria-label="Illustrative shopper journey stages">
        {stages.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`journey-tab-${item.id}`}
            aria-selected={index === active}
            aria-controls="journey-panel"
            className={index === active ? 'is-active' : undefined}
            onClick={() => {
              heldRef.current = true
              setActive(index)
            }}
          >
            <span>{item.n}</span>
            {item.label}
          </button>
        ))}
      </div>
      <div
        ref={panelRef}
        id="journey-panel"
        role="tabpanel"
        aria-labelledby={`journey-tab-${stage.id}`}
        className="agency-journey-panel"
      >
        <p className="agency-journey-label">{stage.label}</p>
        <p className="agency-journey-title">{stage.title}</p>
        {'lines' in stage ? (
          <ul className="agency-journey-evidence">
            {stage.lines.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="agency-journey-body">{stage.body}</p>
        )}
      </div>
      <p className="agency-journey-note">
        An illustration of one path from a question to a measured visit. Not a customer record, and
        not attribution for an individual AI search.
      </p>
    </div>
  )
}
