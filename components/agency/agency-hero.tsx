import Link from 'next/link'
import { AgencyHeroMotion } from '@/components/agency/agency-hero-motion'

export function AgencyHero() {
  return (
    <section id="top" className="agency-hero" aria-labelledby="agency-hero-heading">
      <div className="agency-hero-media">
        <img
          src="/hero/featured-suv.png"
          alt="White SUV on a wet winter road beneath a snow-covered mountain."
          width={1600}
          height={1067}
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="agency-hero-grade" aria-hidden="true" />
      <AgencyHeroMotion />
      <div className="agency-hero-inner">
        <div className="agency-hero-copy">
          <p className="agency-kicker">Automotive digital marketing</p>
          <h1 id="agency-hero-heading">
            <span>
              Get found<span className="agency-hero-stop">.</span>
            </span>
            <span>
              Guide buyers<span className="agency-hero-stop">.</span>
            </span>
            <span>
              Prove what works<span className="agency-hero-stop">.</span>
            </span>
          </h1>
          <p className="agency-lede">
            Help more local shoppers discover your dealership, explore your inventory and take the
            next step. We show you what’s working along the way.
          </p>
          <div className="agency-actions">
            <a href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </a>
            <Link href="/seo-services#authority-experiences" className="agency-btn-secondary">
              See It in Action
            </Link>
          </div>
          <p className="agency-hero-note">Works with your existing dealership website.</p>
        </div>
      </div>
    </section>
  )
}
