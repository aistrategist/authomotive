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
    title: 'AWD capability',
    copy: 'All-wheel drive helps the vehicle put power down when Cleveland streets are wet, slushy or only partly cleared.',
  },
  {
    title: 'Winter traction',
    copy: 'Tires and an all-weather package matter as much as the drivetrain once lake-effect snow reaches untreated side streets.',
  },
  {
    title: 'Passenger space',
    copy: 'A five-seat cabin can cover daily driving. Three-row seating is the clearer choice when the household regularly travels together.',
  },
  {
    title: 'Cargo capacity',
    copy: 'Winter gear, groceries and family trips all compete for cargo room. Compare the space you actually use, not just the brochure photo.',
  },
  {
    title: 'Cold-weather comfort',
    copy: 'Heated front seats and a cabin that warms quickly make early departures easier during a long Cleveland winter.',
  },
  {
    title: 'Safety and convenience',
    copy: 'A higher seating position, predictable controls and everyday visibility are practical advantages on dark winter mornings.',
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
    ? 'From discovery to opportunity. Connected.'
    : reachedVehicle
      ? 'A specific vehicle is now in consideration.'
      : reachedInventory
        ? 'The shopper moved from reading to shopping.'
        : reachedGuide
          ? 'A research visit just became visible.'
          : 'Search visibility is present. Website activity is not.'
  const insightBody = reachedAvailability && observed
    ? `Search visibility, ${discoveryPhrase(discoveryPath)}, research, inventory, stock #${observed.stock} and availability now connect. This is intent, not a completed lead.`
    : reachedVehicle && observed
      ? `Your Cleveland Winter SUV Guide brought this shopper to stock #${observed.stock}.`
      : reachedInventory
        ? 'Research created a path into AWD inventory. This is the moment most reporting loses the story.'
        : reachedGuide
          ? `This shopper entered through ${discoveryPhrase(discoveryPath)} and is comparing family SUVs for Cleveland winters.`
          : 'Example AI and organic visibility can put Northline in front of this shopper. Until a dealership page opens, website reporting stays quiet.'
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
    >
      <div className="agency-demo-progress" aria-label="Journey progress">
        <p className="agency-demo-label">Interactive journey</p>
        <ol>
          <li className={stage === 'search' ? 'is-current' : reachedGuide ? 'is-complete' : ''}>
            01 Search
          </li>
          <li className={stage === 'guide' ? 'is-current' : reachedGuide ? 'is-complete' : ''}>
            02 Research
          </li>
          <li className={stage === 'inventory' ? 'is-current' : reachedInventory ? 'is-complete' : ''}>
            03 Inventory
          </li>
          <li className={stage === 'vehicle' ? 'is-current' : reachedVehicle ? 'is-complete' : ''}>
            04 Vehicle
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
                    <p className="agency-demo-aio-kicker">AI Overview</p>
                    <h4 id="demo-aio-heading">What matters for a family SUV in a Cleveland winter</h4>
                    <p>
                      Shoppers usually compare all-wheel drive, winter traction, passenger space and
                      cold-weather comfort before visiting a lot. Three-row seating helps family
                      travel. A compact AWD SUV can be easier for daily driving.
                    </p>
                    <p className="agency-demo-aio-sources-label">Sources</p>
                    <div className="agency-demo-aio-sources">
                      <span>Edmunds</span>
                      <span>Car and Driver</span>
                      <button type="button" className="agency-demo-aio-source" onClick={() => openGuide('ai')}>
                        <span className="agency-demo-monogram" aria-hidden="true">
                          NM
                        </span>
                        <span>
                          Northline Motors
                          <small>Choosing the Right SUV for Cleveland Winters</small>
                        </span>
                      </button>
                    </div>
                  </section>

                  <article className="agency-demo-serp-quiet">
                    <p className="agency-demo-serp-source">
                      <span className="agency-demo-favicon" aria-hidden="true">
                        {supportingResults[0].mark}
                      </span>
                      <span>
                        {supportingResults[0].source}
                        <small>{supportingResults[0].domain}</small>
                      </span>
                    </p>
                    <h4>{supportingResults[0].title}</h4>
                    <p>{supportingResults[0].snippet}</p>
                  </article>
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
                  {supportingResults.slice(1).map((result) => (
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
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <nav aria-label="Dealership">
                      <span className="is-active">Research</span>
                      <button type="button" onClick={openInventory}>
                        Inventory
                      </button>
                      <span>Cleveland</span>
                    </nav>
                  </header>
                  <div className="agency-demo-guide-hero">
                    <img
                      src="/images/northline-family-suv.webp"
                      alt="Silver family SUV on a winter city street."
                      width={1600}
                      height={1067}
                    />
                    <div>
                      <p>Buyer research · Cleveland</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        Choosing the Right SUV for Cleveland Winters
                      </h3>
                    </div>
                  </div>
                  <div className="agency-demo-guide-intro">
                    <p className="agency-demo-guide-kicker">Winter buying guide</p>
                    <p className="agency-demo-guide-lede">
                      Lake-effect snow and untreated side streets make all-wheel drive, passenger
                      space and winter-ready features more useful than appearance packages.
                    </p>
                    <button type="button" className="agency-demo-site-btn is-primary" onClick={openInventory}>
                      Shop Available AWD SUVs
                    </button>
                  </div>
                  <section className="agency-demo-consider" aria-labelledby="demo-consider-heading">
                    <h4 id="demo-consider-heading">What to compare before you visit the lot</h4>
                    <div className="agency-demo-consider-grid">
                      {considerations.map((item) => (
                        <article key={item.title}>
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
                            <span>
                              {vehicle.drivetrain} · {vehicle.seating}
                            </span>
                            <span>{formatPrice(vehicle.price)}</span>
                            <span>{vehicle.distinction}</span>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                  <section className="agency-demo-guide-close">
                    <h4>See the matching inventory</h4>
                    <p>
                      The AWD inventory lists the white compact SUV and silver family SUV with
                      current example pricing, stock numbers and availability.
                    </p>
                    <button type="button" className="agency-demo-site-btn is-primary" onClick={openInventory}>
                      Shop Available AWD SUVs
                    </button>
                  </section>
                </article>
              ) : null}

              {stage === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <header className="agency-demo-dealer-bar">
                    <p className="agency-demo-site-name">Northline Motors</p>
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
                    <p className="agency-demo-site-name">Northline Motors</p>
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
            <li className="is-complete">
              <span>00</span>
              <p>Search</p>
            </li>
            {events.map((event) => (
              <li key={event.id} className={eventComplete(event.id) ? 'is-complete' : ''}>
                <span>{event.index}</span>
                <p>{event.short}</p>
              </li>
            ))}
          </ol>

          <div className="agency-demo-layers">
            <p className="is-complete">
              <span>Search visibility</span>
              Example AI answer and organic presence
            </p>
            <p className="is-complete">
              <span>Shopper query</span>
              {QUERY} · Cleveland
            </p>
            {discoveryPath ? (
              <p className="is-complete">
                <span>Discovery pathway</span>
                {discoveryLabel(discoveryPath)}
              </p>
            ) : (
              <p>
                <span>Discovery pathway</span>
                No Northline click yet
              </p>
            )}
            {reachedGuide ? (
              <p className="is-complete">
                <span>Research interest</span>
                AWD, cabin space, winter features
              </p>
            ) : (
              <p>
                <span>Research interest</span>
                Website visit has not started
              </p>
            )}
            {reachedInventory ? (
              <p className="is-complete">
                <span>Inventory engagement</span>
                AWD SUV inventory
              </p>
            ) : reachedGuide ? (
              <p>
                <span>Inventory engagement</span>
                Still in research
              </p>
            ) : null}
            {reachedVehicle && observed ? (
              <p className="is-complete">
                <span>Vehicle consideration</span>
                {observed.name} · {observed.stock} · {formatPrice(observed.price)}
              </p>
            ) : reachedInventory ? (
              <p>
                <span>Vehicle consideration</span>
                No vehicle yet
              </p>
            ) : null}
            {reachedAvailability ? (
              <p className="is-complete">
                <span>Availability interest</span>
                Checked · not a lead
              </p>
            ) : reachedVehicle ? (
              <p>
                <span>Availability interest</span>
                No availability action yet
              </p>
            ) : null}
          </div>

          <div className="agency-demo-now">
            <p>Shopper is viewing</p>
            <p>{currentViewLabel}</p>
            {observed && reachedVehicle ? (
              <p className="agency-demo-now-vehicle">
                Observed vehicle · {observed.name} · {formatPrice(observed.price)}
              </p>
            ) : null}
          </div>

          <div className="agency-demo-payoff-slot">
            {reachedAvailability && observed ? (
              <div className="agency-demo-payoff">
                <p>Your shopper&apos;s journey is no longer a blind spot.</p>
                <p className="agency-demo-payoff-question">
                  What if your reporting could show the whole journey?
                </p>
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
                <p>
                  Your Cleveland Winter SUV Guide brought this shopper to stock #{observed.stock}.
                </p>
                <p className="agency-demo-payoff-question">
                  Can your current reporting show you that?
                </p>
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
                Search visibility can put the dealership in the answer. The useful story begins when
                the shopper enters the website.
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
