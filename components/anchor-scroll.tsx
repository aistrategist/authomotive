'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { scrollToId } from '@/lib/scroll-to-id'

function hashId(href: string | null): string | null {
  if (!href || href === '#') return null
  if (href.startsWith('#')) return decodeURIComponent(href.slice(1))
  try {
    const url = new URL(href, window.location.origin)
    if (url.origin !== window.location.origin) return null
    if (url.pathname !== window.location.pathname) return null
    if (!url.hash) return null
    return decodeURIComponent(url.hash.slice(1))
  } catch {
    return null
  }
}

function scrollToCurrentHash() {
  const id = decodeURIComponent(window.location.hash.replace(/^#/, ''))
  if (!id) return
  let frames = 0
  const tick = () => {
    if (document.getElementById(id)) {
      scrollToId(id)
      return
    }
    frames += 1
    if (frames < 24) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/**
 * Intercepts same-page hash links and replaces unbounded CSS smooth
 * scrolling with a 600ms capped animation. Also applies the sticky-header
 * offset after a cross-page hash navigation.
 */
export function AnchorScroll() {
  const pathname = usePathname()

  useEffect(() => {
    scrollToCurrentHash()
  }, [pathname])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return
      }
      const target = e.target
      if (!(target instanceof Element)) return
      const anchor = target.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement)) return
      const id = hashId(anchor.getAttribute('href'))
      if (!id) return
      if (!document.getElementById(id)) return
      e.preventDefault()
      scrollToId(id)
      if (history.replaceState) history.replaceState(null, '', `#${id}`)
    }

    function onHashChange() {
      scrollToCurrentHash()
    }

    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return null
}
