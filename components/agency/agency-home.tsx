import { CarbonMotion } from './carbon-motion'
import { AgencyAbout } from '@/components/agency/agency-about'
import { AgencyFooter } from '@/components/agency/agency-footer'
import { AgencyHeader } from '@/components/agency/agency-header'
import { AgencyHero } from '@/components/agency/agency-hero'
import { AgencyOrganicIntro } from '@/components/agency/agency-organic-intro'
import { AgencyReview } from '@/components/agency/agency-review'
import { AgencyServices } from '@/components/agency/agency-services'
import { AgencyShopperDemo } from '@/components/agency/agency-shopper-demo'
import '@/app/agency.css'
import '@/app/agency-demo.css'
import '@/app/agency-c15.css'
import '@/app/agency-c17.css'

export function AgencyHome() {
  return (
    <CarbonMotion><div className="agency">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-[var(--ag-carbon)] focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-[var(--ag-glacier)]"
      >
        Skip to main content
      </a>
      <AgencyHeader />
      <main id="main-content" className="agency-main">
        <AgencyHero />
        <AgencyOrganicIntro />
        <AgencyShopperDemo />
        <AgencyServices />
        <AgencyAbout />
        <AgencyReview />
      </main>
      <AgencyFooter />
    </div></CarbonMotion>
  )
}
