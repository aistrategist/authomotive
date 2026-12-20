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
    alt: 'Silver family SUV shown as illustrative Northline Motors inventory.',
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
    alt: 'White compact SUV shown as illustrative Northline Motors inventory.',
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
  {
    id: 'research',
    index: '01',
    title: 'Research page viewed',
    pending: 'Opens with the winter SUV guide',
  },
  {
    id: 'inventory',
    index: '02',
    title: 'Inventory clicked',
    pending: 'Waiting for an inventory action',
  },
  {
    id: 'vehicle',
    index: '03',
    title: 'Vehicle details viewed',
    pending: 'Waiting for a vehicle selection',
  },
  {
    id: 'availability',
    index: '04',
    title: 'Availability clicked',
    pending: 'Optional availability action',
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

function EventIcon({ id }: { id: (typeof events)[number]['id'] }) {
  if (id === 'research') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 4.5h9.5L16 7v8.5H4z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M13.2 4.6V7H16" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'inventory') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="3.5" y="4" width="5.4" height="5.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.1" y="4" width="5.4" height="5.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <rect x="3.5" y="11.1" width="5.4" height="5.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <rect x="11.1" y="11.1" width="5.4" height="5.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    )
  }
  if (id === 'vehicle') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path
          d="M3.5 12.2 5.2 8h9.6l1.7 4.2v2.6H3.5z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <circle cx="6.4" cy="14.8" r="1.1" fill="currentColor" />
        <circle cx="13.6" cy="14.8" r="1.1" fill="currentColor" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 10.2 8.1 14 16 6.2" fill="none" stroke="currentColor" strokeWidth="1.6" />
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
    'Illustrative example. Search results for a Cleveland winter SUV question. No website events yet.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const skipFocusRef = useRef(true)
  const liveId = useId()
  const selected = vehicles.find((vehicle) => vehicle.id === vehicleId) ?? null
  const discoveryCurrent = stage === 'search' || stage === 'guide'
  const inventoryCurrent = stage === 'inventory'
  const vehicleCurrent = stage === 'vehicle'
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
    setAnnouncement('Research page viewed. Cleveland Winter SUV Guide.')
    trackShopperDemoStarted()
    pulseSignal()
  }

  function openInventory() {
    setDirection('forward')
    setStage('inventory')
    setAvailabilityOpen(false)
    setReachedInventory(true)
    setAnnouncement('Inventory clicked. AWD SUV Inventory.')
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
    setAnnouncement(`Vehicle details viewed. ${vehicle.name}, illustrative stock ${vehicle.stock}.`)
    trackShopperDemoVehicle()
    trackShopperDemoCompleted()
    pulseSignal()
  }

  function checkAvailability() {
    if (!selected) return
    setAvailabilityOpen(true)
    setReachedAvailability(true)
    setAnnouncement(
      `Availability clicked for ${selected.name}, stock ${selected.stock}. This is not a completed lead.`,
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
      setAnnouncement('Returned to the illustrative search results.')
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
    setAnnouncement('Demonstration restarted. Search results are showing. No website events yet.')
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
    >
      <div className="agency-demo-progress" aria-label="Demonstration progress">
        <p className="agency-demo-label">Illustrative example</p>
        <ol>
          <li className={discoveryCurrent ? 'is-current' : reachedGuide ? 'is-complete' : ''}>
            01 Discovery
          </li>
          <li className={inventoryCurrent ? 'is-current' : reachedInventory ? 'is-complete' : ''}>
            02 Inventory
          </li>
          <li className={vehicleCurrent ? 'is-current' : reachedVehicle ? 'is-complete' : ''}>
            03 Vehicle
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
        <p>{latestEvent ? `${latestEvent.title}` : 'No website events yet'}</p>
      </div>

      <div className="agency-demo-perspectives">
        <p>Shopper Experience</p>
        <p>Dealership Intelligence</p>
      </div>

      <div className="agency-demo-frame">
        <div className="agency-demo-shopper">
          <div className="agency-demo-browser">
            <div className="agency-demo-browser-bar">
              <span>{stage === 'search' ? 'search.example' : 'northline-motors.example'}</span>
              <span>Cleveland, OH</span>
            </div>

            <div className="agency-demo-site">
              {stage === 'search' ? (
                <section className="agency-demo-search" aria-labelledby="demo-search-heading">
                  <div className="agency-demo-search-bar">
                    <SearchIcon />
                    <p id="demo-search-query" className="agency-demo-search-query">
                      {QUERY}
                    </p>
                    <span>Cleveland</span>
                  </div>
                  <p className="agency-demo-search-note">
                    Illustrative search experience. This is not a live ranking or a measured query.
                  </p>
                  <h3 ref={stageHeadingRef} tabIndex={-1} id="demo-search-heading">
                    Organic results
                  </h3>
                  <button type="button" className="agency-demo-serp" onClick={openGuide}>
                    <span className="agency-demo-serp-copy">
                      <span className="agency-demo-serp-source">
                        <span className="agency-demo-monogram" aria-hidden="true">
                          NM
                        </span>
                        <span>
                          Northline Motors
                          <small>northline-motors.example › Research › Winter SUV Guide</small>
                        </span>
                      </span>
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
                  </button>
                </section>
              ) : null}

              {stage === 'guide' ? (
                <article className="agency-demo-guide">
                  <header className="agency-demo-site-header">
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <p className="agency-demo-site-nav">Research</p>
                  </header>
                  <button type="button" className="agency-demo-back" onClick={goBack}>
                    ← Back to search
                  </button>
                  <p className="agency-demo-crumb">Research / Cleveland Winter SUV Guide</p>
                  <h3 ref={stageHeadingRef} tabIndex={-1}>
                    Choosing the Right SUV for Cleveland Winters
                  </h3>
                  <p>
                    Lake-effect snow and untreated side streets make all-wheel drive, passenger
                    space and winter-ready features more useful than appearance packages.
                  </p>
                  <div className="agency-demo-compare">
                    <div className="agency-demo-compare-photos">
                      <figure>
                        <img
                          src="/images/demo-silver-family-suv.webp"
                          alt="Silver family SUV used in the illustrative comparison."
                          width={960}
                          height={640}
                        />
                        <figcaption>Silver family SUV</figcaption>
                      </figure>
                      <figure>
                        <img
                          src="/images/demo-white-compact-suv.webp"
                          alt="White compact SUV used in the illustrative comparison."
                          width={960}
                          height={662}
                        />
                        <figcaption>White compact SUV</figcaption>
                      </figure>
                    </div>
                    <table>
                      <caption>Illustrative comparison</caption>
                      <thead>
                        <tr>
                          <th scope="col">Need</th>
                          <th scope="col">Silver family SUV</th>
                          <th scope="col">White compact SUV</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <th scope="row">Drivetrain</th>
                          <td>AWD</td>
                          <td>AWD</td>
                        </tr>
                        <tr>
                          <th scope="row">Seating</th>
                          <td>Three-row</td>
                          <td>Five-seat</td>
                        </tr>
                        <tr>
                          <th scope="row">Winter feature</th>
                          <td>Heated seats</td>
                          <td>All-weather package</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <button type="button" className="agency-demo-site-btn" onClick={openInventory}>
                    Explore AWD Inventory →
                  </button>
                </article>
              ) : null}

              {stage === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <header className="agency-demo-site-header">
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <p className="agency-demo-site-nav">Inventory</p>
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
                    <p className="agency-demo-empty">No illustrative vehicles match those filters.</p>
                  )}
                </div>
              ) : null}

              {stage === 'vehicle' && selected ? (
                <article className="agency-demo-vdp">
                  <header className="agency-demo-site-header">
                    <p className="agency-demo-site-name">Northline Motors</p>
                    <p className="agency-demo-site-nav">Vehicle details</p>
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
                        className="agency-demo-site-btn"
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
                          <p>
                            This illustrative action is not a completed lead. No personal
                            information is collected.
                          </p>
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

        <aside className="agency-demo-measure" aria-labelledby="demo-measure-heading">
          <p className="agency-demo-measure-kicker">Dealership intelligence</p>
          <h3 id="demo-measure-heading">What your dealership can see.</h3>
          <div className="agency-demo-meter" aria-hidden="true">
            <span style={{ width: `${(completedCount / 4) * 100}%` }} />
          </div>
          <div className="agency-demo-context">
            <p>Discovery context</p>
            <p>{QUERY}</p>
            <p>Illustrative query. Not a measured website event.</p>
          </div>
          <ol className="agency-demo-timeline">
            {events.map((event) => {
              const complete = eventComplete(event.id)
              return (
                <li key={event.id} className={complete ? 'is-complete' : ''}>
                  <span className="agency-demo-timeline-index">
                    <EventIcon id={event.id} />
                  </span>
                  <div>
                    <p>
                      {event.index} — {event.title}
                    </p>
                    <p>{eventDetail(event.id)}</p>
                  </div>
                </li>
              )
            })}
          </ol>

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
                Website events appear here after they happen in this example. Nothing here is sent
                as a dealership conversion.
              </p>
            )}
          </div>

          <button type="button" className="agency-demo-restart" onClick={restart}>
            Restart Demo
          </button>
        </aside>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
