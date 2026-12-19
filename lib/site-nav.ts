import { cta } from '@/lib/site-data'

export type NavLink = {
  label: string
  href: string
}

export type NavItem = NavLink & {
  children?: NavLink[]
}

/** Central marketing navigation. Add routes here as the site grows. */
export const primaryNav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Services',
    href: '/seo-services',
    children: [
      { label: 'Dealership SEO', href: '/seo-services' },
      { label: 'Buyer Research', href: '/seo-services#authority-experiences' },
      { label: 'Event Tracking', href: '/seo-services#measurement' },
    ],
  },
  { label: 'Reporting', href: '/seo-services#reporting' },
  { label: 'About', href: '/#about' },
]

export const reviewCta = {
  label: cta.primary,
  href: '/#opportunity-review',
} as const

export function splitHref(href: string): { path: string; hash: string } {
  const index = href.indexOf('#')
  if (index === -1) return { path: href || '/', hash: '' }
  return {
    path: href.slice(0, index) || '/',
    hash: href.slice(index),
  }
}

/** Same-page hashes stay in-document so sticky offsets and lazy sections still wake. */
export function hrefForLocation(href: string, pathname: string): string {
  const { path, hash } = splitHref(href)
  if (path === pathname && hash) return hash
  if (path === pathname && !hash && href !== '/') return '#top'
  return href
}

export function isNavActive(href: string, pathname: string, hash: string): boolean {
  const target = splitHref(href)
  if (target.path !== pathname) return false

  if (href === '/') return hash !== '#about' && hash !== '#opportunity-review'
  if (href === '/seo-services') return hash === '' || hash === '#top'
  if (!target.hash) return hash === '' || hash === '#top'
  return hash === target.hash
}

export function isServicesActive(pathname: string, hash: string): boolean {
  if (pathname !== '/seo-services') return false
  return hash !== '#reporting'
}
