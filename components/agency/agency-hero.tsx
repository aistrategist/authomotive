import Link from 'next/link'
import { AgencyHeroMotion } from '@/components/agency/agency-hero-motion'
import { AgencyJourney } from '@/components/agency/agency-journey'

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
            <span>Get found.</span>
            <span>Guide buyers.</span>
            <span className="agency-hero-close">Prove what works.</span>
          </h1>
          <p className="agency-lede">
            We help dealerships get discovered on Google, Maps and AI search, turn shopper questions
            into inventory visits, and measure what happens next.
          </p>
          <div className="agency-actions">
            <a href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </a>
            <Link href="/seo-services" className="agency-btn-secondary">
              See How It Works
            </Link>
          </div>
          <p className="agency-hero-note">Works with your existing dealership website.</p>
        </div>
        <div className="agency-hero-reveal" aria-hidden="true" />
        <AgencyJourney />
      </div>
    </section>
  )
}
