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
      const lines = hero.querySelectorAll('.agency-hero h1 span')
      const copyBits = hero.querySelectorAll(
        '.agency-hero .agency-kicker, .agency-hero .agency-lede, .agency-hero .agency-actions, .agency-hero .agency-hero-note',
      )

      if (reduced) {
        gsap.set([photo, lines, copyBits], { clearProps: 'all' })
        return
      }

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

      if (photo) {
        tl.fromTo(
          photo,
          { scale: 1.045 },
          { scale: 1, duration: 1.45, ease: 'power1.out' },
          0,
        )
      }

      if (lines.length) {
        tl.fromTo(
          lines,
          { y: 16, autoAlpha: 0.72 },
          { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08 },
          0.12,
        )
      }

      if (copyBits.length) {
        tl.fromTo(
          copyBits,
          { y: 10, autoAlpha: 0.78 },
          { y: 0, autoAlpha: 1, duration: 0.55, stagger: 0.06 },
          0.38,
        )
      }
    },
    { scope: markerRef },
  )

  return <span ref={markerRef} hidden />
}
