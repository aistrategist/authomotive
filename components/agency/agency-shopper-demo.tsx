import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <h2 id="shopper-demo-heading">
            What happens <em>after the click?</em>
          </h2>
          <p className="agency-demo-lede">
            A shopper asks about Cleveland winters, finds the guide, and reaches one stock number.
          </p>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
