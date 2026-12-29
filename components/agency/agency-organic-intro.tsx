'use client'

import { Button } from '@animate-ui/react/primitives/buttons/button'
import { carbon } from './carbon-motion'

import { useState } from 'react'
import { AgencyAiMarks } from '@/components/agency/agency-ai-marks'

const groups = [
  {
    id: 'website',
    label: 'Website platforms',
    items: ['Dealer Inspire', 'Dealer.com', 'DealerOn', 'Motive'],
  },
  {
    id: 'search',
    label: 'Search & discovery',
    items: ['Google Search Console', 'Google Business Profile'],
  },
  {
    id: 'analytics',
    label: 'Analytics & measurement',
    items: ['Google Analytics', 'Google Tag Manager', 'Microsoft Clarity', 'ASC'],
  },
  {
    id: 'advertising',
    label: 'Advertising',
    items: ['MNTN', 'Meta'],
  },
] as const

function PlatformSequence({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="agency-intro-seq" aria-hidden={hidden || undefined}>
      {groups.map((group) => (
        <div key={`${hidden ? 'dup-' : ''}${group.id}`} className={`agency-intro-group is-${group.id}`}>
          <p className="agency-intro-cat">{group.label}</p>
          <ul className="agency-intro-platforms">
            {group.items.map((platform) => (
              <li key={`${hidden ? 'dup-' : ''}${platform}`}>{platform}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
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
      <div className="agency-intro-compat">
        <div className="agency-intro-compat-inner">
          <div className="agency-intro-compat-bar">
            <p id="platform-compat-heading">Works with your existing dealership technology.</p>
            <div
              className="agency-intro-marquee"
              role="group"
              aria-labelledby="platform-compat-heading"
            >
              <div className="agency-intro-marquee-track">
                <PlatformSequence />
                <PlatformSequence hidden />
                <PlatformSequence hidden />
                <PlatformSequence hidden />
              </div>
            </div>
            <Button hoverScale={1} tapScale={carbon.press}
              type="button"
              className="agency-intro-pause"
              aria-pressed={paused}
              aria-label={paused ? 'Resume technology marquee' : 'Pause technology marquee'}
              onClick={() => setPaused((value) => !value)}
            >
              {paused ? 'Resume' : 'Pause'}
            </Button>
          </div>
        </div>
      </div>

      <div className="agency-intro-inner">
        <div className="agency-intro-copy">
          <p className="agency-intro-eyebrow">Automotive SEO · AI Search Visibility</p>
          <h2 id="organic-growth-heading">
            <span>Get found before</span>{' '}
            <em>they know your name.</em>
          </h2>
        </div>

        <div className="agency-intro-aside">
          <p className="agency-intro-support">Become part of the answer.</p>
          <div className="agency-intro-body">
            <p>
              We create automotive buying guides and model comparisons that help your dealership
              appear in Google Search and AI-generated answers.
            </p>
            <p>
              We connect those guides to your inventory, track which ones lead to vehicle views and
              availability checks, and use that insight to decide what to create next.
            </p>
          </div>
          <p className="agency-intro-close">Know what works. Build on it.</p>
        </div>
      </div>

      <div className="agency-intro-discovery">
        <div className="agency-intro-discovery-inner">
          <p className="agency-intro-discovery-label">Where shoppers are asking questions</p>
          <AgencyAiMarks signature />
        </div>
      </div>
    </section>
  )
}
