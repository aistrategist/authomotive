'use client'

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
      <div className="agency-intro-inner">
        <div className="agency-intro-copy">
          <p className="agency-intro-eyebrow">Automotive SEO · AEO · GEO</p>
          <h2 id="organic-growth-heading">
            <span>
              Get discovered
              <br />
              in AI search.
            </span>
            <em>
              Get shoppers to
              <br />
              your inventory.
            </em>
          </h2>
          <AgencyAiMarks />
        </div>

        <div className="agency-intro-aside">
          <div className="agency-intro-body">
            <p>
              We create automotive buying guides and model comparisons designed to earn visibility in
              Google Search and AI-generated answers.
            </p>
            <p>
              Then we connect that content to your available vehicles and track which pages lead
              shoppers to inventory, vehicle details and availability checks.
            </p>
          </div>
          <p className="agency-intro-close">See which content drives shoppers to your vehicles.</p>
        </div>
      </div>

      <div className="agency-intro-compat">
        <div className="agency-intro-compat-head">
          <p id="platform-compat-heading">Works with the technology your dealership already uses</p>
          <button
            type="button"
            className="agency-intro-pause"
            aria-pressed={paused}
            aria-label={paused ? 'Resume technology marquee' : 'Pause technology marquee'}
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
            <PlatformSequence />
            <PlatformSequence hidden />
            <PlatformSequence hidden />
            <PlatformSequence hidden />
          </div>
        </div>

        <p className="agency-intro-compat-note">Keep your website. Keep your tools. Get more from both.</p>
      </div>
    </section>
  )
}
