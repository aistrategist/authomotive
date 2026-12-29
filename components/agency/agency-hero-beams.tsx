'use client'

import { Button } from '@animate-ui/react/primitives/buttons/button'
import { carbon } from './carbon-motion'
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

export function AgencyHeroBeams({
  paused = false,
  reduced = false,
  onTogglePause,
}: {
  paused?: boolean
  reduced?: boolean
  onTogglePause?: () => void
}) {
  const [ready, setReady] = useState(false)
  const [supported, setSupported] = useState(true)
  const [compact, setCompact] = useState(false)
  const [dpr, setDpr] = useState(1)

  useEffect(() => {
    setSupported(canUseWebGL())
    const compactMq = window.matchMedia('(max-width: 899px)')
    const sync = () => {
      setCompact(compactMq.matches)
      const weak = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4
      setDpr(Math.min(window.devicePixelRatio || 1, compactMq.matches || weak ? 1.25 : 1.75))
    }
    sync()
    compactMq.addEventListener('change', sync)
    setReady(true)
    return () => compactMq.removeEventListener('change', sync)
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
          speed={reduced ? 0 : 0.92}
          waveLength={compact ? 320 : 420}
          depth={compact ? 0.3 : 0.48}
          sharpness={0.54}
          twist={0.34}
          fillLight={0.7}
          glow={0.26}
          brightness={compact ? 1.12 : 1.3}
          variation={2.4}
          grain={0.16}
          quality={quality}
          mouseInteraction={!compact && !reduced}
          mouseStrength={1}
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
      {!reduced && ready ? (
        <Button
          hoverScale={1}
          tapScale={carbon.press}
          type="button"
          className="agency-hero-beams-pause"
          aria-pressed={paused}
          aria-label={paused ? 'Resume hero animation' : 'Pause hero animation'}
          onClick={onTogglePause}
        >
          {paused ? 'Resume' : 'Pause'}
        </Button>
      ) : null}
    </div>
  )
}
