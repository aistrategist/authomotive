'use client'

import { AuthomotiveLogo } from '@/components/agency/authomotive-logo'
import { AgencyLink } from '@/components/agency/agency-link'
import { siteConfig } from '@/lib/site-data'
import { primaryNav, reviewCta } from '@/lib/site-nav'
import '@/app/agency.css'

const exploreLinks = primaryNav.flatMap((item) => (item.children ? item.children : [item]))

export function AgencyFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="agency-footer">
      <div className="agency-footer-inner">
        <div className="agency-footer-brand">
          <AgencyLink href="/" className="agency-logo" aria-label="Authomotive home">
            <AuthomotiveLogo variant="dark" />
          </AgencyLink>
          <p>{siteConfig.tagline}</p>
        </div>
        <nav aria-label="Footer" className="agency-footer-nav">
          <div>
            <p>Explore</p>
            {exploreLinks.map((link) => (
              <AgencyLink key={`${link.label}-${link.href}`} href={link.href}>
                {link.label}
              </AgencyLink>
            ))}
          </div>
          <div>
            <p>Review</p>
            <AgencyLink href={reviewCta.href} data-review-cta="footer">
              {reviewCta.label}
            </AgencyLink>
          </div>
        </nav>
        <p className="agency-footer-copy">
          &copy; {year} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
