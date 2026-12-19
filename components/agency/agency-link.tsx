'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { MouseEventHandler, ReactNode } from 'react'
import { hrefForLocation } from '@/lib/site-nav'

export function AgencyLink({
  href,
  className,
  children,
  onClick,
  ...rest
}: {
  href: string
  className?: string
  children: ReactNode
  onClick?: MouseEventHandler<HTMLAnchorElement>
  'data-review-cta'?: string
  'aria-current'?: 'page' | 'true' | undefined
  'aria-label'?: string
}) {
  const pathname = usePathname()
  const resolved = hrefForLocation(href, pathname)

  if (resolved.startsWith('#')) {
    return (
      <a href={resolved} className={className} onClick={onClick} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <Link href={resolved} className={className} onClick={onClick} {...rest}>
      {children}
    </Link>
  )
}
