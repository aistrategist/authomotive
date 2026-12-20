import { AgencyHeroMotion } from '@/components/agency/agency-hero-motion'

export function AgencyHero() {
  return (
    <section id="top" className="agency-hero" aria-labelledby="agency-hero-heading">
      <div className="agency-hero-media">
        <picture>
          <source
            media="(max-width: 899px)"
            type="image/avif"
            srcSet="/hero/dealership-analytics-handoff-mobile.avif"
          />
          <source
            media="(max-width: 899px)"
            type="image/webp"
            srcSet="/hero/dealership-analytics-handoff-mobile.webp"
          />
          <source
            media="(max-width: 899px)"
            srcSet="/hero/dealership-analytics-handoff-mobile.jpg"
          />
          <source type="image/avif" srcSet="/hero/dealership-analytics-handoff.avif" />
          <source type="image/webp" srcSet="/hero/dealership-analytics-handoff.webp" />
          <img
            src="/hero/dealership-analytics-handoff.jpg"
            alt="Dealership manager reviewing marketing analytics on a tablet while a customer receives a white Jeep on the showroom floor."
            width={1024}
            height={476}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </div>
      <div className="agency-hero-grade" aria-hidden="true" />
      <AgencyHeroMotion />
      <div className="agency-hero-inner">
        <div className="agency-hero-copy">
          <p className="agency-kicker">Automotive digital marketing</p>
          <h1 id="agency-hero-heading">
            <span>Your next sale</span>
            <span>starts with</span>
            <span>
              a search<span className="agency-hero-stop">.</span>
            </span>
          </h1>
          <p className="agency-lede">
            We help dealerships get discovered on Google, Maps and AI search, guide shoppers to
            inventory, and measure the actions that matter.
          </p>
          <div className="agency-actions">
            <a href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </a>
            <a href="#shopper-demo" className="agency-btn-secondary">
              See It in Action →
            </a>
          </div>
          <p className="agency-hero-note">Works with your existing dealership website.</p>
        </div>
      </div>
    </section>
  )
}
