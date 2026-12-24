'use client'

import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

export function AgencyHeroShowroomMotion() {
  const markerRef = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const hero = markerRef.current?.closest('.agency-hero')
      if (!(hero instanceof HTMLElement)) return

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const paths = hero.querySelectorAll('.agency-hero-showroom-paths .is-flow')
      const sparks = hero.querySelectorAll('.agency-hero-showroom-paths .is-spark')
      const signal = hero.querySelector<SVGPathElement>('.agency-hero-showroom-paths .is-signal')
      const questions = hero.querySelectorAll('.agency-hero-showroom-q')
      const identity = hero.querySelector('.agency-hero-showroom-id')
      const studio = hero.querySelector('.agency-hero-showroom-studio')

      if (reduced) {
        gsap.set([paths, sparks, signal, questions, identity, studio], { clearProps: 'all' })
        return
      }

      if (signal) {
        const length = signal.getTotalLength()
        gsap.set(signal, { strokeDasharray: length, strokeDashoffset: length })
      }

      const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

      if (studio) {
        tl.fromTo(studio, { autoAlpha: 0.72 }, { autoAlpha: 1, duration: 0.9 }, 0.45)
      }

      if (paths.length) {
        tl.fromTo(paths, { autoAlpha: 0.18 }, { autoAlpha: 1, duration: 0.85, stagger: 0.08 }, 0.55)
      }

      if (sparks.length) {
        tl.fromTo(sparks, { autoAlpha: 0 }, { autoAlpha: 0.85, duration: 0.5, stagger: 0.06 }, 0.9)
      }

      if (questions.length) {
        tl.fromTo(
          questions,
          { autoAlpha: 0, y: 8 },
          { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.12 },
          1.55,
        )
      }

      if (signal) {
        tl.to(signal, { strokeDashoffset: 0, duration: 0.95, ease: 'power1.inOut' }, 2.5)
      }

      if (identity) {
        tl.fromTo(identity, { autoAlpha: 0.35 }, { autoAlpha: 1, duration: 0.55 }, 3.45)
      }

      const syncPlayback = () => {
        const rect = hero.getBoundingClientRect()
        const visible = rect.bottom > 0 && rect.top < window.innerHeight
        if (document.hidden || !visible) tl.pause()
        else tl.resume()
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
