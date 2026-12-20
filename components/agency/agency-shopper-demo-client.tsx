'use client'

import { useEffect, useId, useRef, useState } from 'react'
import {
  trackShopperDemoCompleted,
  trackShopperDemoInventory,
  trackShopperDemoStarted,
  trackShopperDemoVehicle,
  trackShopperDemoViewed,
} from '@/lib/track-demo'

type DemoStep = 'research' | 'inventory' | 'vehicle'

type Vehicle = {
  id: string
  name: string
  stock: string
  image: string
  alt: string
  attrs: string[]
  summary: string
}

const vehicles: Vehicle[] = [
  {
    id: 'silver-family',
    name: 'Silver family SUV',
    stock: 'NL-1842',
    image: '/images/demo-silver-family-suv.webp',
    alt: 'Silver family SUV shown as illustrative Northline Motors inventory.',
    attrs: ['AWD', 'Three-row seating', 'Heated front seats'],
    summary:
      'A three-row AWD SUV for winter commuting, with cabin space for family trips and all-weather traction.',
  },
  {
    id: 'white-compact',
    name: 'White compact SUV',
    stock: 'NL-1907',
    image: '/images/demo-white-compact-suv.webp',
    alt: 'White compact SUV shown as illustrative Northline Motors inventory.',
    attrs: ['AWD', 'Compact footprint', 'All-weather package'],
    summary:
      'A compact AWD SUV for Cleveland winters, with a higher seating position and room for daily errands.',
  },
]

const events = [
  {
    id: 'research',
    index: '01',
    title: 'Research page viewed',
    detail: 'Cleveland Winter SUV Guide',
  },
  {
    id: 'inventory',
    index: '02',
    title: 'Inventory clicked',
    detail: 'All-wheel-drive SUVs',
  },
  {
    id: 'vehicle',
    index: '03',
    title: 'Vehicle details viewed',
    detail: '',
  },
] as const

export function AgencyShopperDemoClient() {
  const [step, setStep] = useState<DemoStep>('research')
  const [vehicleId, setVehicleId] = useState<string | null>(null)
  const [reachedInventory, setReachedInventory] = useState(false)
  const [reachedVehicle, setReachedVehicle] = useState(false)
  const [signal, setSignal] = useState(false)
  const [announcement, setAnnouncement] = useState(
    'Interactive example. Research page viewed: Cleveland Winter SUV Guide.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const liveId = useId()
  const selected = vehicles.find((vehicle) => vehicle.id === vehicleId) ?? null
  const inventoryDone = reachedInventory
  const vehicleDone = reachedVehicle && selected !== null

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

  useEffect(() => {
    if (step === 'research') return
    const heading = stageHeadingRef.current
    heading?.focus()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    heading?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' })
  }, [step, vehicleId])

  function pulseSignal() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setSignal(true)
    window.setTimeout(() => setSignal(false), 700)
  }

  function openInventory() {
    setStep('inventory')
    setVehicleId(null)
    setReachedInventory(true)
    setAnnouncement('Inventory clicked. All-wheel-drive SUVs are now listed.')
    trackShopperDemoStarted()
    trackShopperDemoInventory()
    pulseSignal()
  }

  function openVehicle(id: string) {
    const vehicle = vehicles.find((item) => item.id === id)
    if (!vehicle) return
    setVehicleId(id)
    setStep('vehicle')
    setReachedInventory(true)
    setReachedVehicle(true)
    setAnnouncement(
      `Vehicle details viewed. ${vehicle.name}, illustrative stock ${vehicle.stock}.`,
    )
    trackShopperDemoVehicle()
    trackShopperDemoCompleted()
    pulseSignal()
  }

  function goBack() {
    if (step === 'vehicle') {
      setStep('inventory')
      setAnnouncement('Returned to the all-wheel-drive SUV listings.')
      return
    }
    if (step === 'inventory') {
      setStep('research')
      setAnnouncement('Returned to the Cleveland Winter SUV Guide.')
    }
  }

  function restart() {
    setStep('research')
    setVehicleId(null)
    setReachedInventory(false)
    setReachedVehicle(false)
    setAnnouncement('Demonstration restarted. Research page viewed: Cleveland Winter SUV Guide.')
    stageHeadingRef.current?.focus()
  }

  return (
    <div ref={rootRef} className={`agency-demo-stage${signal ? ' is-signaling' : ''}`}>
      <p className="agency-demo-label">Interactive example</p>

      <div className="agency-demo-pulse" aria-hidden="true">
        <span className="is-complete">01 Research</span>
        <span className={inventoryDone ? 'is-complete' : ''}>02 Inventory</span>
        <span className={vehicleDone ? 'is-complete' : ''}>03 Vehicle</span>
      </div>

      <div className="agency-demo-panels">
        <div className="agency-demo-shopper">
          <div className="agency-demo-browser">
            <div className="agency-demo-browser-bar">
              <span>northline-motors.example</span>
              <span>Cleveland</span>
            </div>
            <div className="agency-demo-site">
              <header className="agency-demo-site-header">
                <p className="agency-demo-site-name">Northline Motors</p>
                <p className="agency-demo-site-nav">Research · Inventory</p>
              </header>

              {step === 'research' ? (
                <article className="agency-demo-article">
                  <p className="agency-demo-question">
                    What’s a good family SUV for Cleveland winters?
                  </p>
                  <h3 ref={stageHeadingRef} tabIndex={-1}>
                    Choosing the Right SUV for Cleveland Winters
                  </h3>
                  <p>
                    Lake-effect snow, untreated side streets, and early darkness make all-wheel
                    drive, winter tires, and a usable cargo area more useful than a sport appearance
                    package. Shoppers comparing family SUVs usually want heated seats, confident
                    traction, and enough space for passengers without stepping up to a full-size
                    truck.
                  </p>
                  <button type="button" className="agency-demo-site-btn" onClick={openInventory}>
                    Explore AWD SUVs →
                  </button>
                </article>
              ) : null}

              {step === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <div className="agency-demo-toolbar">
                    <button type="button" className="agency-demo-back" onClick={goBack}>
                      ← Back to the guide
                    </button>
                    <h3 ref={stageHeadingRef} tabIndex={-1}>
                      All-wheel-drive SUVs
                    </h3>
                  </div>
                  <ul className="agency-demo-listings">
                    {vehicles.map((vehicle) => (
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
                          <p>{vehicle.attrs.join(' · ')}</p>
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
                </div>
              ) : null}

              {step === 'vehicle' && selected ? (
                <article className="agency-demo-vdp">
                  <div className="agency-demo-toolbar">
                    <button type="button" className="agency-demo-back" onClick={goBack}>
                      ← Back to inventory
                    </button>
                  </div>
                  <img
                    className="agency-demo-vdp-photo"
                    src={selected.image}
                    alt={selected.alt}
                    width={960}
                    height={640}
                    decoding="async"
                  />
                  <p className="agency-demo-stock">Illustrative stock {selected.stock}</p>
                  <h3 ref={stageHeadingRef} tabIndex={-1}>
                    {selected.name}
                  </h3>
                  <p>{selected.attrs.join(' · ')}</p>
                  <p>{selected.summary}</p>
                </article>
              ) : null}
            </div>
          </div>
        </div>

        <div className="agency-demo-bridge" aria-hidden="true">
          <span className="agency-demo-signal" />
        </div>

        <aside className="agency-demo-measure" aria-labelledby="demo-measure-heading">
          <p className="agency-demo-measure-kicker">Dealership perspective</p>
          <h3 id="demo-measure-heading">What your dealership can see.</h3>
          <ol className="agency-demo-timeline">
            {events.map((event) => {
              const complete =
                event.id === 'research' ||
                (event.id === 'inventory' && inventoryDone) ||
                (event.id === 'vehicle' && vehicleDone)
              const detail = complete
                ? event.id === 'vehicle' && selected
                  ? `${selected.name} · ${selected.stock}`
                  : event.detail
                : 'Waiting for a shopper action'

              return (
                <li key={event.id} className={complete ? 'is-complete' : ''}>
                  <span className="agency-demo-timeline-index">{event.index}</span>
                  <div>
                    <p>{event.title}</p>
                    <p>{detail}</p>
                  </div>
                </li>
              )
            })}
          </ol>

          {vehicleDone ? (
            <div className="agency-demo-payoff">
              <p>This research page led a shopper to a specific vehicle in your inventory.</p>
              <p className="agency-demo-payoff-question">Can your current reporting show you that?</p>
              <div className="agency-demo-payoff-actions">
                <a href="#opportunity-review" className="agency-btn" data-review-cta="journey">
                  Review My Dealership →
                </a>
                <a href="/seo-services#authority-experiences" className="agency-demo-text-link">
                  Explore How It Works →
                </a>
                <button type="button" className="agency-demo-restart" onClick={restart}>
                  Restart Demo
                </button>
              </div>
            </div>
          ) : (
            <p className="agency-demo-measure-note">
              Actions stay inside this example. Nothing here is sent as a dealership conversion.
            </p>
          )}
        </aside>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
