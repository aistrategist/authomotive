'use client'

import { Button } from '@animate-ui/react/primitives/buttons/button'
import { carbon } from './carbon-motion'

import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import { AuthomotiveLogo } from '@/components/agency/authomotive-logo'
import { AgencyLink } from '@/components/agency/agency-link'
import { isNavActive, isServicesActive, primaryNav, reviewCta } from '@/lib/site-nav'
import '@/app/agency.css'

export function AgencyHeader() {
  const pathname = usePathname()
  const [hash, setHash] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const overHero = pathname === '/'
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const dropRef = useRef<HTMLDivElement>(null)
  const servicesBtnRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!overHero) {
      setScrolled(true)
      return
    }

    const apply = () => setScrolled(window.scrollY > 28)
    apply()
    window.addEventListener('scroll', apply, { passive: true })
    return () => window.removeEventListener('scroll', apply)
  }, [overHero])

  useEffect(() => {
    const read = () => {
      setHash(window.location.hash)
      setServicesOpen(false)
    }
    read()
    window.addEventListener('hashchange', read)
    return () => window.removeEventListener('hashchange', read)
  }, [pathname])

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    setMobileServicesOpen(false)
    triggerRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = original
    }
  }, [menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const dialog = dialogRef.current
    if (!dialog) return
    const focusables = () =>
      Array.from(dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')).filter(
        (el) => el.offsetParent !== null,
      )
    focusables()[0]?.focus()

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu()
        return
      }
      if (event.key !== 'Tab') return
      const list = focusables()
      if (!list.length) return
      const first = list[0]
      const last = list[list.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, closeMenu, mobileServicesOpen])

  useEffect(() => {
    if (!servicesOpen) return

    function onKeyDown(event: KeyboardEvent) {
      const items = Array.from(
        dropRef.current?.querySelectorAll<HTMLAnchorElement>('.agency-drop-panel a') ?? [],
      )
      const index = items.indexOf(document.activeElement as HTMLAnchorElement)

      if (event.key === 'Escape') {
        event.preventDefault()
        setServicesOpen(false)
        servicesBtnRef.current?.focus()
        return
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        const next = index < 0 ? 0 : (index + 1) % items.length
        items[next]?.focus()
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        const next = index <= 0 ? items.length - 1 : index - 1
        items[next]?.focus()
      }
    }

    function onPointerDown(event: PointerEvent) {
      if (!(event.target instanceof Node)) return
      if (!dropRef.current?.contains(event.target)) setServicesOpen(false)
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [servicesOpen])

  const services = primaryNav.find((item) => item.children)?.children ?? []

  return (
    <header
      className={`agency-header${overHero ? ' is-over-hero' : ''}${scrolled || !overHero ? ' is-solid' : ''}`}
    >
      <div className="agency-header-bar">
        <AgencyLink href="/" className="agency-logo" aria-label="Authomotive home">
          <AuthomotiveLogo variant="light" />
        </AgencyLink>

        <nav aria-label="Primary" className="agency-nav">
          {primaryNav.map((item) => {
            if (item.children) {
              const active = isServicesActive(pathname, hash)
              return (
                <div
                  key={item.label}
                  ref={dropRef}
                  className="agency-drop"
                >
                  <Button hoverScale={1} tapScale={carbon.press}
                    ref={servicesBtnRef}
                    type="button"
                    className="agency-nav-button"
                    aria-expanded={servicesOpen}
                    aria-controls={menuId}
                    aria-current={active ? 'true' : undefined}
                    onClick={() => setServicesOpen((open) => !open)}
                    onKeyDown={(event) => {
                      if (event.key === 'ArrowDown') {
                        event.preventDefault()
                        setServicesOpen(true)
                        requestAnimationFrame(() => {
                          dropRef.current?.querySelector<HTMLAnchorElement>('.agency-drop-panel a')?.focus()
                        })
                      }
                    }}
                  >
                    {item.label}
                    <svg className="agency-nav-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                      <path d="M2.4 4.3 6 8l3.6-3.7" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </Button>
                  {servicesOpen ? (
                    <ul id={menuId} className="agency-drop-panel">
                      {item.children.map((child) => (
                        <li key={child.href}>
                          <AgencyLink
                            href={child.href}
                            aria-current={isNavActive(child.href, pathname, hash) ? 'page' : undefined}
                          >
                            {child.label}
                          </AgencyLink>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              )
            }

            return (
              <AgencyLink
                key={item.href}
                href={item.href}
                className="agency-nav-link"
                aria-current={isNavActive(item.href, pathname, hash) ? 'page' : undefined}
              >
                {item.label}
              </AgencyLink>
            )
          })}
        </nav>

        <AgencyLink href={reviewCta.href} className="agency-cta" data-review-cta="header">
          Get a Review
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </AgencyLink>

        <Button hoverScale={1} tapScale={carbon.press}
          ref={triggerRef}
          type="button"
          className="agency-menu-btn"
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <span className="sr-only">Open menu</span>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M2 5h16M2 10h16M2 15h16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </Button>
      </div>

      {mounted && menuOpen
        ? createPortal(
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              className="agency-nav-sheet"
            >
              <div className="agency-nav-sheet-bar">
                <span className="agency-logo">
                  <AuthomotiveLogo variant="light" />
                </span>
                <Button hoverScale={1} tapScale={carbon.press} type="button" className="agency-menu-btn" onClick={closeMenu}>
                  <span className="sr-only">Close menu</span>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                    <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Button>
              </div>
              <nav aria-label="Mobile">
                <AgencyLink
                  href="/"
                  aria-current={isNavActive('/', pathname, hash) ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  Home
                </AgencyLink>
                <Button hoverScale={1} tapScale={carbon.press}
                  type="button"
                  className="agency-mobile-services"
                  aria-expanded={mobileServicesOpen}
                  onClick={() => setMobileServicesOpen((open) => !open)}
                >
                  Services
                </Button>
                {mobileServicesOpen ? (
                  <div className="agency-mobile-children">
                    {services.map((child) => (
                      <AgencyLink
                        key={child.href}
                        href={child.href}
                        aria-current={isNavActive(child.href, pathname, hash) ? 'page' : undefined}
                        onClick={closeMenu}
                      >
                        {child.label}
                      </AgencyLink>
                    ))}
                  </div>
                ) : null}
                <AgencyLink
                  href="/seo-services#reporting"
                  aria-current={isNavActive('/seo-services#reporting', pathname, hash) ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  Reporting
                </AgencyLink>
                <AgencyLink
                  href="/#about"
                  aria-current={isNavActive('/#about', pathname, hash) ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  About
                </AgencyLink>
                <AgencyLink
                  href={reviewCta.href}
                  className="agency-cta"
                  data-review-cta="mobile_nav"
                  onClick={closeMenu}
                >
                  Get a Review
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2.5 7h9M8 3.5 11.5 7 8 10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </AgencyLink>
                <p className="agency-nav-sheet-tagline">Get found. Guide buyers. Prove what works.</p>
              </nav>
            </div>,
            document.body,
          )
        : null}
    </header>
  )
}
