'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export function AgencyHeroJourneyMotion() {
  const markerRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const hero = markerRef.current?.closest('.agency-hero')
      if (!(hero instanceof HTMLElement)) return

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const compact = window.matchMedia('(max-width: 899px)').matches
      const origin = hero.querySelector<SVGCircleElement>('.agency-hero-journey-overlay .is-origin')
      const trace = hero.querySelector<SVGPathElement>('.agency-hero-journey-overlay .is-trace')
      const query = hero.querySelector('.agency-hero-journey-overlay .is-query')
      const leader = hero.querySelector('.agency-hero-journey-overlay .is-leader')

      if (reduced) {
        gsap.set([origin, trace, query, leader], { clearProps: 'all' })
        return
      }

      if (hero.dataset.journeyPlayed === '1') {
        gsap.set(trace, { autoAlpha: 0 })
        gsap.set(origin, { autoAlpha: 0.28 })
        return
      }

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          hero.dataset.journeyPlayed = '1'
        },
      })

      if (origin) {
        gsap.set(origin, { autoAlpha: 0.2, scale: 0.72, transformOrigin: '50% 50%' })
        tl.to(origin, { autoAlpha: 0.95, scale: 1, duration: 0.55 }, 0.5)
        tl.to(origin, { autoAlpha: 0.28, duration: 0.7 }, 3.7)
      }

      if (query) {
        gsap.set(query, { autoAlpha: 0 })
        tl.to(query, { autoAlpha: 1, duration: 0.45 }, 0.62)
      }

      if (leader) {
        gsap.set(leader, { autoAlpha: 0 })
        tl.to(leader, { autoAlpha: 0.7, duration: 0.4 }, 0.7)
      }

      if (trace && !compact) {
        const length = trace.getTotalLength()
        const highlight = Math.max(42, length * 0.16)
        gsap.set(trace, {
          autoAlpha: 0,
          strokeDasharray: `${highlight} ${length}`,
          strokeDashoffset: length,
          strokeWidth: 1.35,
        })
        tl.to(trace, { autoAlpha: 0.9, duration: 0.28 }, 1.2)
        tl.to(
          trace,
          {
            strokeDashoffset: -highlight,
            strokeWidth: 3.1,
            duration: 2.3,
            ease: 'power1.inOut',
          },
          1.2,
        )
        tl.to(trace, { autoAlpha: 0, duration: 0.7 }, 3.5)
      }

      const syncPlayback = () => {
        const rect = hero.getBoundingClientRect()
        const visible = rect.bottom > 0 && rect.top < window.innerHeight
        if (document.hidden || !visible) tl.pause()
        else if (hero.dataset.journeyPlayed !== '1') tl.resume()
      }

      const observer = new IntersectionObserver(syncPlayback, { threshold: 0.08 })
      observer.observe(hero)
      document.addEventListener('visibilitychange', syncPlayback)

      return () => {
        observer.disconnect()
        document.removeEventListener('visibilitychange', syncPlayback)
        tl.kill()
      }
    },
    { scope: markerRef },
  )

  return <span ref={markerRef} hidden />
}
