import { AgencyShopperDemoClient } from '@/components/agency/agency-shopper-demo-client'

const capabilities = [
  'AI Discovery',
  'Organic Search',
  'Buyer Research',
  'Inventory Pathways',
  'Measurement',
] as const

export function AgencyShopperDemo() {
  return (
    <section id="shopper-demo" className="agency-demo" aria-labelledby="shopper-demo-heading">
      <div className="agency-demo-inner">
        <div className="agency-demo-intro">
          <p className="agency-demo-kicker">Flagship demonstration</p>
          <div className="agency-demo-intro-row">
            <h2 id="shopper-demo-heading">See the journey your reporting misses.</h2>
            <p className="agency-demo-lede">
              One shopper. Search, research, inventory, and a measurable availability opportunity.
            </p>
          </div>
          <ul className="agency-demo-capabilities" aria-label="Capabilities shown in this demonstration">
            {capabilities.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <AgencyShopperDemoClient />
      </div>
    </section>
  )
}
