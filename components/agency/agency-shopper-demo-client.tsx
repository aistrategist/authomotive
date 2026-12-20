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

type HistoryEntry = {
  stage: DemoStage
  vehicleId: string | null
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

export function AgencyShopperDemoClient() {
  const [stage, setStage] = useState<DemoStage>('search')
  const [direction, setDirection] = useState<Direction>('forward')
  const [vehicleId, setVehicleId] = useState<string | null>(null)
  const [observedVehicleId, setObservedVehicleId] = useState<string | null>(null)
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
  const [historyIndex, setHistoryIndex] = useState(0)
  const [historyLength, setHistoryLength] = useState(1)
  const [announcement, setAnnouncement] = useState(
    'Search results for a Cleveland winter SUV question. The dealership has no website activity yet.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const skipFocusRef = useRef(true)
  const historyRef = useRef<HistoryEntry[]>([{ stage: 'search', vehicleId: null }])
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
    if (site instanceof HTMLElement) site.scrollTop = 0
    if (skipFocusRef.current) {
      skipFocusRef.current = false
      return
    }
    stageHeadingRef.current?.focus({ preventScroll: true })
  }, [stage, vehicleId, historyIndex])

  function pulseSignal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setSignal(true)
    window.setTimeout(() => setSignal(false), 780)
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

  function pushEntry(entry: HistoryEntry, message: string) {
    const trimmed = historyRef.current.slice(0, indexRef.current + 1)
    const last = trimmed[trimmed.length - 1]
    if (last && last.stage === entry.stage && last.vehicleId === entry.vehicleId) {
      applyEntry(entry, 'forward', message)
      return
    }
    historyRef.current = [...trimmed, entry]
    indexRef.current = historyRef.current.length - 1
    syncHistoryUi()
    applyEntry(entry, 'forward', message)
  }

  function openGuide() {
    setReachedGuide(true)
    trackShopperDemoStarted()
    pulseSignal()
    pushEntry({ stage: 'guide', vehicleId: null }, 'Research opened. Cleveland Winter SUV Guide.')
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
  }

  function goBack() {
    if (indexRef.current === 0) return
    indexRef.current -= 1
    syncHistoryUi()
    const entry = historyRef.current[indexRef.current]
    applyEntry(entry, 'back', `Returned to ${pageTitle(entry.stage, vehicles.find((item) => item.id === entry.vehicleId) ?? null)}.`)
  }

  function goForward() {
    if (indexRef.current >= historyRef.current.length - 1) return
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
    const site = rootRef.current?.querySelector('.agency-demo-site')
    if (site instanceof HTMLElement) site.scrollTop = 0
    setAnnouncement(`Reloaded ${pageTitle(stage, selected)}.`)
  }

  function restart() {
    historyRef.current = [{ stage: 'search', vehicleId: null }]
    indexRef.current = 0
    syncHistoryUi()
    setDirection('back')
    setStage('search')
    setVehicleId(null)
    setObservedVehicleId(null)
    setReachedGuide(false)
    setReachedInventory(false)
    setReachedVehicle(false)
    setReachedAvailability(false)
    setAvailabilityOpen(false)
    setAvailabilityVehicleId(null)
    setSortKey('price-asc')
    setAwdOnly(true)
    setThreeRowOnly(false)
    setAnnouncement('Journey restarted. Search results are showing. No website activity yet.')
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

  function eventDetail(id: (typeof events)[number]['id']) {
    if (id === 'research' && reachedGuide) return 'Cleveland Winter SUV Guide'
    if (id === 'inventory' && reachedInventory) return 'AWD SUV Inventory'
    if (id === 'vehicle' && reachedVehicle && observed) return `${observed.name} · ${observed.stock}`
    if (id === 'availability' && reachedAvailability && observed) {
      return `${observed.name} · ${observed.stock}`
    }
    return events.find((event) => event.id === id)?.pending ?? ''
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
    ? 'Acting'
    : reachedVehicle
      ? 'Considering'
      : reachedInventory
        ? 'Shopping'
        : reachedGuide
          ? 'Researching'
          : 'Unseen'
  const insightHeadline = reachedAvailability
    ? 'The dealership can now see the journey.'
    : reachedVehicle
      ? 'A specific vehicle is now in consideration.'
      : reachedInventory
        ? 'The shopper moved from reading to shopping.'
        : reachedGuide
          ? 'A research visit just became visible.'
          : 'The dealership sees nothing yet.'
  const insightBody = reachedAvailability && observed
    ? `Five moments now connect: the winter search, the SUV guide, AWD inventory, stock #${observed.stock}, and an availability check. That last action is intent, not a completed lead.`
    : reachedVehicle && observed
      ? `Your Cleveland Winter SUV Guide brought this shopper to stock #${observed.stock}.`
      : reachedInventory
        ? 'Research created a path into AWD inventory. This is the moment most reporting loses the story.'
        : reachedGuide
          ? 'This shopper is comparing family SUVs for Cleveland winters. The dealership can now see that research.'
          : 'A search is happening. Until the shopper opens a dealership page, traditional reporting stays quiet.'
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
  const title = pageTitle(stage, selected)
  const address = pageAddress(stage, selected)

  return (
    <div
      ref={rootRef}
      className={`agency-demo-stage${signal ? ' is-signaling' : ''}${reachedAvailability ? ' is-complete' : ''}`}
      data-direction={direction}
      data-stage={stage}
      data-progress={completedCount}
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

      <div className="agency-demo-mobile-summary">
        <p>Dealership view</p>
        <ol>
          {events.map((event) => (
            <li key={event.id} className={eventComplete(event.id) ? 'is-complete' : ''}>
              {event.index}
            </li>
          ))}
        </ol>
        <p>{latestEvent ? latestEvent.title : 'No website activity yet'}</p>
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

            <div className="agency-demo-site">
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
                  <p className="agency-demo-search-count">Example results for this shopper question</p>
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
                  <button type="button" className="agency-demo-serp" onClick={openGuide}>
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
                        <span className="agency-demo-serp-hint">Follow this shopper</span>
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
                      <span>Visit</span>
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
                  <p className="agency-demo-guide-kicker">Winter buying guide</p>
                  <p className="agency-demo-guide-lede">
                    Lake-effect snow and untreated side streets make all-wheel drive, passenger space
                    and winter-ready features more useful than appearance packages.
                  </p>
                  <div className="agency-demo-compare">
                    {vehicles.map((vehicle) => (
                      <figure key={vehicle.id}>
                        <img
                          src={vehicle.image}
                          alt={vehicle.alt}
                          width={960}
                          height={640}
                        />
                        <figcaption>
                          <strong>{vehicle.name}</strong>
                          <span>
                            {vehicle.drivetrain} · {vehicle.seating}
                          </span>
                          <span>{formatPrice(vehicle.price)}</span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                  <button type="button" className="agency-demo-site-btn" onClick={openInventory}>
                    See matching AWD inventory →
                  </button>
                </article>
              ) : null}

              {stage === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <header className="agency-demo-dealer-bar">
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <nav aria-label="Dealership">
                      <button type="button" onClick={openGuide}>
                        Research
                      </button>
                      <span className="is-active">Inventory</span>
                      <span>Visit</span>
                    </nav>
                  </header>
                  <p className="agency-demo-crumb">
                    <button type="button" onClick={openGuide}>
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
                            <p>
                              {vehicle.drivetrain} · {vehicle.seating}
                            </p>
                            <p className="agency-demo-availability">{vehicle.availability}</p>
                            <button
                              type="button"
                              className="agency-demo-site-btn"
                              onClick={() => openVehicle(vehicle.id)}
                            >
                              View Vehicle
                            </button>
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
                      <button type="button" onClick={openGuide}>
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
                      <ul className="agency-demo-features">
                        {selected.features.map((feature) => (
                          <li key={feature}>{feature}</li>
                        ))}
                      </ul>
                      <p>{selected.summary}</p>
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
                    </div>
                  </div>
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
            <li className={reachedGuide || stage === 'search' ? 'is-complete' : ''}>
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
              <span>Discovery</span>
              {QUERY}
            </p>
            {reachedGuide ? (
              <p className="is-complete">
                <span>Research interest</span>
                AWD, cabin space, winter features
              </p>
            ) : (
              <p>
                <span>Research interest</span>
                Not visible yet
              </p>
            )}
            {reachedInventory ? (
              <p className="is-complete">
                <span>Shopping intent</span>
                AWD SUV inventory
              </p>
            ) : reachedGuide ? (
              <p>
                <span>Shopping intent</span>
                Still in research
              </p>
            ) : null}
            {reachedVehicle && observed ? (
              <p className="is-complete">
                <span>Vehicle preference</span>
                {observed.name} · {observed.stock}
              </p>
            ) : reachedInventory ? (
              <p>
                <span>Vehicle preference</span>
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
                <p>Five moments. One connected opportunity.</p>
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
                Every shopper leaves signals. The useful ones appear here as the journey unfolds.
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
