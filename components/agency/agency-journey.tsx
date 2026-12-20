'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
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

function DiscoveryArt() {
  return (
    <svg className="agency-journey-art" viewBox="0 0 420 240" fill="none" aria-hidden="true">
      <rect x="28" y="36" width="364" height="168" rx="2" stroke="#B8C2C8" />
      <path d="M28 76h364" stroke="#B8C2C8" />
      <circle cx="52" cy="56" r="5" stroke="#1C2226" />
      <path d="M56 60.5 62 66" stroke="#1C2226" strokeWidth="1.4" />
      <rect x="78" y="50" width="196" height="12" rx="1" fill="#E6EAEC" />
      <text x="48" y="118" fill="#1C2226" fontSize="15" fontFamily="inherit">
        What’s a good family SUV
      </text>
      <text x="48" y="142" fill="#1C2226" fontSize="15" fontFamily="inherit">
        for Cleveland winters?
      </text>
      <path d="M48 168h118" stroke="#F47732" strokeWidth="1.5" />
      <circle cx="348" cy="168" r="16" stroke="#1C2226" />
      <path d="M348 156v8l6 4" stroke="#1C2226" strokeWidth="1.4" />
    </svg>
  )
}

function ActionArt() {
  return (
    <svg className="agency-journey-art" viewBox="0 0 420 240" fill="none" aria-hidden="true">
      <rect x="28" y="28" width="168" height="184" rx="2" stroke="#B8C2C8" />
      <path d="M48 56h88M48 76h128M48 96h104" stroke="#B8C2C8" />
      <rect x="48" y="124" width="128" height="64" stroke="#1C2226" />
      <path d="M64 168h28l10-16h46l12 16h16" stroke="#1C2226" strokeWidth="1.5" />
      <circle cx="86" cy="172" r="6" stroke="#1C2226" />
      <circle cx="150" cy="172" r="6" stroke="#1C2226" />
      <path d="M214 120h42" stroke="#F47732" strokeWidth="1.5" />
      <path d="M248 114l10 6-10 6" stroke="#F47732" strokeWidth="1.5" />
      <rect x="272" y="48" width="120" height="144" rx="2" stroke="#1C2226" />
      <path d="M292 84h80M292 104h64M292 124h72" stroke="#B8C2C8" />
      <path d="M292 156h36" stroke="#F47732" strokeWidth="1.5" />
      <text x="292" y="176" fill="#1C2226" fontSize="11" fontFamily="inherit">
        AWD inventory
      </text>
    </svg>
  )
}

function EvidenceArt() {
  return (
    <svg className="agency-journey-art" viewBox="0 0 420 240" fill="none" aria-hidden="true">
      <path d="M56 48v144" stroke="#B8C2C8" />
      <circle cx="56" cy="72" r="6" fill="#F47732" />
      <circle cx="56" cy="120" r="6" fill="#F47732" />
      <circle cx="56" cy="168" r="6" fill="#101416" />
      <path d="M78 72h214" stroke="#1C2226" />
      <path d="M78 120h186" stroke="#1C2226" />
      <path d="M78 168h158" stroke="#1C2226" />
      <text x="78" y="64" fill="#5C676E" fontSize="11" fontFamily="inherit">
        Research page viewed
      </text>
      <text x="78" y="112" fill="#5C676E" fontSize="11" fontFamily="inherit">
        Inventory clicked
      </text>
      <text x="78" y="160" fill="#5C676E" fontSize="11" fontFamily="inherit">
        Vehicle details viewed
      </text>
    </svg>
  )
}

const arts = [DiscoveryArt, ActionArt, EvidenceArt]

export function AgencyJourney() {
  const rootRef = useRef<HTMLElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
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
      const path = pathRef.current
      const panel = panelRef.current
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const progress = active / (stages.length - 1)

      if (path) {
        const length = path.getTotalLength()
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length * (1 - progress) })
        if (!reduced && !skipMotionRef.current) {
          gsap.to(path, { strokeDashoffset: length * (1 - progress), duration: 0.45, ease: 'power2.out' })
        }
      }

      if (skipMotionRef.current) {
        skipMotionRef.current = false
        return
      }
      if (!panel || reduced) return

      gsap.fromTo(
        panel,
        { y: 10, autoAlpha: 0.4 },
        { y: 0, autoAlpha: 1, duration: 0.38, ease: 'power2.out', overwrite: 'auto' },
      )
    },
    { dependencies: [active], scope: rootRef },
  )

  const select = (index: number) => {
    heldRef.current = true
    setActive(index)
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = stages.length - 1
    let next = index

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index === last ? 0 : index + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index === 0 ? last : index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = last
    else return

    event.preventDefault()
    select(next)
    tabRefs.current[next]?.focus()
  }

  const stage = stages[active] ?? stages[0]
  const Art = arts[active] ?? DiscoveryArt

  return (
    <section ref={rootRef} className="agency-journey" aria-labelledby="journey-heading">
      <div className="agency-journey-inner">
        <div className="agency-journey-intro">
          <p className="agency-journey-kicker" id="journey-heading">
            Illustrative shopper journey
          </p>
          <p className="agency-journey-context">
            An example path from a question to a measured visit. Not a customer record, and not
            attribution for an individual AI search.
          </p>
        </div>

        <div className="agency-journey-rail">
          <svg className="agency-journey-path" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 4h100" stroke="#D5DCE0" strokeWidth="0.6" />
            <path ref={pathRef} d="M0 4h100" stroke="#F47732" strokeWidth="0.6" />
          </svg>
          <div className="agency-journey-stages" role="tablist" aria-label="Illustrative shopper journey stages">
            {stages.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                type="button"
                role="tab"
                id={`journey-tab-${item.id}`}
                tabIndex={index === active ? 0 : -1}
                aria-selected={index === active}
                aria-controls="journey-panel"
                className={index === active ? 'is-active' : index < active ? 'is-complete' : undefined}
                onClick={() => select(index)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span>{item.n}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div
          ref={panelRef}
          id="journey-panel"
          role="tabpanel"
          aria-labelledby={`journey-tab-${stage.id}`}
          className="agency-journey-panel"
        >
          <div className="agency-journey-figure">
            <Art />
          </div>
          <div className="agency-journey-copy">
            <p className="agency-journey-label">
              {stage.n} {stage.label}
            </p>
            <h2 className="agency-journey-title">{stage.title}</h2>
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
        </div>
      </div>
    </section>
  )
}
