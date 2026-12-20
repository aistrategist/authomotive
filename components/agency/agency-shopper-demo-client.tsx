'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  trackShopperDemoAvailability,
  trackShopperDemoCompleted,
  trackShopperDemoInventory,
  trackShopperDemoStarted,
  trackShopperDemoVehicle,
  trackShopperDemoViewed,
} from '@/lib/track-demo'

type DemoStage = 'search' | 'guide' | 'inventory' | 'vehicle'
type SortKey = 'price-asc' | 'price-desc' | 'stock'
type Direction = 'forward' | 'back'
type DiscoveryPath = 'ai' | 'organic'

type HistoryEntry = {
  stage: DemoStage
  vehicleId: string | null
  scrollTop: number
}

type Vehicle = {
  id: string
  name: string
  stock: string
  price: number
  image: string
  alt: string
  availability: string
  drivetrain: string
  seating: string
  seatingKey: 'three-row' | 'five-seat'
  features: string[]
  summary: string
  distinction: string
}

const QUERY = 'Best family SUVs for Cleveland winters'
const SEARCH_ADDRESS = 'search.example/search?q=best+family+suvs+for+cleveland+winters'

const vehicles: Vehicle[] = [
  {
    id: 'silver-family',
    name: 'Silver family SUV',
    stock: 'NL-1842',
    price: 38450,
    image: '/images/demo-silver-family-suv.webp',
    alt: 'Silver family SUV on the Northline Motors lot.',
    availability: 'In stock',
    drivetrain: 'All-wheel drive',
    seating: 'Three-row seating',
    seatingKey: 'three-row',
    features: ['Heated front seats', 'All-weather traction', 'Family cargo area'],
    summary:
      'A three-row AWD SUV for winter commuting, with cabin space for family trips and heated front seats.',
    distinction: 'More passenger space and cargo room for family winter travel.',
  },
  {
    id: 'white-compact',
    name: 'White compact SUV',
    stock: 'NL-1907',
    price: 32180,
    image: '/images/demo-white-compact-suv.webp',
    alt: 'White compact SUV on the Northline Motors lot.',
    availability: 'In stock',
    drivetrain: 'All-wheel drive',
    seating: 'Five-seat cabin',
    seatingKey: 'five-seat',
    features: ['Compact footprint', 'All-weather package', 'Higher seating position'],
    summary:
      'A compact AWD SUV for Cleveland winters, with a higher seating position and room for daily errands.',
    distinction: 'A smaller footprint and higher seating position for daily winter driving.',
  },
]

const events = [
  { id: 'research', index: '01', title: 'Research opened', short: 'Research', pending: 'The guide has not been opened' },
  { id: 'inventory', index: '02', title: 'Inventory entered', short: 'Inventory', pending: 'Still in research' },
  { id: 'vehicle', index: '03', title: 'Vehicle considered', short: 'Vehicle', pending: 'No vehicle selected yet' },
  { id: 'availability', index: '04', title: 'Availability checked', short: 'Availability', pending: 'No availability action yet' },
] as const

const supportingResults = [
  {
    mark: 'AT',
    source: 'Autotrader',
    domain: 'autotrader.com',
    title: 'Family SUVs shoppers compare before a winter purchase',
    snippet: 'Local listings often get narrowed by seating, cargo room and all-wheel drive before a lot visit.',
  },
  {
    mark: 'E',
    source: 'Edmunds',
    domain: 'edmunds.com',
    title: 'What winter shoppers compare before choosing an AWD SUV',
    snippet: 'Cabin space, traction and everyday drivability usually matter more than appearance packages.',
  },
  {
    mark: 'CD',
    source: 'Car and Driver',
    domain: 'caranddriver.com',
    title: 'Family SUVs that stay composed on untreated winter streets',
    snippet: 'A practical look at seating, cargo room and all-weather confidence for growing households.',
  },
  {
    mark: 'KBB',
    source: 'Kelley Blue Book',
    domain: 'kbb.com',
    title: 'How all-wheel drive changes winter ownership costs',
    snippet: 'Shoppers often weigh traction, tires and long-term value before they visit a dealership lot.',
  },
  {
    mark: 'C',
    source: 'Cars.com',
    domain: 'cars.com',
    title: 'Family SUVs worth comparing before a winter test drive',
    snippet: 'Local shoppers often narrow seating, cargo room and all-wheel drive before they check availability.',
  },
] as const

const considerations = [
  {
    id: 'weather',
    title: 'All-weather capability',
    copy: 'AWD and winter traction matter once Cleveland streets are wet, slushy or only partly cleared.',
  },
  {
    id: 'space',
    title: 'Passenger space',
    copy: 'Five seats can cover daily driving. Three-row seating helps when the household travels together.',
  },
  {
    id: 'cargo',
    title: 'Cargo requirements',
    copy: 'Winter gear, groceries and family trips compete for cargo room. Compare the space you actually use.',
  },
  {
    id: 'daily',
    title: 'Daily driving',
    copy: 'A compact footprint and higher seating position can make everyday winter errands easier.',
  },
  {
    id: 'comfort',
    title: 'Cold-weather comfort',
    copy: 'Heated front seats and a cabin that warms quickly help on early Cleveland mornings.',
  },
] as const

function formatPrice(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12.4 12.4 17 17" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path
        d="M10 2.4 11.3 7l4.6 1.3L11.3 9.6 10 14.2 8.7 9.6 4.1 8.3 8.7 7 10 2.4Z"
        fill="currentColor"
      />
      <path d="M15.6 12.2 16.2 14l1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6.6-1.8Z" fill="currentColor" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.2 8.2 6.4 11.3 12.8 4.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function TileIcon({ id }: { id: string }) {
  if (id === 'discovery') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="8.4" cy="8.4" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 12.1 16.4 16.4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    )
  }
  if (id === 'research') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M5 4.2h7.4L15 6.8V15.8H5V4.2Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M7.2 9h5.6M7.2 11.6h4.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'inventory') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.4 8.2 10 4.4l6.6 3.8v7.2H3.4V8.2Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M8 15.4v-4.2h4v4.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'vehicle') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M3.6 12.2h12.8l-1.3-4.1H4.9L3.6 12.2Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="6.4" cy="13.6" r="1.3" fill="currentColor" />
        <circle cx="13.6" cy="13.6" r="1.3" fill="currentColor" />
      </svg>
    )
  }
  if (id === 'weather') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 12.4c.4-2.4 2.2-4 4.5-4 1.5 0 2.8.7 3.6 1.8 1.8.2 3.1 1.6 3.1 3.4H4.8A2.4 2.4 0 0 1 4 12.4Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  }
  if (id === 'space') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="7" cy="7.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="13" cy="7.2" r="2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M3.8 15.2c.4-2.2 1.8-3.4 3.2-3.4s2.8 1.2 3.2 3.4M9.8 15.2c.4-2.2 1.8-3.4 3.2-3.4s2.8 1.2 3.2 3.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'cargo') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 7.2h12v8.2H4V7.2Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M4 10.2h12M10 7.2v8.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'daily') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="6.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 6.6V10l2.4 1.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  }
  if (id === 'comfort') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M10 3.6v3.2M10 13.2v3.2M3.6 10h3.2M13.2 10h3.2M5.4 5.4l2.2 2.2M12.4 12.4l2.2 2.2M14.6 5.4l-2.2 2.2M7.6 12.4l-2.2 2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4.2 10.2 8.1 14l7.7-8.2" fill="none" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}

function pageTitle(stage: DemoStage, vehicle: Vehicle | null) {
  if (stage === 'guide') return 'Choosing the Right SUV for Cleveland Winters | Northline Motors'
  if (stage === 'inventory') return 'AWD SUV Inventory | Northline Motors'
  if (stage === 'vehicle' && vehicle) return `${vehicle.name} | Northline Motors`
  return 'Best family SUVs for Cleveland winters'
}

function pageAddress(stage: DemoStage, vehicle: Vehicle | null) {
  if (stage === 'guide') return 'northlinemotors.example/research/best-awd-suvs'
  if (stage === 'inventory') return 'northlinemotors.example/inventory'
  if (stage === 'vehicle' && vehicle) return `northlinemotors.example/vehicle/${vehicle.stock}`
  return SEARCH_ADDRESS
}

function discoveryLabel(path: DiscoveryPath | null) {
  if (path === 'ai') return 'AI-assisted citation'
  if (path === 'organic') return 'Organic search result'
  return 'No discovery click yet'
}

function discoveryPhrase(path: DiscoveryPath | null) {
  if (path === 'ai') return 'an AI-assisted citation'
  if (path === 'organic') return 'an organic search result'
  return 'search'
}

export function AgencyShopperDemoClient() {
  const [stage, setStage] = useState<DemoStage>('search')
  const [direction, setDirection] = useState<Direction>('forward')
  const [vehicleId, setVehicleId] = useState<string | null>(null)
  const [observedVehicleId, setObservedVehicleId] = useState<string | null>(null)
  const [discoveryPath, setDiscoveryPath] = useState<DiscoveryPath | null>(null)
  const [reachedGuide, setReachedGuide] = useState(false)
  const [reachedInventory, setReachedInventory] = useState(false)
  const [reachedVehicle, setReachedVehicle] = useState(false)
  const [reachedAvailability, setReachedAvailability] = useState(false)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [availabilityVehicleId, setAvailabilityVehicleId] = useState<string | null>(null)
  const [sortKey, setSortKey] = useState<SortKey>('price-asc')
  const [awdOnly, setAwdOnly] = useState(true)
  const [threeRowOnly, setThreeRowOnly] = useState(false)
  const [signal, setSignal] = useState(false)
  const [payoffPulse, setPayoffPulse] = useState(false)
  const [historyIndex, setHistoryIndex] = useState(0)
  const [historyLength, setHistoryLength] = useState(1)
  const [announcement, setAnnouncement] = useState(
    'Search results for a Cleveland winter SUV question. The dealership has no website activity yet.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const skipFocusRef = useRef(true)
  const restoreScrollRef = useRef(false)
  const historyRef = useRef<HistoryEntry[]>([{ stage: 'search', vehicleId: null, scrollTop: 0 }])
  const indexRef = useRef(0)
  const liveId = useId()
  const selected = vehicles.find((vehicle) => vehicle.id === vehicleId) ?? null
  const observed = vehicles.find((vehicle) => vehicle.id === observedVehicleId) ?? null
  const completedCount = [reachedGuide, reachedInventory, reachedVehicle, reachedAvailability].filter(
    Boolean,
  ).length
  const canGoBack = historyIndex > 0
  const canGoForward = historyIndex < historyLength - 1

  const visibleVehicles = useMemo(() => {
    return vehicles
      .filter((vehicle) => (awdOnly ? vehicle.drivetrain === 'All-wheel drive' : true))
      .filter((vehicle) => (threeRowOnly ? vehicle.seatingKey === 'three-row' : true))
      .slice()
      .sort((a, b) => {
        if (sortKey === 'price-desc') return b.price - a.price
        if (sortKey === 'stock') return a.stock.localeCompare(b.stock)
        return a.price - b.price
      })
  }, [awdOnly, sortKey, threeRowOnly])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || viewedRef.current) return
        viewedRef.current = true
        trackShopperDemoViewed()
      },
      { threshold: 0.35 },
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const site = rootRef.current?.querySelector('.agency-demo-site')
    if (site instanceof HTMLElement) {
      const entry = historyRef.current[indexRef.current]
      site.scrollTop = restoreScrollRef.current ? entry.scrollTop : 0
    }
    restoreScrollRef.current = false
    if (skipFocusRef.current) {
      skipFocusRef.current = false
      return
    }
    stageHeadingRef.current?.focus({ preventScroll: true })
  }, [stage, vehicleId, historyIndex])

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function pulseSignal() {
    if (prefersReducedMotion()) return
    setSignal(true)
    window.setTimeout(() => setSignal(false), 780)
  }

  function pulsePayoff() {
    if (prefersReducedMotion()) return
    setPayoffPulse(true)
    window.setTimeout(() => setPayoffPulse(false), 1200)
  }

  function siteNode() {
    const site = rootRef.current?.querySelector('.agency-demo-site')
    return site instanceof HTMLElement ? site : null
  }

  function saveCurrentScroll() {
    const site = siteNode()
    const current = historyRef.current[indexRef.current]
    if (!site || !current) return
    historyRef.current[indexRef.current] = { ...current, scrollTop: site.scrollTop }
  }

  function syncHistoryUi() {
    setHistoryIndex(indexRef.current)
    setHistoryLength(historyRef.current.length)
  }

  function applyEntry(entry: HistoryEntry, nextDirection: Direction, message: string) {
    setDirection(nextDirection)
    setStage(entry.stage)
    setVehicleId(entry.vehicleId)
    setAvailabilityOpen(
      entry.stage === 'vehicle' &&
        entry.vehicleId !== null &&
        entry.vehicleId === availabilityVehicleId,
    )
    setAnnouncement(message)
  }

  function pushEntry(entry: Omit<HistoryEntry, 'scrollTop'>, message: string) {
    saveCurrentScroll()
    const trimmed = historyRef.current.slice(0, indexRef.current + 1)
    const last = trimmed[trimmed.length - 1]
    if (last && last.stage === entry.stage && last.vehicleId === entry.vehicleId) {
      applyEntry(last, 'forward', message)
      return
    }
    restoreScrollRef.current = false
    historyRef.current = [...trimmed, { ...entry, scrollTop: 0 }]
    indexRef.current = historyRef.current.length - 1
    syncHistoryUi()
    applyEntry(historyRef.current[indexRef.current], 'forward', message)
  }

  function openGuide(path: DiscoveryPath) {
    setDiscoveryPath(path)
    setReachedGuide(true)
    trackShopperDemoStarted()
    pulseSignal()
    pushEntry(
      { stage: 'guide', vehicleId: null },
      path === 'ai'
        ? 'Research opened from the AI Overview citation. Cleveland Winter SUV Guide.'
        : 'Research opened from the organic search result. Cleveland Winter SUV Guide.',
    )
  }

  function openInventory() {
    setReachedInventory(true)
    trackShopperDemoInventory()
    pulseSignal()
    pushEntry({ stage: 'inventory', vehicleId }, 'Inventory entered. AWD SUV Inventory.')
  }

  function openVehicle(id: string) {
    const vehicle = vehicles.find((item) => item.id === id)
    if (!vehicle) return
    setReachedInventory(true)
    setReachedVehicle(true)
    setObservedVehicleId(id)
    trackShopperDemoVehicle()
    trackShopperDemoCompleted()
    pulseSignal()
    pushEntry(
      { stage: 'vehicle', vehicleId: id },
      `Vehicle considered. ${vehicle.name}, stock ${vehicle.stock}.`,
    )
  }

  function checkAvailability() {
    if (!selected) return
    setAvailabilityOpen(true)
    setAvailabilityVehicleId(selected.id)
    setReachedAvailability(true)
    setAnnouncement(
      `Availability checked for ${selected.name}, stock ${selected.stock}. This is not a completed lead.`,
    )
    trackShopperDemoAvailability()
                    pulseSignal()
    pulsePayoff()
    window.requestAnimationFrame(() => {
      const site = siteNode()
      const card = rootRef.current?.querySelector('.agency-demo-availability-card')
      if (site && card instanceof HTMLElement) {
        const siteRect = site.getBoundingClientRect()
        const cardRect = card.getBoundingClientRect()
        if (cardRect.bottom > siteRect.bottom - 8) {
          site.scrollTop += cardRect.bottom - siteRect.bottom + 16
        }
      }
      const measure = rootRef.current?.querySelector('.agency-demo-measure')
      if (measure instanceof HTMLElement && measure.scrollHeight > measure.clientHeight + 8) {
        const payoff = measure.querySelector('.agency-demo-payoff')
        if (payoff instanceof HTMLElement) {
          const overflow = payoff.getBoundingClientRect().bottom - measure.getBoundingClientRect().bottom
          if (overflow > 0) measure.scrollTop += overflow + 8
        }
      }
    })
  }

  function goBack() {
    if (indexRef.current === 0) return
    saveCurrentScroll()
    restoreScrollRef.current = true
    indexRef.current -= 1
    syncHistoryUi()
    const entry = historyRef.current[indexRef.current]
    applyEntry(entry, 'back', `Returned to ${pageTitle(entry.stage, vehicles.find((item) => item.id === entry.vehicleId) ?? null)}.`)
  }

  function goForward() {
    if (indexRef.current >= historyRef.current.length - 1) return
    saveCurrentScroll()
    restoreScrollRef.current = true
    indexRef.current += 1
    syncHistoryUi()
    const entry = historyRef.current[indexRef.current]
    applyEntry(
      entry,
      'forward',
      `Moved forward to ${pageTitle(entry.stage, vehicles.find((item) => item.id === entry.vehicleId) ?? null)}.`,
    )
  }

  function reloadPage() {
    const site = siteNode()
    if (site) site.scrollTop = 0
    const current = historyRef.current[indexRef.current]
    if (current) historyRef.current[indexRef.current] = { ...current, scrollTop: 0 }
    setAnnouncement(`Reloaded ${pageTitle(stage, selected)}.`)
  }

  function restart() {
    historyRef.current = [{ stage: 'search', vehicleId: null, scrollTop: 0 }]
    indexRef.current = 0
    restoreScrollRef.current = false
    syncHistoryUi()
    setDirection('back')
    setStage('search')
    setVehicleId(null)
    setObservedVehicleId(null)
    setDiscoveryPath(null)
    setReachedGuide(false)
    setReachedInventory(false)
    setReachedVehicle(false)
    setReachedAvailability(false)
    setAvailabilityOpen(false)
    setAvailabilityVehicleId(null)
    setSortKey('price-asc')
    setAwdOnly(true)
    setThreeRowOnly(false)
    setPayoffPulse(false)
    setAnnouncement('Journey restarted. Search results are showing. No website activity yet.')
    const site = siteNode()
    if (site) site.scrollTop = 0
  }

  function toggleAwd() {
    setAwdOnly((value) => {
      const next = !value
      setAnnouncement(next ? 'AWD filter applied.' : 'AWD filter removed.')
      return next
    })
  }

  function toggleThreeRow() {
    setThreeRowOnly((value) => {
      const next = !value
      setAnnouncement(next ? 'Three-row filter applied.' : 'Three-row filter removed.')
      return next
    })
  }

  function changeSort(next: SortKey) {
    setSortKey(next)
    const label =
      next === 'price-desc' ? 'price high to low' : next === 'stock' ? 'stock number' : 'price low to high'
    setAnnouncement(`Inventory sorted by ${label}.`)
  }

  function eventComplete(id: (typeof events)[number]['id']) {
    if (id === 'research') return reachedGuide
    if (id === 'inventory') return reachedInventory
    if (id === 'vehicle') return reachedVehicle && observed !== null
    return reachedAvailability && observed !== null
  }

  const latestEvent = [...events].reverse().find((event) => eventComplete(event.id))
  const intentKey = reachedAvailability
    ? 'acting'
    : reachedVehicle
      ? 'considering'
      : reachedInventory
        ? 'shopping'
        : reachedGuide
          ? 'researching'
          : 'unseen'
  const intentLabel = reachedAvailability
    ? 'Opportunity'
    : reachedVehicle
      ? 'Considering'
      : reachedInventory
        ? 'Shopping'
        : reachedGuide
          ? 'Researching'
          : 'Visible'
  const insightHeadline = reachedAvailability
    ? 'From a question to a stock number.'
    : reachedVehicle
      ? 'A stock number is now in play.'
      : reachedInventory
        ? 'Research became shopping.'
        : reachedGuide
          ? 'The research visit is now visible.'
          : 'Visible in search. Silent on the site.'
  const insightBody = reachedAvailability && observed
    ? `Availability interest on stock #${observed.stock}. Not a completed lead.`
    : reachedVehicle && observed
      ? `${observed.name} · ${observed.stock}`
      : reachedInventory
        ? 'The shopper moved from the buying guide into AWD inventory.'
        : reachedGuide
          ? `Entered through ${discoveryPhrase(discoveryPath)}.`
          : 'Example AI and organic presence. No website visit yet.'
  const currentViewLabel =
    stage === 'search'
      ? 'Search results'
      : stage === 'guide'
        ? 'Winter SUV Guide'
        : stage === 'inventory'
          ? 'AWD SUV Inventory'
          : selected
            ? `${selected.name} · ${selected.stock}`
            : 'Vehicle page'
  const nextHint = reachedAvailability
    ? 'The example journey is complete. Review the connected opportunity.'
    : stage === 'search'
      ? 'Open the Northline citation or organic result to follow this shopper.'
      : stage === 'guide'
        ? 'Shop available AWD SUVs to continue the journey.'
        : stage === 'inventory'
          ? 'Open a vehicle to continue the journey.'
          : 'Check availability to complete the example.'
  const title = pageTitle(stage, selected)
  const address = pageAddress(stage, selected)

  return (
    <div
      ref={rootRef}
      className={`agency-demo-stage${signal ? ' is-signaling' : ''}${reachedAvailability ? ' is-complete' : ''}${payoffPulse ? ' is-payoff' : ''}`}
      data-direction={direction}
      data-stage={stage}
      data-progress={completedCount}
      data-intent={intentKey}
      data-path={discoveryPath ?? 'none'}
    >
      <div className="agency-demo-progress" aria-label="Current shopper stage">
        <p className="agency-demo-label">Now viewing</p>
        <ol>
          <li className={stage === 'search' ? 'is-current' : reachedGuide ? 'is-complete' : ''}>
            Search
          </li>
          <li className={stage === 'guide' ? 'is-current' : reachedGuide ? 'is-complete' : ''}>
            Research
          </li>
          <li className={stage === 'inventory' ? 'is-current' : reachedInventory ? 'is-complete' : ''}>
            Inventory
          </li>
          <li className={stage === 'vehicle' ? 'is-current' : reachedVehicle ? 'is-complete' : ''}>
            Vehicle
          </li>
        </ol>
        <button type="button" className="agency-demo-restart" onClick={restart}>
          Restart journey
        </button>
      </div>

      <p className="agency-demo-example-note">
        Example visibility, not a verified ranking. {nextHint}
      </p>

      <div className="agency-demo-mobile-summary">
        <p>Dealership view</p>
        <ol>
          {events.map((event) => (
            <li key={event.id} className={eventComplete(event.id) ? 'is-complete' : ''}>
              {event.index}
            </li>
          ))}
        </ol>
        <p>{latestEvent ? latestEvent.title : 'Search visible · no website activity yet'}</p>
      </div>

      <div className="agency-demo-frame">
        <div className="agency-demo-shopper">
          <div className={`agency-demo-browser is-${stage}`}>
            <div className="agency-demo-browser-bar">
              <div className="agency-demo-browser-nav">
                <button
                  type="button"
                  className="agency-demo-browser-btn"
                  onClick={goBack}
                  disabled={!canGoBack}
                  aria-label="Back"
                >
                  ←
                </button>
                <button
                  type="button"
                  className="agency-demo-browser-btn"
                  onClick={goForward}
                  disabled={!canGoForward}
                  aria-label="Forward"
                >
                  →
                </button>
                <button
                  type="button"
                  className="agency-demo-browser-btn"
                  onClick={reloadPage}
                  aria-label="Reload page"
                >
                  ↻
                </button>
              </div>
              <div className="agency-demo-browser-meta">
                <p className="agency-demo-browser-title">{title}</p>
                <p className="agency-demo-browser-address" aria-label={`Address ${address}`}>
                  {address}
                </p>
              </div>
            </div>

            <div
              className="agency-demo-site"
              tabIndex={0}
              aria-label="Simulated website"
            >
              {stage === 'search' ? (
                <section className="agency-demo-search" aria-labelledby="demo-search-heading">
                  <div className="agency-demo-search-brand">
                    <strong>Search</strong>
                    <span>Cleveland</span>
                  </div>
                  <div className="agency-demo-search-bar">
                    <SearchIcon />
                    <p id="demo-search-query" className="agency-demo-search-query">
                      {QUERY}
                    </p>
                  </div>
                  <div className="agency-demo-search-tabs" aria-hidden="true">
                    <span className="is-active">All</span>
                    <span>Images</span>
                    <span>News</span>
                    <span>Maps</span>
                  </div>
                  <h3 ref={stageHeadingRef} tabIndex={-1} id="demo-search-heading">
                    Search results
                  </h3>

                  <section className="agency-demo-aio" aria-labelledby="demo-aio-heading">
                    <div className="agency-demo-aio-main">
                      <p className="agency-demo-aio-kicker">
                        <SparkIcon />
                        AI Overview
                      </p>
                      <h4 id="demo-aio-heading">What matters for a family SUV in a Cleveland winter</h4>
                      <p>
                        Shoppers usually compare <strong>all-wheel drive</strong>,{' '}
                        <strong>winter traction</strong>, passenger space and cold-weather comfort
                        before visiting a lot. Three-row seating helps family travel. A compact AWD
                        SUV can be easier for daily driving.
                      </p>
                      <div className="agency-demo-aio-inline" aria-hidden="true">
                        <span>Edmunds</span>
                        <span>Car and Driver</span>
                        <span>Northline Motors</span>
                      </div>
                    </div>
                    <div className="agency-demo-aio-rail">
                      <p className="agency-demo-aio-sources-label">Sources</p>
                      <div className="agency-demo-aio-sources">
                        <span>
                          <i>E</i>
                          Edmunds
                        </span>
                        <span>
                          <i>CD</i>
                          Car and Driver
                        </span>
                        <button type="button" className="agency-demo-aio-source" onClick={() => openGuide('ai')}>
                          <img
                            src="/images/northline-family-suv.webp"
                            alt=""
                            width={1600}
                            height={1067}
                          />
                          <span>
                            <small>northlinemotors.example</small>
                            Choosing the Right SUV for Cleveland Winters
                            <em>Northline Motors · Buyer research</em>
                          </span>
                        </button>
                      </div>
                    </div>
                  </section>

                  <button type="button" className="agency-demo-serp" onClick={() => openGuide('organic')}>
                    <span className="agency-demo-serp-source">
                      <span className="agency-demo-monogram" aria-hidden="true">
                        NM
                      </span>
                      <span>
                        Northline Motors
                        <small>northlinemotors.example › research › best-awd-suvs</small>
                      </span>
                    </span>
                    <span className="agency-demo-serp-body">
                      <span>
                        <span className="agency-demo-serp-title">
                          Choosing the Right SUV for Cleveland Winters
                        </span>
                        <span className="agency-demo-serp-desc">
                          Compare all-wheel-drive options, passenger space and winter-ready features
                          for your family&apos;s next SUV.
                        </span>
                      </span>
                      <img
                        src="/images/northline-family-suv.webp"
                        alt=""
                        width={1600}
                        height={1067}
                      />
                    </span>
                  </button>
                  {supportingResults.map((result) => (
                    <article key={result.domain} className="agency-demo-serp-quiet">
                      <p className="agency-demo-serp-source">
                        <span className="agency-demo-favicon" aria-hidden="true">
                          {result.mark}
                        </span>
                        <span>
                          {result.source}
                          <small>{result.domain}</small>
                        </span>
                      </p>
                      <h4>{result.title}</h4>
                      <p>{result.snippet}</p>
                    </article>
                  ))}
                </section>
              ) : null}

              {stage === 'guide' ? (
                <article className="agency-demo-guide">
                  <header className="agency-demo-dealer-bar">
                    <div>
                      <p className="agency-demo-site-name">Northline</p>
                      <p className="agency-demo-site-market">Northline USA · Cleveland</p>
                    </div>
                    <nav aria-label="Dealership">
                      <span className="is-active">Research</span>
                      <button type="button" onClick={openInventory}>
                        Inventory
                      </button>
                      <span>Cleveland</span>
                    </nav>
                  </header>
                  <p className="agency-demo-guide-utility">
                    <span>2026 buyer guide</span>
                    <span>Family SUV research</span>
                    <span>Cleveland winters</span>
                  </p>
                  <div className="agency-demo-guide-hero">
                    <div className="agency-demo-guide-hero-copy">
                      <p>Winter SUV guide</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        Choosing the Right SUV for Cleveland Winters
                      </h3>
                      <div className="agency-demo-guide-answer">
                        <p className="agency-demo-guide-kicker">The short answer</p>
                        <p className="agency-demo-guide-lede">
                          Start with all-weather capability, passenger space and cargo needs. Then
                          compare the two AWD SUVs on the Northline lot.
                        </p>
                        <button type="button" className="agency-demo-site-btn is-primary" onClick={openInventory}>
                          Shop Available AWD SUVs
                        </button>
                      </div>
                    </div>
                    <figure className="agency-demo-guide-hero-visual">
                      <img
                        src="/images/northline-family-suv.webp"
                        alt="Silver family SUV on a winter city street."
                        width={1600}
                        height={1067}
                      />
                      <figcaption>Family SUV research</figcaption>
                    </figure>
                  </div>
                  <section className="agency-demo-consider" aria-labelledby="demo-consider-heading">
                    <h4 id="demo-consider-heading">What matters most for this winter?</h4>
                    <div className="agency-demo-consider-grid">
                      {considerations.map((item) => (
                        <article key={item.id}>
                          <span className="agency-demo-consider-icon" aria-hidden="true">
                            <TileIcon id={item.id} />
                          </span>
                          <h5>{item.title}</h5>
                          <p>{item.copy}</p>
                        </article>
                      ))}
                    </div>
                  </section>
                  <section className="agency-demo-guide-compare" aria-labelledby="demo-compare-heading">
                    <h4 id="demo-compare-heading">Two AWD options on the Northline lot</h4>
                    <div className="agency-demo-compare">
                      {vehicles.map((vehicle) => (
                        <figure key={vehicle.id}>
                          <img src={vehicle.image} alt={vehicle.alt} width={960} height={640} />
                          <figcaption>
                            <strong>{vehicle.name}</strong>
                            <span className="agency-demo-compare-price">{formatPrice(vehicle.price)}</span>
                            <span>
                              {vehicle.drivetrain} · {vehicle.seating}
                            </span>
                            <span>Stock {vehicle.stock}</span>
                            <span>{vehicle.distinction}</span>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                  <section className="agency-demo-guide-close">
                    <div>
                      <p className="agency-demo-guide-kicker">Matching inventory</p>
                      <h4>See the AWD SUVs behind this guide</h4>
                      <p>
                        White compact SUV and silver family SUV, with example pricing, stock numbers
                        and availability.
                      </p>
                    </div>
                    <button type="button" className="agency-demo-site-btn is-primary" onClick={openInventory}>
                      Shop Available AWD SUVs
                    </button>
                  </section>
                </article>
              ) : null}

              {stage === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <header className="agency-demo-dealer-bar">
                    <div>
                      <p className="agency-demo-site-name">Northline</p>
                      <p className="agency-demo-site-market">Northline USA · Cleveland</p>
                    </div>
                    <nav aria-label="Dealership">
                      <button type="button" onClick={openGuide.bind(null, discoveryPath ?? 'organic')}>
                        Research
                      </button>
                      <span className="is-active">Inventory</span>
                      <span>Cleveland</span>
                    </nav>
                  </header>
                  <p className="agency-demo-crumb">
                    <button type="button" onClick={openGuide.bind(null, discoveryPath ?? 'organic')}>
                      Research
                    </button>
                    <span> / Inventory / AWD SUVs</span>
                  </p>
                  <div className="agency-demo-vsrp-head">
                    <h3 ref={stageHeadingRef} tabIndex={-1}>
                      AWD SUV Inventory
                    </h3>
                    <p>
                      {visibleVehicles.length} matching vehicle{visibleVehicles.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <p className="agency-demo-inventory-lede">
                    These example listings match the winter guide: all-wheel drive, in stock, and
                    ready for a closer look.
                  </p>
                  <div className="agency-demo-filters">
                    <button
                      type="button"
                      className={awdOnly ? 'is-active' : ''}
                      aria-pressed={awdOnly}
                      onClick={toggleAwd}
                    >
                      AWD
                    </button>
                    <button
                      type="button"
                      className={threeRowOnly ? 'is-active' : ''}
                      aria-pressed={threeRowOnly}
                      onClick={toggleThreeRow}
                    >
                      Three-row
                    </button>
                    <label>
                      Sort
                      <select
                        value={sortKey}
                        onChange={(event) => changeSort(event.target.value as SortKey)}
                      >
                        <option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option>
                        <option value="stock">Stock number</option>
                      </select>
                    </label>
                  </div>
                  {visibleVehicles.length ? (
                    <ul className="agency-demo-listings">
                      {visibleVehicles.map((vehicle) => (
                        <li key={vehicle.id}>
                          <img
                            className="agency-demo-listing-photo"
                            src={vehicle.image}
                            alt={vehicle.alt}
                            width={960}
                            height={640}
                            loading="lazy"
                            decoding="async"
                          />
                          <div>
                            <p className="agency-demo-badge">AWD</p>
                            <p className="agency-demo-stock">Stock {vehicle.stock}</p>
                            <h4>{vehicle.name}</h4>
                            <p className="agency-demo-price">{formatPrice(vehicle.price)}</p>
                            <button
                              type="button"
                              className="agency-demo-site-btn is-primary"
                              onClick={() => openVehicle(vehicle.id)}
                            >
                              View Vehicle
                            </button>
                            <p>
                              {vehicle.drivetrain} · {vehicle.seating}
                            </p>
                            <p className="agency-demo-availability">{vehicle.availability}</p>
                            <ul className="agency-demo-listing-features">
                              {vehicle.features.map((feature) => (
                                <li key={feature}>{feature}</li>
                              ))}
                            </ul>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="agency-demo-empty">No vehicles match those filters.</p>
                  )}
                </div>
              ) : null}

              {stage === 'vehicle' && selected ? (
                <article className="agency-demo-vdp">
                  <header className="agency-demo-dealer-bar">
                    <div>
                      <p className="agency-demo-site-name">Northline</p>
                      <p className="agency-demo-site-market">Northline USA · Cleveland</p>
                    </div>
                    <nav aria-label="Dealership">
                      <button type="button" onClick={openGuide.bind(null, discoveryPath ?? 'organic')}>
                        Research
                      </button>
                      <button type="button" onClick={openInventory}>
                        Inventory
                      </button>
                      <span className="is-active">Vehicle</span>
                    </nav>
                  </header>
                  <p className="agency-demo-crumb">
                    <button type="button" onClick={openInventory}>
                      Inventory
                    </button>
                    <span>
                      {' '}
                      / {selected.name} / {selected.stock}
                    </span>
                  </p>
                  <div className="agency-demo-vdp-layout">
                    <img
                      className="agency-demo-vdp-photo"
                      src={selected.image}
                      alt={selected.alt}
                      width={960}
                      height={640}
                      decoding="async"
                    />
                    <div>
                      <p className="agency-demo-badge">AWD · {selected.availability}</p>
                      <p className="agency-demo-stock">Stock {selected.stock}</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        {selected.name}
                      </h3>
                      <p className="agency-demo-price">{formatPrice(selected.price)}</p>
                      <dl className="agency-demo-specs">
                        <div>
                          <dt>Drivetrain</dt>
                          <dd>{selected.drivetrain}</dd>
                        </div>
                        <div>
                          <dt>Seating</dt>
                          <dd>{selected.seating}</dd>
                        </div>
                      </dl>
                      <button
                        type="button"
                        className="agency-demo-site-btn is-convert"
                        onClick={checkAvailability}
                        disabled={availabilityOpen}
                      >
                        {availabilityOpen ? 'Availability requested' : 'Check Availability'}
                      </button>
                      {availabilityOpen ? (
                        <div className="agency-demo-availability-card" role="status">
                          <p>Availability check started</p>
                          <p>
                            {selected.name} · Stock {selected.stock}
                          </p>
                          <p>No personal information is collected. This is not a completed lead.</p>
                        </div>
                      ) : null}
                      <ul className="agency-demo-features">
                        {selected.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                      <p>{selected.summary}</p>
                      <p>{selected.distinction}</p>
                    </div>
                  </div>
                  <section className="agency-demo-vdp-more">
                    <h4>Winter shopping notes</h4>
                    <p>
                      This example listing stays tied to the same stock number, price and equipment
                      shown in inventory. {selected.distinction}
                    </p>
                    <p>
                      Checking availability records interest in this vehicle. It does not create a
                      lead or collect personal information.
                    </p>
                    <button type="button" className="agency-demo-site-btn" onClick={openInventory}>
                      Back to AWD inventory
                    </button>
                  </section>
                </article>
              ) : null}
            </div>
          </div>
        </div>

        <div className="agency-demo-bridge" aria-hidden="true">
          <span className="agency-demo-signal" />
        </div>

        <aside
          className="agency-demo-measure"
          aria-labelledby="demo-measure-heading"
          data-intent={intentKey}
        >
          <div className="agency-demo-measure-head">
            <p className="agency-demo-measure-kicker">Dealership intelligence</p>
            <p className="agency-demo-intent">{intentLabel}</p>
          </div>
          <h3 id="demo-measure-heading">{insightHeadline}</h3>
          <p className="agency-demo-insight-body">{insightBody}</p>

          <ol className="agency-demo-map" aria-label="Observed journey">
            <li className="is-complete" data-tone="discovery">
              <span>00</span>
              <p>Search</p>
            </li>
            {events.map((event) => (
              <li
                key={event.id}
                className={eventComplete(event.id) ? 'is-complete' : ''}
                data-tone={event.id}
              >
                <span>{eventComplete(event.id) ? <CheckIcon /> : event.index}</span>
                <p>{event.short}</p>
              </li>
            ))}
          </ol>

          <div className="agency-demo-tiles">
            <article className="agency-demo-tile is-complete" data-tone="discovery">
              <span className="agency-demo-tile-icon">
                <TileIcon id="discovery" />
              </span>
              <div>
                <p>AI and organic visibility</p>
                <strong>AI answer and organic presence</strong>
                <span>{QUERY}</span>
              </div>
              <span className="agency-demo-tile-check" aria-hidden="true">
                <CheckIcon />
              </span>
            </article>

            <article
              className={`agency-demo-tile${reachedGuide ? ' is-complete' : ''}`}
              data-tone="research"
            >
              <span className="agency-demo-tile-icon">
                <TileIcon id="research" />
              </span>
              <div>
                <p>Research engagement</p>
                <strong>{reachedGuide ? 'Winter SUV Guide' : 'Waiting for a website visit'}</strong>
                <span>{reachedGuide ? discoveryLabel(discoveryPath) : 'Discovery pathway not selected'}</span>
              </div>
              {reachedGuide ? (
                <span className="agency-demo-tile-check" aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
            </article>

            <article
              className={`agency-demo-tile${reachedInventory ? ' is-complete' : ''}`}
              data-tone="inventory"
            >
              <span className="agency-demo-tile-icon">
                <TileIcon id="inventory" />
              </span>
              <div>
                <p>Inventory engagement</p>
                <strong>{reachedInventory ? 'AWD SUV inventory' : 'Still in research'}</strong>
                <span>{reachedInventory ? 'Research led to shopping' : 'Inventory not opened yet'}</span>
              </div>
              {reachedInventory ? (
                <span className="agency-demo-tile-check" aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
            </article>

            <article
              className={`agency-demo-tile${reachedVehicle && observed ? ' is-complete' : ''}`}
              data-tone="vehicle"
            >
              {reachedVehicle && observed ? (
                <img src={observed.image} alt="" width={960} height={640} />
              ) : (
                <span className="agency-demo-tile-icon">
                  <TileIcon id="vehicle" />
                </span>
              )}
              <div>
                <p>Vehicle consideration</p>
                <strong>{reachedVehicle && observed ? observed.name : 'No vehicle selected'}</strong>
                <span>
                  {reachedVehicle && observed
                    ? `${observed.stock} · ${formatPrice(observed.price)}`
                    : 'Open a listing to capture consideration'}
                </span>
              </div>
              {reachedVehicle && observed ? (
                <span className="agency-demo-tile-check" aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
            </article>

            <article
              className={`agency-demo-tile${reachedAvailability ? ' is-complete' : ''}`}
              data-tone="availability"
            >
              <span className="agency-demo-tile-icon">
                <TileIcon id="availability" />
              </span>
              <div>
                <p>Availability interest</p>
                <strong>{reachedAvailability ? 'Checked · not a lead' : 'No availability action yet'}</strong>
                <span>
                  {reachedAvailability
                    ? 'Interest recorded. No personal information collected.'
                    : 'Completes only after Check Availability'}
                </span>
              </div>
              {reachedAvailability ? (
                <span className="agency-demo-tile-check" aria-hidden="true">
                  <CheckIcon />
                </span>
              ) : null}
            </article>
          </div>

          <div className="agency-demo-now">
            <p>Shopper is viewing</p>
            <p>{currentViewLabel}</p>
          </div>

          <div className="agency-demo-payoff-slot">
            {reachedAvailability && observed ? (
              <div className="agency-demo-payoff">
                <p>Can your reporting show you the whole journey?</p>
                <div className="agency-demo-payoff-actions">
                  <a href="#opportunity-review" className="agency-btn" data-review-cta="journey">
                    Review My Dealership →
                  </a>
                  <a href="/seo-services#authority-experiences" className="agency-demo-text-link">
                    Explore How It Works →
                  </a>
                </div>
              </div>
            ) : reachedVehicle && observed ? (
              <div className="agency-demo-payoff">
                <p>Can your current reporting show you that?</p>
                <div className="agency-demo-payoff-actions">
                  <a href="#opportunity-review" className="agency-btn" data-review-cta="journey">
                    Review My Dealership →
                  </a>
                  <a href="/seo-services#authority-experiences" className="agency-demo-text-link">
                    Explore How It Works →
                  </a>
                </div>
              </div>
            ) : (
              <p className="agency-demo-measure-note">
                Search can put the dealership in the answer. The useful story begins on the website.
              </p>
            )}
          </div>
        </aside>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
