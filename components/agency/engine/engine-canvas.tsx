'use client'

import { useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'
import { EngineScene } from './engine-scene'

function canUseWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

export function EngineCanvas() {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const scrollFade = useRef(1)
  const [ready, setReady] = useState(false)
  const [supported, setSupported] = useState(true)
  const [compact, setCompact] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(true)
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

  useEffect(() => {
    const host = hostRef.current
    const hero = host?.closest('.agency-hero')
    if (!(hero instanceof HTMLElement)) return

    const onPointer = (event: PointerEvent) => {
      const rect = hero.getBoundingClientRect()
      pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.current.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
    }
    const onLeave = () => {
      pointer.current.x = 0
      pointer.current.y = 0
    }
    const onScroll = () => {
      const rect = hero.getBoundingClientRect()
      const visibleRatio = Math.min(1, Math.max(0, rect.bottom / Math.max(rect.height, 1)))
      scrollFade.current = 0.35 + visibleRatio * 0.65
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting && entry.intersectionRatio > 0.08),
      { threshold: [0, 0.08, 0.2] },
    )
    const onVisibility = () => setVisible(!document.hidden && hero.getBoundingClientRect().bottom > 0)

    observer.observe(hero)
    hero.addEventListener('pointermove', onPointer)
    hero.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    onScroll()

    return () => {
      observer.disconnect()
      hero.removeEventListener('pointermove', onPointer)
      hero.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [ready])

  const active = visible && !paused
  const frameloop = !supported ? 'never' : reduced ? 'demand' : active ? 'always' : 'never'

  return (
    <div ref={hostRef} className="agency-hero-engine-stage">
      {!supported ? <div className="agency-hero-engine-fallback" aria-hidden="true" /> : null}
      {ready && supported ? (
        <Canvas
          dpr={dpr}
          frameloop={frameloop}
          gl={{
            antialias: !compact,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          camera={{ position: [0.12, 0.06, compact ? 5.6 : 4.85], fov: compact ? 36 : 30, near: 0.1, far: 30 }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault()
                setSupported(false)
              },
              { once: true },
            )
          }}
        >
          <EngineScene
            compact={compact}
            reduced={reduced}
            paused={paused || !visible}
            pointer={pointer}
            scrollFade={scrollFade}
          />
          {!compact && !reduced ? (
            <EffectComposer multisampling={0}>
              <Bloom luminanceThreshold={0.78} luminanceSmoothing={0.18} intensity={0.32} mipmapBlur />
            </EffectComposer>
          ) : null}
        </Canvas>
      ) : null}
      {!reduced && supported ? (
        <button
          type="button"
          className="agency-hero-engine-pause"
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
