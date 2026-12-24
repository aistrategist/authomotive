'use client'

import { useState } from 'react'

const platforms = [
  'Dealer Inspire',
  'Dealer.com',
  'DealerOn',
  'Motive',
  'Google Analytics',
  'Google Tag Manager',
  'Google Search Console',
  'Google Business Profile',
  'ASC',
  'MNTN',
  'Microsoft Clarity',
  'Meta',
] as const

function PlatformList({ hidden = false }: { hidden?: boolean }) {
  return (
    <ul className="agency-intro-platforms" aria-hidden={hidden || undefined}>
      {platforms.map((platform) => (
        <li key={`${hidden ? 'dup-' : ''}${platform}`}>{platform}</li>
      ))}
    </ul>
  )
}

export function AgencyOrganicIntro() {
  const [paused, setPaused] = useState(false)

  return (
    <section
      id="organic-growth"
      className={`agency-intro${paused ? ' is-paused' : ''}`}
      aria-labelledby="organic-growth-heading"
    >
      <div className="agency-intro-inner">
        <div className="agency-intro-copy">
          <p className="agency-intro-eyebrow">A more intelligent approach to automotive SEO</p>
          <h2 id="organic-growth-heading">
            <span>Exceptional content.</span>
            <span>Measurable impact.</span>
            <em>Smarter growth.</em>
          </h2>
        </div>

        <div className="agency-intro-aside">
          <p className="agency-intro-body">
            We create premium, AI-optimized automotive content designed to rank, measure how it
            influences shopping activity, and use that intelligence to do more of what works.
          </p>
          <p className="agency-intro-close">Better decisions. Not just better rankings.</p>
        </div>
      </div>

      <div className="agency-intro-compat">
        <div className="agency-intro-compat-head">
          <p id="platform-compat-heading">Built around your existing automotive marketing ecosystem</p>
          <button
            type="button"
            className="agency-intro-pause"
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused ? 'Resume' : 'Pause'}
          </button>
        </div>

        <div
          className="agency-intro-marquee"
          role="group"
          aria-labelledby="platform-compat-heading"
        >
          <div className="agency-intro-marquee-track">
            <PlatformList />
            <PlatformList hidden />
            <PlatformList hidden />
            <PlatformList hidden />
          </div>
        </div>

        <p className="agency-intro-compat-note">
          Your website. Your technology. More connected intelligence.
        </p>
      </div>
    </section>
  )
}
