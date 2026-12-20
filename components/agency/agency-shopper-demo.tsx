import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <p className="agency-demo-kicker">One shopper. Two perspectives.</p>
          <div className="agency-demo-intro-row">
            <h2 id="shopper-demo-heading">See what happens between search and sale.</h2>
            <p className="agency-demo-lede">
              Explore the journey from search to showroom. Watch the shopper move. Watch the
              dealership learn.
            </p>
          </div>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
