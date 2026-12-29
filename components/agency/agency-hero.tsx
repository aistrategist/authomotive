import { CarbonLink } from './carbon-motion'
import { AgencyHeroShell } from '@/components/agency/agency-hero-shell'

export function AgencyHero() {
  return (
    <section id="top" className="agency-hero is-beams" aria-labelledby="agency-hero-heading">
      <AgencyHeroShell>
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
            We help dealerships get discovered on Google, Maps and AI search, guide shoppers to inventory, and
            measure the actions that matter.
          </p>
          <div className="agency-actions">
            <CarbonLink href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </CarbonLink>
          </div>
          <p className="agency-hero-note">Works with your existing dealership website.</p>
        </div>
      </AgencyHeroShell>
    </section>
  )
}
