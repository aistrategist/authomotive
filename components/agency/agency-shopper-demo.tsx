import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <h2 id="shopper-demo-heading">The click is only the beginning.</h2>
          <p className="agency-demo-lede">Get discovered. Guide the buyer. Connect the opportunity.</p>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
