import type { Metadata } from 'next'
import { AgencyFooter } from '@/components/agency/agency-footer'
import { AgencyHeader } from '@/components/agency/agency-header'
import { Hero } from '@/components/hero'
import { QuestionToInventory } from '@/components/question-to-inventory'
import {
  AuthorityExperience,
  CapabilitySystem,
  FieldProof,
  FinalCta,
  IntelligencePreview,
  ManagedFramework,
  SignalArchitecture,
} from '@/components/home-sections'
import { isPubliclyIndexable } from '@/lib/site-url'

const allowIndexing = isPubliclyIndexable()
const title = 'Dealership SEO | Authomotive'
const description =
  'Authomotive SEO services for dealership websites: search-ready authority content, measurement, and conversion.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/seo-services',
  },
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    title,
    description,
    url: '/seo-services',
  },
}

export default function SeoServicesPage() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-ink focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-porcelain"
      >
        Skip to main content
      </a>
      <AgencyHeader />
      <main id="main-content">
        <Hero />
        <QuestionToInventory />
        <CapabilitySystem />
        <AuthorityExperience />
        <IntelligencePreview />
        <FieldProof />
        <SignalArchitecture />
        <ManagedFramework />
        <FinalCta />
      </main>
      <AgencyFooter />
    </>
  )
}
