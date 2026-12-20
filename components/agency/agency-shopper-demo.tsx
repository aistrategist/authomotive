import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <p className="agency-demo-kicker">Flagship demonstration</p>
          <div className="agency-demo-intro-row">
            <h2 id="shopper-demo-heading">See the journey your reporting misses.</h2>
            <p className="agency-demo-lede">
              One shopper. A search, a buying guide, a stock number, and a measurable availability
              opportunity.
            </p>
          </div>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
