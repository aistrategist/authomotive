'use client'

import dynamic from 'next/dynamic'

const EngineCanvas = dynamic(() => import('./engine/engine-canvas').then((mod) => mod.EngineCanvas), {
  ssr: false,
})

export function AgencyHeroEngine() {
  return (
    <div className="agency-hero-engine">
      <div className="agency-hero-engine-foundation" aria-hidden="true" />
      <EngineCanvas />
      <div className="agency-hero-engine-grade" aria-hidden="true" />
    </div>
  )
}
