'use client'

import { ServiceCount } from './carbon-controls'

import { useEffect, useState, type ReactNode } from 'react'
import {
  SERVICE_HEADLINES,
  ServiceVisual,
  type ServiceId,
} from '@/components/agency/agency-service-visuals'

const SERVICE_IDS: ServiceId[] = ['01', '02', '03', '04', '05']

export function AgencyServicesShowcase({ children }: { children: ReactNode }) {
  const [active, setActive] = useState<ServiceId>('01')

  useEffect(() => {
    const root = document.getElementById('services')
    if (!root) return

    const items = SERVICE_IDS.map((id) => root.querySelector<HTMLElement>(`[data-service="${id}"]`)).filter(
      (item): item is HTMLElement => Boolean(item),
    )

    let frame = 0

    const pickActive = () => {
      const focusY = window.innerHeight * 0.42
      let next: ServiceId = '01'
      let best = Number.POSITIVE_INFINITY

      for (const item of items) {
        const rect = item.getBoundingClientRect()
        if (rect.bottom < 96 || rect.top > window.innerHeight - 64) continue
        const distance = Math.abs(rect.top + rect.height / 2 - focusY)
        if (distance < best) {
          best = distance
          next = item.dataset.service as ServiceId
        }
      }

      setActive((current) => (current === next ? current : next))
    }

    const schedule = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        pickActive()
      })
    }

    const observer = new IntersectionObserver(schedule, {
      root: null,
      rootMargin: '-32% 0px -38% 0px',
      threshold: [0, 0.2, 0.45, 0.7, 1],
    })

    items.forEach((item) => observer.observe(item))
    pickActive()

    const onFocus = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof HTMLElement)) return
      const item = target.closest<HTMLElement>('[data-service]')
      const id = item?.dataset.service
      if (id === '01' || id === '02' || id === '03' || id === '04' || id === '05') {
        setActive(id)
      }
    }

    root.addEventListener('focusin', onFocus)
    window.addEventListener('resize', schedule)
    window.addEventListener('scroll', schedule, { passive: true })

    return () => {
      observer.disconnect()
      root.removeEventListener('focusin', onFocus)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('scroll', schedule)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="agency-services-inner" data-active={active}>
      <div className="agency-services-lead">
        <header className="agency-services-intro">
          <p className="agency-services-eyebrow">
            <span>What we deliver</span>
            <ServiceCount active={active} />
          </p>
          <h2 id="services-heading" className="agency-sr-only">
            What we deliver
          </h2>
          <div className="agency-services-headlines" aria-hidden="true">
            {SERVICE_IDS.map((id) => (
              <p key={id} className={`agency-services-headline${active === id ? ' is-active' : ''}`}>
                <span>{SERVICE_HEADLINES[id][0]}</span>
                <em>{SERVICE_HEADLINES[id][1]}</em>
              </p>
            ))}
          </div>
        </header>
        <div className="agency-services-stage" aria-hidden="true">
          {SERVICE_IDS.map((id) => (
            <div key={id} className={`agency-services-stage-panel${active === id ? ' is-active' : ''}`}>
              <ServiceVisual id={id} />
            </div>
          ))}
        </div>
      </div>
      {children}
    </div>
  )
}
