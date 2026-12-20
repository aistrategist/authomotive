'use client'

import { AuthomotiveWordmark } from '@/components/authomotive-brand-svg'
import { AgencyLink } from '@/components/agency/agency-link'
import { siteConfig } from '@/lib/site-data'
import { primaryNav, reviewCta } from '@/lib/site-nav'
import '@/app/agency.css'

const footerLinks = [
  ...primaryNav.flatMap((item) => (item.children ? item.children : [item])),
  { label: reviewCta.label, href: reviewCta.href },
]

export function AgencyFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="agency-footer">
      <div className="agency-footer-inner">
        <div>
          <AgencyLink href="/" className="agency-logo" aria-label="Authomotive home">
            <AuthomotiveWordmark palette="agency" />
          </AgencyLink>
          <p style={{ margin: '1rem 0 0', maxWidth: '22rem', color: 'var(--ag-on-forest)', lineHeight: 1.6 }}>
            {siteConfig.tagline}
          </p>
        </div>
        <nav aria-label="Footer" className="agency-footer-nav">
          {footerLinks.map((link) => (
            <AgencyLink
              key={`${link.label}-${link.href}`}
              href={link.href}
              data-review-cta={link.href.includes('opportunity-review') ? 'footer' : undefined}
            >
              {link.label}
            </AgencyLink>
          ))}
        </nav>
        <p className="agency-footer-copy">
          &copy; {year} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
