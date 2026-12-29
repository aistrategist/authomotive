'use client'

import { useEffect, useState, type ReactNode } from 'react'
import { AgencyHeroBeams } from '@/components/agency/agency-hero-beams'
import { AgencyHeroDiscovery } from '@/components/agency/agency-hero-discovery'

export function AgencyHeroShell({ children }: { children: ReactNode }) {
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const onVis = () => setHidden(document.hidden)
    onVis()
    document.addEventListener('visibilitychange', onVis)
    const hero = document.getElementById('top')
    const observer = hero
      ? new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.12 })
      : null
    if (hero && observer) observer.observe(hero)
    return () => {
      mq.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', onVis)
      observer?.disconnect()
    }
  }, [])

  const motionPaused = paused || hidden || !inView

  return (
    <>
      <AgencyHeroBeams
        paused={motionPaused}
        reduced={reduced}
        onTogglePause={() => setPaused((value) => !value)}
      />
      <div className="agency-hero-inner">
        {children}
        <AgencyHeroDiscovery paused={motionPaused} />
      </div>
    </>
  )
}
