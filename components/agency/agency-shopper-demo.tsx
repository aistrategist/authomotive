import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <p className="agency-demo-kicker">Discovery → Action → Evidence</p>
          <div className="agency-demo-intro-row">
            <h2 id="shopper-demo-heading">From a search to a stock number.</h2>
            <p className="agency-demo-lede">
              Step into a shopper&apos;s shoes. See what your dealership could be measuring.
            </p>
          </div>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
