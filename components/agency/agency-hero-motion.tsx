'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export function AgencyHeroMotion() {
  const markerRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const hero = markerRef.current?.closest('.agency-hero')
      if (!(hero instanceof HTMLElement)) return

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const photo = hero.querySelector('.agency-hero-media img')
      const lines = hero.querySelectorAll('.agency-hero h1 > span')
      const copyBits = hero.querySelectorAll(
        '.agency-hero .agency-kicker, .agency-hero .agency-lede, .agency-hero .agency-actions, .agency-hero .agency-hero-note',
      )

      if (reduced) {
        gsap.set([photo, lines, copyBits], { clearProps: 'all' })
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

      if (photo) {
        tl.fromTo(photo, { autoAlpha: 0.72 }, { autoAlpha: 1, duration: 0.9 }, 0)
      }

      if (lines.length) {
        tl.fromTo(
          lines,
          { y: 14, autoAlpha: 0.78 },
          { y: 0, autoAlpha: 1, duration: 0.62, stagger: 0.07 },
          0.08,
        )
      }

      if (copyBits.length) {
        tl.fromTo(
          copyBits,
          { y: 8, autoAlpha: 0.82 },
          { y: 0, autoAlpha: 1, duration: 0.5, stagger: 0.05 },
          0.28,
        )
      }
    },
    { scope: markerRef },
  )

  return <span ref={markerRef} hidden />
}
