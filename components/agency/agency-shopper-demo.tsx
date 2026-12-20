import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <p className="agency-demo-kicker">Discovery → Action → Evidence</p>
          <h2 id="shopper-demo-heading">Which pages actually send shoppers to your inventory?</h2>
          <p className="agency-demo-lede">
            Explore a dealership website as a shopper and watch what becomes measurable with
            Authomotive.
          </p>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
