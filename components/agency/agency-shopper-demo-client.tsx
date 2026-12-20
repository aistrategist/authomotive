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

export function AgencyShopperDemoClient() {
  const [stage, setStage] = useState<DemoStage>('search')
  const [direction, setDirection] = useState<Direction>('forward')
  const [vehicleId, setVehicleId] = useState<string | null>(null)
  const [reachedGuide, setReachedGuide] = useState(false)
  const [reachedInventory, setReachedInventory] = useState(false)
  const [reachedVehicle, setReachedVehicle] = useState(false)
  const [reachedAvailability, setReachedAvailability] = useState(false)
  const [availabilityOpen, setAvailabilityOpen] = useState(false)
  const [sortKey, setSortKey] = useState<SortKey>('price-asc')
  const [awdOnly, setAwdOnly] = useState(true)
  const [threeRowOnly, setThreeRowOnly] = useState(false)
  const [signal, setSignal] = useState(false)
  const [announcement, setAnnouncement] = useState(
    'Search results for a Cleveland winter SUV question. The dealership has no website activity yet.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const skipFocusRef = useRef(true)
  const liveId = useId()
  const selected = vehicles.find((vehicle) => vehicle.id === vehicleId) ?? null
  const completedCount = [reachedGuide, reachedInventory, reachedVehicle, reachedAvailability].filter(
    Boolean,
  ).length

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
  }, [stage])

  function pulseSignal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setSignal(true)
    window.setTimeout(() => setSignal(false), 700)
  }

  function openGuide() {
    setDirection('forward')
    setStage('guide')
    setReachedGuide(true)
    setAnnouncement('Research opened. Cleveland Winter SUV Guide.')
    trackShopperDemoStarted()
    pulseSignal()
  }

  function openInventory() {
    setDirection('forward')
    setStage('inventory')
    setAvailabilityOpen(false)
    setReachedInventory(true)
    setAnnouncement('Inventory entered. AWD SUV Inventory.')
    trackShopperDemoInventory()
    pulseSignal()
  }

  function openVehicle(id: string) {
    const vehicle = vehicles.find((item) => item.id === id)
    if (!vehicle) return
    setDirection('forward')
    setVehicleId(id)
    setStage('vehicle')
    setAvailabilityOpen(false)
    setReachedInventory(true)
    setReachedVehicle(true)
    setAnnouncement(`Vehicle considered. ${vehicle.name}, stock ${vehicle.stock}.`)
    trackShopperDemoVehicle()
    trackShopperDemoCompleted()
    pulseSignal()
  }

  function checkAvailability() {
    if (!selected) return
    setAvailabilityOpen(true)
    setReachedAvailability(true)
    setAnnouncement(
      `Availability checked for ${selected.name}, stock ${selected.stock}. This is not a completed lead.`,
    )
    trackShopperDemoAvailability()
    pulseSignal()
  }

  function goBack() {
    setDirection('back')
    if (stage === 'vehicle') {
      setStage('inventory')
      setAvailabilityOpen(false)
      setAnnouncement('Returned to the AWD SUV inventory.')
      return
    }
    if (stage === 'inventory') {
      setStage('guide')
      setAnnouncement('Returned to the Cleveland Winter SUV Guide.')
      return
    }
    if (stage === 'guide') {
      setStage('search')
      setAnnouncement('Returned to the search results.')
    }
  }

  function restart() {
    setDirection('back')
    setStage('search')
    setVehicleId(null)
    setReachedGuide(false)
    setReachedInventory(false)
    setReachedVehicle(false)
    setReachedAvailability(false)
    setAvailabilityOpen(false)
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
    if (id === 'vehicle' && reachedVehicle && selected) return `${selected.name} · ${selected.stock}`
    if (id === 'availability' && reachedAvailability && selected) {
      return `${selected.name} · ${selected.stock}`
    }
    return events.find((event) => event.id === id)?.pending ?? ''
  }

  function eventComplete(id: (typeof events)[number]['id']) {
    if (id === 'research') return reachedGuide
    if (id === 'inventory') return reachedInventory
    if (id === 'vehicle') return reachedVehicle && selected !== null
    return reachedAvailability && selected !== null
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
    ? 'Interest became an availability action.'
    : reachedVehicle
      ? 'A specific vehicle is now in consideration.'
      : reachedInventory
        ? 'The shopper moved from reading to shopping.'
        : reachedGuide
          ? 'A research visit just became visible.'
          : 'The dealership sees nothing yet.'
  const insightBody = reachedAvailability && selected
    ? `The winter SUV guide led to stock #${selected.stock}, then an availability check. That is intent, not a completed lead.`
    : reachedVehicle && selected
      ? `Your Cleveland Winter SUV Guide brought this shopper to stock #${selected.stock}.`
      : reachedInventory
        ? 'Research created a path into AWD inventory. This is the moment most reporting loses the story.'
        : reachedGuide
          ? 'This shopper is comparing family SUVs for Cleveland winters. The dealership can now see that research.'
          : 'A search is happening. Until the shopper opens a dealership page, traditional reporting stays quiet.'
  const payoffInsight = selected
    ? reachedAvailability
      ? `Your Cleveland Winter SUV Guide brought this shopper to stock #${selected.stock}, then recorded an availability click.`
      : `Your Cleveland Winter SUV Guide brought this shopper to stock #${selected.stock}.`
    : ''

  return (
    <div
      ref={rootRef}
      className={`agency-demo-stage${signal ? ' is-signaling' : ''}`}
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
              <span className="agency-demo-browser-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>{stage === 'search' ? 'search.example' : 'northline-motors.example'}</span>
              <span>Cleveland, OH</span>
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
                  <aside className="agency-demo-search-assist">
                    <p>Discovery summary</p>
                    <p>
                      Shoppers asking this often compare all-wheel drive, cabin space and winter
                      features before they look at inventory.
                    </p>
                  </aside>
                  <button type="button" className="agency-demo-serp" onClick={openGuide}>
                    <span className="agency-demo-serp-source">
                      <span className="agency-demo-monogram" aria-hidden="true">
                        NM
                      </span>
                      <span>
                        Northline Motors
                        <small>northline-motors.example › Research › Winter SUV Guide</small>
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
                  <article className="agency-demo-serp-quiet">
                    <p>Cleveland Auto Review</p>
                    <h4>Winter tire or all-wheel drive: what matters more?</h4>
                    <p>A local comparison of traction, clearance and everyday drivability.</p>
                  </article>
                  <article className="agency-demo-serp-quiet">
                    <p>Family Drive Notes</p>
                    <h4>Three-row SUVs that still fit a city garage</h4>
                    <p>Seating, cargo room and winter commuting considerations for growing households.</p>
                  </article>
                </section>
              ) : null}

              {stage === 'guide' ? (
                <article className="agency-demo-guide">
                  <header className="agency-demo-dealer-bar">
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <nav aria-label="Dealership">
                      <span className="is-active">Research</span>
                      <span>Inventory</span>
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
                      <p>Winter buying guide</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        Choosing the Right SUV for Cleveland Winters
                      </h3>
                    </div>
                  </div>
                  <button type="button" className="agency-demo-back" onClick={goBack}>
                    ← Back to search
                  </button>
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
                      <span>Research</span>
                      <span className="is-active">Inventory</span>
                      <span>Visit</span>
                    </nav>
                  </header>
                  <div className="agency-demo-toolbar">
                    <button type="button" className="agency-demo-back" onClick={goBack}>
                      ← Back to the guide
                    </button>
                    <p className="agency-demo-crumb">Home / Inventory / AWD SUVs</p>
                  </div>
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
                      <span>Research</span>
                      <span>Inventory</span>
                      <span className="is-active">Vehicle</span>
                    </nav>
                  </header>
                  <button type="button" className="agency-demo-back" onClick={goBack}>
                    ← Back to Inventory
                  </button>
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
                      <p className="agency-demo-stock">Stock {selected.stock}</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        {selected.name}
                      </h3>
                      <p className="agency-demo-price">{formatPrice(selected.price)}</p>
                      <p className="agency-demo-availability">{selected.availability}</p>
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

          <ol className="agency-demo-path">
            {events.map((event) => {
              const complete = eventComplete(event.id)
              return (
                <li key={event.id} className={complete ? 'is-complete' : ''}>
                  <span>{event.index}</span>
                  <p>{event.short}</p>
                </li>
              )
            })}
          </ol>

          <div className="agency-demo-context">
            <p>Shopper question</p>
            <p>{QUERY}</p>
          </div>

          <div className="agency-demo-now">
            <p>Latest signal</p>
            <p>{latestEvent ? eventDetail(latestEvent.id) : 'Waiting for a dealership page view'}</p>
            {selected && reachedVehicle ? (
              <p className="agency-demo-now-vehicle">
                {selected.name} · {selected.stock} · {formatPrice(selected.price)}
              </p>
            ) : null}
          </div>

          <div className="agency-demo-payoff-slot">
            {reachedVehicle && selected ? (
              <div className="agency-demo-payoff">
                <p>{payoffInsight}</p>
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

          <button type="button" className="agency-demo-restart" onClick={restart}>
            Restart journey
          </button>
        </aside>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
