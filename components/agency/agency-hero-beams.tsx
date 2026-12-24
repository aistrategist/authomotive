'use client'

import dynamic from 'next/dynamic'
import { useCallback, useEffect, useState } from 'react'

const Beams = dynamic(() => import('@/components/agency/beams/Beams').then((mod) => mod.Beams), {
  ssr: false,
})

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2'))
  } catch {
    return false
  }
}

export function AgencyHeroBeams() {
  const [ready, setReady] = useState(false)
  const [supported, setSupported] = useState(true)
  const [compact, setCompact] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [paused, setPaused] = useState(false)
  const [dpr, setDpr] = useState(1)

  useEffect(() => {
    setSupported(canUseWebGL())
    const compactMq = window.matchMedia('(max-width: 899px)')
    const reducedMq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => {
      setCompact(compactMq.matches)
      setReduced(reducedMq.matches)
      const weak = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
      setDpr(Math.min(window.devicePixelRatio || 1, compactMq.matches || weak ? 1.25 : 1.75))
    }
    sync()
    compactMq.addEventListener('change', sync)
    reducedMq.addEventListener('change', sync)
    setReady(true)
    return () => {
      compactMq.removeEventListener('change', sync)
      reducedMq.removeEventListener('change', sync)
    }
  }, [])

  const handleUnavailable = useCallback(() => {
    setSupported(false)
  }, [])

  const beamWidth = compact ? 52 : 74
  const quality = compact ? 0.55 : 0.78

  return (
    <div className="agency-hero-beams">
      <div className="agency-hero-beams-foundation" aria-hidden="true" />
      {ready && supported ? (
        <Beams
          className="agency-hero-beams-stage"
          color="#FF671C"
          backgroundColor="#07090D"
          beamWidth={beamWidth}
          rotation={-12}
          speed={reduced ? 0 : 0.38}
          waveLength={compact ? 320 : 420}
          depth={compact ? 0.16 : 0.24}
          sharpness={0.48}
          twist={0.16}
          fillLight={0.62}
          glow={0.18}
          brightness={compact ? 1.05 : 1.22}
          variation={2.4}
          grain={0.16}
          quality={quality}
          mouseInteraction={!compact && !reduced}
          mouseStrength={0.55}
          intro={false}
          fade={0}
          opacity={1}
          paused={paused || reduced}
          dpr={dpr}
          compact={compact}
          onUnavailable={handleUnavailable}
        />
      ) : null}
      <div className="agency-hero-beams-grade" aria-hidden="true" />
      {!reduced && supported ? (
        <button
          type="button"
          className="agency-hero-beams-pause"
          aria-pressed={paused}
          aria-label={paused ? 'Resume hero animation' : 'Pause hero animation'}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? 'Resume' : 'Pause'}
        </button>
      ) : null}
    </div>
  )
}
