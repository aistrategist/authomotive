import type { Metadata } from 'next'
import { AgencyHome } from '@/components/agency/agency-home'
import { siteConfig } from '@/lib/site-data'
import { getSiteUrl, isPubliclyIndexable } from '@/lib/site-url'

const siteUrl = getSiteUrl()
const allowIndexing = isPubliclyIndexable()
const title = `${siteConfig.name} | Get found. Guide buyers. Prove what works.`
const description =
  'Authomotive helps dealerships reach more local shoppers through search and AI, connect buyer research to available inventory, and measure the actions that move shoppers closer to a purchase.'

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/',
  },
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    title,
    description,
    type: 'website',
    siteName: siteConfig.name,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
  },
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${siteUrl}/#organization`,
      name: 'Authomotive',
      url: siteUrl,
      slogan: siteConfig.tagline,
      founder: {
        '@type': 'Person',
        name: 'Chris Gabriel',
        jobTitle: 'Founder',
      },
      description:
        'A specialized automotive marketing and measurement agency for dealership websites.',
    },
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      name: 'Authomotive',
      url: siteUrl,
      publisher: { '@id': `${siteUrl}/#organization` },
    },
    {
      '@type': 'Service',
      name: 'Dealership search, buyer research, and measurement',
      url: siteUrl,
      provider: { '@id': `${siteUrl}/#organization` },
      serviceType:
        'Dealership SEO, buyer research pages, event tracking, and performance reporting',
      audience: {
        '@type': 'BusinessAudience',
        name: 'Automotive dealerships and dealer groups',
      },
    },
  ],
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ hero?: string | string[] }>
}) {
  const heroParam = (await searchParams).hero
  const heroVariant =
    heroParam === 'engine'
      ? 'engine'
      : heroParam === 'showroom'
        ? 'showroom'
        : heroParam === 'photo'
          ? 'photo'
          : 'journey'

  return (
    <>
      {heroVariant === 'engine' ? null : heroVariant === 'showroom' ? (
        <link rel="preload" as="image" href="/images/ford-explorer-active.webp" />
      ) : heroVariant === 'journey' ? (
        <>
          <link
            rel="preload"
            as="image"
            type="image/webp"
            href="/hero/search-journey-1024.webp"
            media="(min-width: 900px)"
          />
          <link
            rel="preload"
            as="image"
            type="image/webp"
            href="/hero/search-journey-mobile-732.webp"
            media="(max-width: 899px)"
          />
        </>
      ) : (
        <>
          <link
            rel="preload"
            as="image"
            type="image/avif"
            imageSrcSet="/hero/car-dealership-marketing-768.avif 768w, /hero/car-dealership-marketing-1024.avif 1024w, /hero/car-dealership-marketing-1440.avif 1440w, /hero/car-dealership-marketing-1838.avif 1838w"
            imageSizes="100vw"
            media="(min-width: 900px)"
          />
          <link
            rel="preload"
            as="image"
            type="image/avif"
            imageSrcSet="/hero/car-dealership-marketing-mobile-640.avif 640w, /hero/car-dealership-marketing-mobile-860.avif 860w, /hero/car-dealership-marketing-mobile-1066.avif 1066w"
            imageSizes="100vw"
            media="(max-width: 899px)"
          />
        </>
      )}
      <AgencyHome heroVariant={heroVariant} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
    </>
  )
}
