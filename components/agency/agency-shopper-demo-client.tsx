'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  considerations,
  faqs,
  formatPrice,
  imagery,
  pageAddress,
  pageTitle,
  priceDisclaimer,
  researchGuide,
  retailer,
  searchQuery,
  supportingResults,
  seatingLabel,
  vehicleById,
  vehicleForSeating,
  vehicles,
  type DemoVehicle,
  type GuideChoice,
  type ModelKey,
  type SeatingKey,
} from '@/lib/ford-demo'
import {
  trackShopperDemoAvailability,
  trackShopperDemoCompleted,
  trackShopperDemoInventory,
  trackShopperDemoStarted,
  trackShopperDemoVehicle,
  trackShopperDemoViewed,
} from '@/lib/track-demo'

gsap.registerPlugin(useGSAP)

type DemoStage = 'search' | 'guide' | 'inventory' | 'vehicle'
type SortKey = 'price-asc' | 'price-desc' | 'stock'
type Direction = 'forward' | 'back'
type DiscoveryPath = 'ai' | 'organic'
type SignalKind = 'research' | 'inventory' | 'vehicle' | 'availability'

type HistoryEntry = {
  stage: DemoStage
  vehicleId: string | null
  scrollTop: number
  seatingFilter: SeatingKey | null
  guideChoice: GuideChoice | null
  inventoryEdited: boolean
}

type Initiator = 'manual' | 'tour'
type TourMode = 'idle' | 'run' | 'pause'
type TourAction = 'ai' | 'three-row' | 'explorer' | 'availability'
type ReportScope = 'full' | 'last'

type ClickSnapshot = {
  discoveryPath: DiscoveryPath | null
  guideChoice: GuideChoice | null
  seatingFilter: SeatingKey | null
  inventoryEdited: boolean
  vehicleId: string
}

type Vehicle = DemoVehicle

type Point = { x: number; y: number }

type PendingSignal = {
  kind: SignalKind
  origin: Point | null
}

type PendingJourney = {
  id: number
  kind: SignalKind
  origin: Point | null
  originNode: Element | null
  offsetX: number
  offsetY: number
  discoveryPath?: DiscoveryPath
  vehicleId?: string | null
  guideChoice?: GuideChoice | null
  seatingFilter?: SeatingKey | null
  initiator?: Initiator
  navigate?: {
    stage: DemoStage
    vehicleId: string | null
    message: string
  }
  availability?: boolean
}

type OriginEvent = {
  currentTarget: EventTarget
  clientX?: number
  clientY?: number
  detail?: number
}

type ShownMilestones = {
  research: boolean
  inventory: boolean
  vehicle: boolean
  availability: boolean
}

const SIGNAL_TONES: Record<SignalKind, string> = {
  research: '#b79cff',
  inventory: '#e2b15a',
  vehicle: '#4ecdc4',
  availability: '#3da872',
}

const QUERY = searchQuery
const TOUR_HOLD_MS = 21000
const TOUR_REVEAL_MS = 18000
const TOUR_MARKS_MS = [2550, 6850, 10800, 14600] as const
const TOUR_ACTIONS: TourAction[] = ['ai', 'three-row', 'explorer', 'availability']

const milestones = [
  { id: 'discovery', label: 'Search' },
  { id: 'research', label: 'Guide' },
  { id: 'inventory', label: 'Inventory' },
  { id: 'vehicle', label: 'Vehicle' },
  { id: 'availability', label: 'Interest' },
] as const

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

function StopIcon({ id }: { id: (typeof milestones)[number]['id'] }) {
  if (id === 'discovery') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="7" cy="7" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10.1 10.1 13.4 13.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  }
  if (id === 'research') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 4.1c-1.5-1-3.4-1.2-5.2-.6v8.2c1.8-.6 3.7-.4 5.2.6 1.5-1 3.4-1.2 5.2-.6V3.5c-1.8-.6-3.7-.4-5.2.6Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  if (id === 'inventory') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <rect x="2.4" y="3.2" width="11.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <rect x="2.4" y="9.4" width="11.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  if (id === 'vehicle') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2.4 9.1 4.2 5.4h7.6l1.8 3.7v3.3H2.4V9.1Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M2.4 9.1h11.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  return <CheckIcon />
}

function LockIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3.4" y="7.1" width="9.2" height="6.2" rx="1.1" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M5.4 7.1V5.4a2.6 2.6 0 0 1 5.2 0v1.7" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

function TileIcon({ id }: { id: string }) {
  if (id === 'weather') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <path d="M4 12.4c.4-2.4 2.2-4 4.5-4 1.5 0 2.8.7 3.6 1.8 1.8.2 3.1 1.6 3.1 3.4H4.8A2.4 2.4 0 0 1 4 12.4Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  }
  if (id === 'tires') {
    return (
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="6.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="10" cy="10" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10 3.9v2.2M10 13.9v2.2M3.9 10h2.2M13.9 10h2.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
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
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 3.6v3.2M10 13.2v3.2M3.6 10h3.2M13.2 10h3.2M5.4 5.4l2.2 2.2M12.4 12.4l2.2 2.2M14.6 5.4l-2.2 2.2M7.6 12.4l-2.2 2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function discoveryLabel(path: DiscoveryPath | null) {
  if (path === 'ai') return 'AI citation'
  if (path === 'organic') return 'Organic result'
  return 'Search'
}

function pointIn(frame: HTMLElement, node: Element | null): Point | null {
  if (!(node instanceof HTMLElement) && !(node instanceof SVGElement)) return null
  const frameRect = frame.getBoundingClientRect()
  const rect = node.getBoundingClientRect()
  return {
    x: rect.left - frameRect.left + rect.width / 2,
    y: rect.top - frameRect.top + rect.height / 2,
  }
}

function markPoint(frame: HTMLElement, milestone: Element | null): Point | null {
  const mark = milestone?.querySelector('.agency-demo-journey-mark') ?? milestone
  return pointIn(frame, mark)
}

function pointFromClient(frame: HTMLElement, clientX: number, clientY: number): Point {
  const frameRect = frame.getBoundingClientRect()
  return {
    x: clientX - frameRect.left,
    y: clientY - frameRect.top,
  }
}

function travelDuration(length: number) {
  return Math.min(0.68, Math.max(0.5, 0.46 + length / 2400))
}

function visibleInSite(site: HTMLElement, node: Element | null) {
  if (!(node instanceof HTMLElement)) return false
  const siteRect = site.getBoundingClientRect()
  const rect = node.getBoundingClientRect()
  return rect.bottom > siteRect.top + 12 && rect.top < siteRect.bottom - 12
}

function DealerMasthead({
  active,
  onResearch,
  onInventory,
}: {
  active: 'research' | 'inventory' | 'vehicle'
  onResearch: (event: OriginEvent) => void
  onInventory: (event: OriginEvent) => void
}) {
  return (
    <header className="agency-demo-dealer-bar">
      <div className="agency-demo-dealer-identity">
        <div>
          <p className="agency-demo-site-name">{retailer.name}</p>
          <p className="agency-demo-site-market">{retailer.tagline}</p>
        </div>
        <p className="agency-demo-dealer-meta">
          <span>{retailer.market}</span>
          <span>Explore Ford models</span>
        </p>
      </div>
      <nav aria-label="Dealership">
        {active === 'inventory' || active === 'vehicle' ? (
          <span className="is-active">New Vehicles</span>
        ) : (
          <button type="button" onClick={onInventory}>
            New Vehicles
          </button>
        )}
        <span>Pre-Owned</span>
        {active === 'research' ? (
          <span className="is-active">Model Research</span>
        ) : (
          <button type="button" onClick={onResearch}>
            Model Research
          </button>
        )}
        <span>Finance</span>
        <span>Service & Parts</span>
        <span>About</span>
      </nav>
    </header>
  )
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
  const [newOnly, setNewOnly] = useState(true)
  const [modelKeys, setModelKeys] = useState<ModelKey[]>([])
  const [drivetrainOnly, setDrivetrainOnly] = useState(true)
  const [seatingFilter, setSeatingFilter] = useState<SeatingKey | null>(null)
  const [guideChoice, setGuideChoice] = useState<GuideChoice | null>(null)
  const [inventoryEdited, setInventoryEdited] = useState(false)
  const [openFaq, setOpenFaq] = useState<string | null>(null)
  const [faqNote, setFaqNote] = useState<string | null>(null)
  const [recapOpen, setRecapOpen] = useState(false)
  const [reportScope, setReportScope] = useState<ReportScope>('full')
  const [clickSnapshot, setClickSnapshot] = useState<ClickSnapshot | null>(null)
  const [wipeTo, setWipeTo] = useState<ReportScope | null>(null)
  const [tourMode, setTourMode] = useState<TourMode>('idle')
  const [tourCue, setTourCue] = useState<TourAction | null>(null)
  const [signal, setSignal] = useState(false)
  const [pending, setPending] = useState(false)
  const [signalNonce, setSignalNonce] = useState(0)
  const [shown, setShown] = useState<ShownMilestones>({
    research: false,
    inventory: false,
    vehicle: false,
    availability: false,
  })
  const [shownVehicleId, setShownVehicleId] = useState<string | null>(null)
  const [fresh, setFresh] = useState<SignalKind | null>(null)
  const [payoffPulse, setPayoffPulse] = useState(false)
  const [historyIndex, setHistoryIndex] = useState(0)
  const [historyLength, setHistoryLength] = useState(1)
  const [announcement, setAnnouncement] = useState(
    'Search results for a Cleveland winter SUV question. The dealership has no website activity yet.',
  )
  const rootRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const beamPathRef = useRef<SVGPathElement>(null)
  const beamGlowRef = useRef<SVGPathElement>(null)
  const beamDotRef = useRef<SVGCircleElement>(null)
  const beamSourceRef = useRef<SVGCircleElement>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const freshTimerRef = useRef<number | null>(null)
  const stageHeadingRef = useRef<HTMLHeadingElement>(null)
  const viewedRef = useRef(false)
  const skipFocusRef = useRef(true)
  const restoreScrollRef = useRef(false)
  const pendingSignalRef = useRef<PendingSignal | null>(null)
  const pendingJourneyRef = useRef<PendingJourney | null>(null)
  const transitionIdRef = useRef(0)
  const historyRef = useRef<HistoryEntry[]>([
    {
      stage: 'search',
      vehicleId: null,
      scrollTop: 0,
      seatingFilter: null,
      guideChoice: null,
      inventoryEdited: false,
    },
  ])
  const indexRef = useRef(0)
  const initiatorRef = useRef<Initiator>('manual')
  const tourActingRef = useRef(false)
  const tourModeRef = useRef<TourMode>('idle')
  const tourStepRef = useRef(0)
  const tourTimerRef = useRef<number | null>(null)
  const tourPreviewTimerRef = useRef<number | null>(null)
  const tourRemainRef = useRef(0)
  const tourStartedAtRef = useRef(0)
  const recapTimerRef = useRef<number | null>(null)
  const wipeTimerRef = useRef<number | null>(null)
  const tourRevealTimerRef = useRef<number | null>(null)
  const tourOriginRef = useRef(0)
  const seatingFilterRef = useRef<SeatingKey | null>(null)
  const guideChoiceRef = useRef<GuideChoice | null>(null)
  const inventoryEditedRef = useRef(false)
  const vehicleIdRef = useRef<string | null>(null)
  const availabilityOpenRef = useRef(false)
  const reportScopeRef = useRef<ReportScope>('full')
  const liveId = useId()
  const faqPrefix = useId()
  const selected = vehicleById(vehicleId)
  const shownVehicle = vehicleById(shownVehicleId)
  const completedCount = [reachedGuide, reachedInventory, reachedVehicle, reachedAvailability].filter(
    Boolean,
  ).length
  const canGoBack = historyIndex > 0
  const canGoForward = historyIndex < historyLength - 1

  const visibleVehicles = useMemo(() => {
    return vehicles
      .filter((vehicle) => (newOnly ? vehicle.condition === 'New' : false))
      .filter((vehicle) => (modelKeys.length ? modelKeys.includes(vehicle.modelKey) : true))
      .filter((vehicle) => (drivetrainOnly ? vehicle.drivetrainKey === '4x4' || vehicle.drivetrainKey === '4wd' : true))
      .filter((vehicle) => (seatingFilter ? vehicle.seatingKey === seatingFilter : true))
      .slice()
      .sort((a, b) => {
        if (sortKey === 'price-desc') return b.price - a.price
        if (sortKey === 'stock') return a.stock.localeCompare(b.stock)
        return a.price - b.price
      })
  }, [drivetrainOnly, modelKeys, newOnly, seatingFilter, sortKey])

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
    const onVisibility = () => {
      if (document.hidden && tourModeRef.current === 'run') pauseTour()
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useEffect(() => {
    const node = rootRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) && tourModeRef.current === 'run') {
          pauseTour()
        }
      },
      { threshold: 0.28 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    seatingFilterRef.current = seatingFilter
    guideChoiceRef.current = guideChoice
    inventoryEditedRef.current = inventoryEdited
  }, [guideChoice, inventoryEdited, seatingFilter])

  useEffect(() => {
    vehicleIdRef.current = vehicleId
    availabilityOpenRef.current = availabilityOpen
  }, [availabilityOpen, vehicleId])

  useEffect(() => {
    tourModeRef.current = tourMode
  }, [tourMode])

  useEffect(() => {
    reportScopeRef.current = reportScope
  }, [reportScope])

  useEffect(() => {
    return () => {
      timelineRef.current?.kill()
      pendingJourneyRef.current = null
      pendingSignalRef.current = null
      if (freshTimerRef.current) window.clearTimeout(freshTimerRef.current)
      if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current)
      if (tourPreviewTimerRef.current) window.clearTimeout(tourPreviewTimerRef.current)
      if (recapTimerRef.current) window.clearTimeout(recapTimerRef.current)
      if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current)
      if (tourRevealTimerRef.current) window.clearTimeout(tourRevealTimerRef.current)
    }
  }, [])

  useLayoutEffect(() => {
    const site = rootRef.current?.querySelector('.agency-demo-site')
    if (site instanceof HTMLElement) {
      const entry = historyRef.current[indexRef.current]
      site.scrollTop = restoreScrollRef.current ? entry.scrollTop : 0
    }
    restoreScrollRef.current = false
    if (skipFocusRef.current || tourModeRef.current !== 'idle') {
      skipFocusRef.current = false
      return
    }
    stageHeadingRef.current?.focus({ preventScroll: true })
  }, [stage, vehicleId, historyIndex])

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }

  function captureOrigin(event: OriginEvent | EventTarget | null) {
    const frame = frameRef.current
    const node =
      event && typeof event === 'object' && 'currentTarget' in event ? event.currentTarget : event
    const element = node instanceof Element ? node : null
    if (!frame || !element) {
      return { point: null as Point | null, node: element, offsetX: 0, offsetY: 0 }
    }

    const frameRect = frame.getBoundingClientRect()
    const rect = element.getBoundingClientRect()
    const pointerEvent =
      event && typeof event === 'object' && 'currentTarget' in event ? event : null
    const keyboard =
      !pointerEvent ||
      pointerEvent.detail === 0 ||
      typeof pointerEvent.clientX !== 'number' ||
      typeof pointerEvent.clientY !== 'number'
    const point = keyboard
      ? {
          x: rect.left - frameRect.left + rect.width / 2,
          y: rect.top - frameRect.top + rect.height / 2,
        }
      : pointFromClient(frame, pointerEvent.clientX as number, pointerEvent.clientY as number)

    return {
      point,
      node: element,
      offsetX: point.x - (rect.left - frameRect.left),
      offsetY: point.y - (rect.top - frameRect.top),
    }
  }

  function liveOrigin(journey: PendingJourney) {
    const frame = frameRef.current
    if (!frame) return journey.origin
    if (journey.originNode?.isConnected) {
      const frameRect = frame.getBoundingClientRect()
      const rect = journey.originNode.getBoundingClientRect()
      return {
        x: rect.left - frameRect.left + journey.offsetX,
        y: rect.top - frameRect.top + journey.offsetY,
      }
    }
    return journey.origin
  }

  function markSource(node: Element | null, active: boolean) {
    if (node instanceof HTMLElement) node.classList.toggle('is-source', active)
  }

  function clearSignalVisuals() {
    timelineRef.current?.kill()
    timelineRef.current = null
    const path = beamPathRef.current
    const glow = beamGlowRef.current
    const dot = beamDotRef.current
    const source = beamSourceRef.current
    if (path) {
      path.removeAttribute('d')
      path.style.strokeDasharray = ''
      path.style.strokeDashoffset = ''
      path.style.opacity = ''
    }
    if (glow) {
      glow.removeAttribute('d')
      glow.style.strokeDasharray = ''
      glow.style.strokeDashoffset = ''
      glow.style.opacity = ''
    }
    if (dot) gsap.set(dot, { autoAlpha: 0 })
    if (source) gsap.set(source, { autoAlpha: 0 })
    setSignal(false)
  }

  function markFresh(kind: SignalKind) {
    setFresh(kind)
    if (freshTimerRef.current) window.clearTimeout(freshTimerRef.current)
    freshTimerRef.current = window.setTimeout(() => {
      setFresh((current) => (current === kind ? null : current))
    }, 1500)
  }

  function revealMilestone(kind: SignalKind, vehicleForShow?: string | null) {
    setShown((current) => ({ ...current, [kind]: true }))
    if (kind === 'vehicle' || kind === 'availability') {
      setShownVehicleId(vehicleForShow ?? observedVehicleId)
    }
    markFresh(kind)
    if (kind === 'availability' && !prefersReducedMotion()) {
      setPayoffPulse(true)
      window.setTimeout(() => setPayoffPulse(false), 1400)
    }
  }

  function clearTourTimer() {
    if (tourTimerRef.current) window.clearTimeout(tourTimerRef.current)
    if (tourPreviewTimerRef.current) window.clearTimeout(tourPreviewTimerRef.current)
    if (tourRevealTimerRef.current) window.clearTimeout(tourRevealTimerRef.current)
    tourTimerRef.current = null
    tourPreviewTimerRef.current = null
    tourRevealTimerRef.current = null
  }

  function clearWipe() {
    if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current)
    wipeTimerRef.current = null
    setWipeTo(null)
  }

  function revealReport(next: ReportScope) {
    if (next === reportScopeRef.current && !wipeTo) return
    if (prefersReducedMotion()) {
      clearWipe()
      setReportScope(next)
      return
    }
    setWipeTo(next)
    setReportScope(next)
    if (wipeTimerRef.current) window.clearTimeout(wipeTimerRef.current)
    wipeTimerRef.current = window.setTimeout(() => {
      setWipeTo(null)
      wipeTimerRef.current = null
    }, 680)
  }

  function stopTour() {
    clearTourTimer()
    tourRemainRef.current = 0
    setTourCue(null)
    setTourMode('idle')
    tourModeRef.current = 'idle'
    initiatorRef.current = 'manual'
  }

  function trackManual(run: () => void) {
    if (initiatorRef.current === 'tour') return
    run()
  }

  function cancelJourney() {
    const journey = pendingJourneyRef.current
    markSource(journey?.originNode ?? null, false)
    pendingJourneyRef.current = null
    pendingSignalRef.current = null
    transitionIdRef.current += 1
    setPending(false)
    clearSignalVisuals()
    if (recapTimerRef.current) window.clearTimeout(recapTimerRef.current)
    clearWipe()
  }

  function flushShown() {
    cancelJourney()
    setShown({
      research: reachedGuide,
      inventory: reachedInventory,
      vehicle: reachedVehicle,
      availability: reachedAvailability,
    })
    setShownVehicleId(observedVehicleId)
    setFresh(null)
  }

  function commitJourney(id: number) {
    const journey = pendingJourneyRef.current
    if (!journey || journey.id !== id) return

    markSource(journey.originNode, false)
    pendingJourneyRef.current = null
    pendingSignalRef.current = null
    setPending(false)

    if (journey.discoveryPath) setDiscoveryPath(journey.discoveryPath)
    if (journey.kind === 'research') setReachedGuide(true)
    if (journey.kind === 'inventory') {
      setReachedInventory(true)
      if (journey.guideChoice !== undefined) {
        guideChoiceRef.current = journey.guideChoice
        setGuideChoice(journey.guideChoice)
      }
      if (journey.seatingFilter !== undefined) {
        seatingFilterRef.current = journey.seatingFilter
        inventoryEditedRef.current = false
        setSeatingFilter(journey.seatingFilter)
        setModelKeys([])
        setInventoryEdited(false)
      }
    }
    if (journey.kind === 'vehicle') {
      setReachedInventory(true)
      setReachedVehicle(true)
      if (journey.vehicleId) setObservedVehicleId(journey.vehicleId)
    }
    if (journey.availability) {
      setReachedAvailability(true)
      if (journey.vehicleId) {
        setObservedVehicleId(journey.vehicleId)
        setAvailabilityVehicleId(journey.vehicleId)
      }
      setAvailabilityOpen(true)
      availabilityOpenRef.current = true
      const snapshotVehicle = journey.vehicleId ?? vehicleIdRef.current
      if (snapshotVehicle) {
        setClickSnapshot({
          discoveryPath: journey.discoveryPath ?? discoveryPath,
          guideChoice: journey.guideChoice !== undefined ? journey.guideChoice : guideChoiceRef.current,
          seatingFilter:
            journey.seatingFilter !== undefined ? journey.seatingFilter : seatingFilterRef.current,
          inventoryEdited: inventoryEditedRef.current,
          vehicleId: snapshotVehicle,
        })
      }
      const tourReveal = journey.initiator === 'tour' && tourModeRef.current === 'run'
      setReportScope(tourReveal && !prefersReducedMotion() ? 'last' : 'full')
      setWipeTo(null)
      setRecapOpen(false)
      if (recapTimerRef.current) window.clearTimeout(recapTimerRef.current)
      recapTimerRef.current = window.setTimeout(
        () => setRecapOpen(true),
        prefersReducedMotion() ? 0 : 820,
      )
    }

    revealMilestone(journey.kind, journey.vehicleId ?? observedVehicleId)

    if (journey.navigate) {
      pushEntry(
        {
          stage: journey.navigate.stage,
          vehicleId: journey.navigate.vehicleId,
          seatingFilter:
            journey.seatingFilter !== undefined ? journey.seatingFilter : seatingFilterRef.current,
          guideChoice: journey.guideChoice !== undefined ? journey.guideChoice : guideChoiceRef.current,
          inventoryEdited:
            journey.kind === 'inventory' && journey.seatingFilter !== undefined
              ? false
              : inventoryEditedRef.current,
        },
        journey.navigate.message,
      )
    } else if (journey.availability) {
      const vehicle = vehicleById(journey.vehicleId ?? null)
      if (vehicle) {
        setAnnouncement(
          `Availability checked for ${vehicle.name}, stock ${vehicle.stock}. This is not a completed lead.`,
        )
      }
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

    setSignal(false)

    if (tourModeRef.current === 'run' && journey.initiator === 'tour') {
      scheduleTourBeat(tourStepRef.current + 1)
    }
  }

  function beginJourney(
    next: Omit<PendingJourney, 'id' | 'origin' | 'originNode' | 'offsetX' | 'offsetY'>,
    event: OriginEvent | EventTarget | null,
  ) {
    if (pendingJourneyRef.current) return
    const captured = captureOrigin(event)
    const id = transitionIdRef.current + 1
    transitionIdRef.current = id
    const journey: PendingJourney = {
      id,
      origin: captured.point,
      originNode: captured.node,
      offsetX: captured.offsetX,
      offsetY: captured.offsetY,
      ...next,
    }
    pendingJourneyRef.current = journey
    pendingSignalRef.current = { kind: next.kind, origin: captured.point }
    markSource(captured.node, true)
    setPending(true)
    journey.initiator = initiatorRef.current

    if (prefersReducedMotion()) {
      commitJourney(id)
      return
    }

    setSignalNonce((value) => value + 1)
  }

  function siteNode() {
    const site = rootRef.current?.querySelector('.agency-demo-site')
    return site instanceof HTMLElement ? site : null
  }

  function saveCurrentScroll() {
    const site = siteNode()
    const current = historyRef.current[indexRef.current]
    if (!site || !current) return
    historyRef.current[indexRef.current] = {
      ...current,
      scrollTop: site.scrollTop,
      seatingFilter: seatingFilterRef.current,
      guideChoice: guideChoiceRef.current,
      inventoryEdited: inventoryEditedRef.current,
    }
  }

  function syncHistoryUi() {
    setHistoryIndex(indexRef.current)
    setHistoryLength(historyRef.current.length)
  }

  function applyEntry(entry: HistoryEntry, nextDirection: Direction, message: string) {
    setDirection(nextDirection)
    setStage(entry.stage)
    setVehicleId(entry.vehicleId)
    vehicleIdRef.current = entry.vehicleId
    setSeatingFilter(entry.seatingFilter)
    setGuideChoice(entry.guideChoice)
    setInventoryEdited(entry.inventoryEdited)
    setRecapOpen(false)
    clearWipe()
    const nextAvailabilityOpen =
      entry.stage === 'vehicle' &&
      entry.vehicleId !== null &&
      entry.vehicleId === availabilityVehicleId
    availabilityOpenRef.current = nextAvailabilityOpen
    setAvailabilityOpen(nextAvailabilityOpen)
    setAnnouncement(message)
  }

  function pushEntry(
    entry: Omit<HistoryEntry, 'scrollTop' | 'seatingFilter' | 'guideChoice' | 'inventoryEdited'> &
      Partial<Pick<HistoryEntry, 'seatingFilter' | 'guideChoice' | 'inventoryEdited'>>,
    message: string,
  ) {
    saveCurrentScroll()
    const trimmed = historyRef.current.slice(0, indexRef.current + 1)
    const last = trimmed[trimmed.length - 1]
    const nextEntry: HistoryEntry = {
      stage: entry.stage,
      vehicleId: entry.vehicleId,
      scrollTop: 0,
      seatingFilter: entry.seatingFilter ?? seatingFilterRef.current,
      guideChoice: entry.guideChoice ?? guideChoiceRef.current,
      inventoryEdited: entry.inventoryEdited ?? inventoryEditedRef.current,
    }
    if (last && last.stage === nextEntry.stage && last.vehicleId === nextEntry.vehicleId) {
      applyEntry({ ...last, ...nextEntry, scrollTop: last.scrollTop }, 'forward', message)
      return
    }
    restoreScrollRef.current = false
    historyRef.current = [...trimmed, nextEntry]
    indexRef.current = historyRef.current.length - 1
    syncHistoryUi()
    applyEntry(historyRef.current[indexRef.current], 'forward', message)
  }

  function takeOverIfManual() {
    if (tourActingRef.current || tourModeRef.current === 'idle') return
    stopTour()
    if (pendingJourneyRef.current) cancelJourney()
  }

  function openGuide(path: DiscoveryPath, event?: OriginEvent | EventTarget | null) {
    takeOverIfManual()
    if (pendingJourneyRef.current) return
    trackManual(() => trackShopperDemoStarted())
    beginJourney(
      {
        kind: 'research',
        discoveryPath: path,
        navigate: {
          stage: 'guide',
          vehicleId: null,
          message:
            path === 'ai'
              ? 'Research opened from the AI Overview citation. Cleveland Winter SUV Guide.'
              : 'Research opened from the organic search result. Cleveland Winter SUV Guide.',
        },
      },
      event ?? null,
    )
  }

  function inventoryMessage(choice: GuideChoice | null, seating: SeatingKey | null) {
    if (choice === 'three-row') {
      return 'They asked for three rows. Inventory opened with the matching Explorer.'
    }
    if (choice === 'five-seat') {
      return 'They said five seats work. Inventory opened with the matching Bronco Sport.'
    }
    if (choice === 'both' || !seating) {
      return 'Inventory entered. New Ford 4x4 and 4WD SUVs.'
    }
    return `Inventory filtered to ${seatingLabel(seating)}.`
  }

  function openInventory(event?: OriginEvent | EventTarget | null) {
    takeOverIfManual()
    if (pendingJourneyRef.current) return
    trackManual(() => trackShopperDemoInventory())
    beginJourney(
      {
        kind: 'inventory',
        navigate: {
          stage: 'inventory',
          vehicleId,
          message: inventoryMessage(guideChoice, seatingFilter),
        },
      },
      event ?? null,
    )
  }

  function shopFromGuide(choice: GuideChoice, event?: OriginEvent | EventTarget | null) {
    takeOverIfManual()
    if (pendingJourneyRef.current) return
    const seating = choice === 'both' ? null : choice
    trackManual(() => trackShopperDemoInventory())
    beginJourney(
      {
        kind: 'inventory',
        guideChoice: choice,
        seatingFilter: seating,
        navigate: {
          stage: 'inventory',
          vehicleId: null,
          message: inventoryMessage(choice, seating),
        },
      },
      event ?? null,
    )
  }

  function openVehicle(id: string, event?: OriginEvent | EventTarget | null) {
    const vehicle = vehicleById(id)
    takeOverIfManual()
    if (!vehicle || pendingJourneyRef.current) return
    trackManual(() => {
      trackShopperDemoVehicle()
      trackShopperDemoCompleted()
    })
    beginJourney(
      {
        kind: 'vehicle',
        vehicleId: id,
        navigate: {
          stage: 'vehicle',
          vehicleId: id,
          message: `Vehicle considered. ${vehicle.name}, stock ${vehicle.stock}.`,
        },
      },
      event ?? null,
    )
  }

  function checkAvailability(event?: OriginEvent | EventTarget | null) {
    takeOverIfManual()
    const current = vehicleById(vehicleIdRef.current)
    if (!current || availabilityOpenRef.current || pendingJourneyRef.current) return
    trackManual(() => trackShopperDemoAvailability())
    beginJourney(
      {
        kind: 'availability',
        vehicleId: current.id,
        availability: true,
      },
      event ?? null,
    )
  }

  function goBack() {
    stopTour()
    if (pendingJourneyRef.current) cancelJourney()
    if (recapOpen) {
      setRecapOpen(false)
      return
    }
    if (indexRef.current === 0) return
    saveCurrentScroll()
    restoreScrollRef.current = true
    indexRef.current -= 1
    syncHistoryUi()
    flushShown()
    const entry = historyRef.current[indexRef.current]
    applyEntry(entry, 'back', `Returned to ${pageTitle(entry.stage, vehicleById(entry.vehicleId))}.`)
  }

  function goForward() {
    stopTour()
    if (pendingJourneyRef.current) cancelJourney()
    if (indexRef.current >= historyRef.current.length - 1) return
    saveCurrentScroll()
    restoreScrollRef.current = true
    indexRef.current += 1
    syncHistoryUi()
    flushShown()
    const entry = historyRef.current[indexRef.current]
    applyEntry(
      entry,
      'forward',
      `Moved forward to ${pageTitle(entry.stage, vehicleById(entry.vehicleId))}.`,
    )
  }

  function reloadPage() {
    stopTour()
    setRecapOpen(false)
    if (pendingJourneyRef.current) cancelJourney()
    const site = siteNode()
    if (site) site.scrollTop = 0
    const current = historyRef.current[indexRef.current]
    if (current) historyRef.current[indexRef.current] = { ...current, scrollTop: 0 }
    setAnnouncement(`Reloaded ${pageTitle(stage, selected)}.`)
  }

  function restart() {
    stopTour()
    historyRef.current = [
      {
        stage: 'search',
        vehicleId: null,
        scrollTop: 0,
        seatingFilter: null,
        guideChoice: null,
        inventoryEdited: false,
      },
    ]
    indexRef.current = 0
    restoreScrollRef.current = false
    cancelJourney()
    setRecapOpen(false)
    setReportScope('full')
    setClickSnapshot(null)
    clearWipe()
    setSeatingFilter(null)
    setGuideChoice(null)
    setInventoryEdited(false)
    setFaqNote(null)
    syncHistoryUi()
    setDirection('back')
    setStage('search')
    setVehicleId(null)
    vehicleIdRef.current = null
    setObservedVehicleId(null)
    setShownVehicleId(null)
    setDiscoveryPath(null)
    setReachedGuide(false)
    setReachedInventory(false)
    setReachedVehicle(false)
    setReachedAvailability(false)
    setShown({ research: false, inventory: false, vehicle: false, availability: false })
    setFresh(null)
    setAvailabilityOpen(false)
    availabilityOpenRef.current = false
    setAvailabilityVehicleId(null)
    setSortKey('price-asc')
    setNewOnly(true)
    setModelKeys([])
    setDrivetrainOnly(true)
    setOpenFaq(null)
    setSignal(false)
    setPayoffPulse(false)
    setAnnouncement('Journey restarted. Search results are showing. No website activity yet.')
    const site = siteNode()
    if (site) site.scrollTop = 0
  }

  function tourTarget(action: TourAction) {
    return rootRef.current?.querySelector(`[data-tour="${action}"]`) ?? null
  }

  function previewTourTarget(action: TourAction) {
    const site = siteNode()
    const target = tourTarget(action)
    if (!(target instanceof HTMLElement) || !site) return
    if (!visibleInSite(site, target)) {
      const siteRect = site.getBoundingClientRect()
      const rect = target.getBoundingClientRect()
      site.scrollTop += rect.bottom - siteRect.bottom + 28
    }
    setTourCue(action)
  }

  function runTourAction(action: TourAction) {
    const target = tourTarget(action)
    if (!(target instanceof HTMLElement)) {
      stopTour()
      return
    }
    tourActingRef.current = true
    initiatorRef.current = 'tour'
    previewTourTarget(action)
    if (action === 'ai') openGuide('ai', target)
    if (action === 'three-row') shopFromGuide('three-row', target)
    if (action === 'explorer') openVehicle('silver-family', target)
    if (action === 'availability') checkAvailability(target)
    tourActingRef.current = false
  }

  function scheduleTourBeat(step: number) {
    clearTourTimer()
    if (tourModeRef.current !== 'run') return
    if (step >= TOUR_ACTIONS.length) {
      const elapsed = Date.now() - tourOriginRef.current
      const revealWait = Math.max(0, TOUR_REVEAL_MS - elapsed)
      const holdWait = Math.max(revealWait + 240, TOUR_HOLD_MS - elapsed)
      tourRevealTimerRef.current = window.setTimeout(() => {
        if (tourModeRef.current !== 'run') return
        revealReport('full')
      }, revealWait)
      tourTimerRef.current = window.setTimeout(() => stopTour(), holdWait)
      return
    }
    const action = TOUR_ACTIONS[step]
    const elapsed = Date.now() - tourOriginRef.current
    const wait = Math.max(420, TOUR_MARKS_MS[step] - elapsed)
    tourStepRef.current = step
    tourRemainRef.current = wait
    tourStartedAtRef.current = Date.now()
    tourPreviewTimerRef.current = window.setTimeout(() => {
      if (tourModeRef.current !== 'run') return
      previewTourTarget(action)
    }, Math.max(180, wait - 780))
    tourTimerRef.current = window.setTimeout(() => {
      if (tourModeRef.current !== 'run' || tourStepRef.current !== step) return
      runTourAction(action)
    }, wait)
  }

  function startTour() {
    restart()
    tourStepRef.current = 0
    initiatorRef.current = 'tour'
    tourModeRef.current = 'run'
    tourOriginRef.current = Date.now()
    setTourMode('run')
    scheduleTourBeat(0)
  }

  function pauseTour() {
    if (tourModeRef.current !== 'run') return
    tourRemainRef.current = Math.max(0, tourRemainRef.current - (Date.now() - tourStartedAtRef.current))
    clearTourTimer()
    timelineRef.current?.pause()
    tourModeRef.current = 'pause'
    setTourMode('pause')
  }

  function resumeTour() {
    if (tourModeRef.current !== 'pause') return
    tourModeRef.current = 'run'
    setTourMode('run')
    initiatorRef.current = 'tour'
    if (pendingJourneyRef.current && timelineRef.current) {
      timelineRef.current.resume()
      return
    }
    const step = tourStepRef.current
    const remain = Math.max(400, tourRemainRef.current)
    tourRemainRef.current = remain
    tourStartedAtRef.current = Date.now()
    if (step >= TOUR_ACTIONS.length) {
      scheduleTourBeat(step)
      return
    }
    tourTimerRef.current = window.setTimeout(() => {
      if (tourModeRef.current !== 'run') return
      runTourAction(TOUR_ACTIONS[step])
    }, remain)
  }

  function toggleTour() {
    if (tourMode === 'run') {
      pauseTour()
      return
    }
    if (tourMode === 'pause') {
      resumeTour()
      return
    }
    startTour()
  }

  function toggleNewOnly() {
    takeOverIfManual()
    setNewOnly((value) => {
      const next = !value
      setAnnouncement(next ? 'New vehicle filter applied.' : 'New vehicle filter removed.')
      return next
    })
  }

  function toggleModel(modelKey: ModelKey, label: string) {
    takeOverIfManual()
    setModelKeys((current) => {
      const next = current.includes(modelKey)
        ? current.filter((item) => item !== modelKey)
        : [...current, modelKey]
      setAnnouncement(next.length ? `${label} filter updated.` : 'Model filters cleared.')
      return next
    })
  }

  function toggleDrivetrain() {
    takeOverIfManual()
    setDrivetrainOnly((value) => {
      const next = !value
      setAnnouncement(next ? '4x4 and 4WD filter applied.' : '4x4 and 4WD filter removed.')
      return next
    })
  }

  function applySeatingFilter(next: SeatingKey | null) {
    takeOverIfManual()
    setSeatingFilter(next)
    setInventoryEdited(true)
    setAnnouncement(
      next === 'three-row'
        ? 'Three-row filter applied.'
        : next === 'five-seat'
          ? 'Five-seat filter applied.'
          : 'Seating filter removed. Both SUVs are showing.',
    )
  }

  function toggleSeating(next: SeatingKey) {
    applySeatingFilter(seatingFilter === next ? null : next)
  }

  function clearFilters() {
    takeOverIfManual()
    setNewOnly(true)
    setModelKeys([])
    setDrivetrainOnly(true)
    setSeatingFilter(null)
    setInventoryEdited(true)
    setAnnouncement('Inventory filters reset. Both SUVs are showing.')
  }

  function changeSort(next: SortKey) {
    takeOverIfManual()
    setSortKey(next)
    const label =
      next === 'price-desc' ? 'price high to low' : next === 'stock' ? 'stock number' : 'price low to high'
    setAnnouncement(`Inventory sorted by ${label}.`)
  }

  function toggleFaq(id: string, question: string) {
    takeOverIfManual()
    setOpenFaq((current) => {
      const next = current === id ? null : id
      setFaqNote(next ? question : null)
      setAnnouncement(next ? `${question} expanded.` : `${question} collapsed.`)
      return next
    })
  }

  function milestoneComplete(id: (typeof milestones)[number]['id']) {
    if (id === 'discovery') return true
    if (id === 'research') return shown.research
    if (id === 'inventory') return shown.inventory
    if (id === 'vehicle') return shown.vehicle && shownVehicle !== null
    return shown.availability && shownVehicle !== null
  }

  function milestoneDetail(id: (typeof milestones)[number]['id']) {
    if (id === 'discovery') {
      return discoveryPath === 'ai'
        ? 'AI citation selected'
        : discoveryPath === 'organic'
          ? 'Organic result selected'
          : 'AI and organic visibility'
    }
    if (id === 'research' && shown.research) return 'Winter SUV guide opened'
    if (id === 'inventory' && shown.inventory) {
      if (guideChoice === 'three-row' && !inventoryEdited) return 'Three rows → Ford Explorer'
      if (guideChoice === 'five-seat' && !inventoryEdited) return 'Five seats → Ford Bronco Sport'
      if (guideChoice === 'both' && !inventoryEdited) return 'Both SUVs viewed'
      if (seatingFilter === 'three-row') return 'Three-row inventory viewed'
      if (seatingFilter === 'five-seat') return 'Five-seat inventory viewed'
      return 'New 4x4 / 4WD inventory viewed'
    }
    if (id === 'vehicle' && shown.vehicle && shownVehicle) {
      return `${shownVehicle.shortName} · ${shownVehicle.stock}`
    }
    if (id === 'availability' && shown.availability) return 'Availability interest recorded'
    return null
  }

  function milestoneActive(id: (typeof milestones)[number]['id']) {
    if (stage === 'vehicle' && availabilityOpen) return id === 'availability'
    if (stage === 'vehicle') return id === 'vehicle'
    if (stage === 'inventory') return id === 'inventory'
    if (stage === 'guide') return id === 'research'
    return id === 'discovery'
  }

  const viewingAvailability =
    stage === 'vehicle' && availabilityOpen && vehicleId !== null && vehicleId === availabilityVehicleId
  const recapVehicle = vehicleById(availabilityVehicleId) ?? shownVehicle
  const snapshot = clickSnapshot
  const snapshotVehicle = vehicleById(snapshot?.vehicleId ?? availabilityVehicleId)
  const snapshotPath = snapshot?.discoveryPath ?? discoveryPath
  const snapshotFit =
    snapshot?.seatingFilter === 'three-row' || snapshot?.guideChoice === 'three-row'
      ? 'Three rows'
      : snapshot?.seatingFilter === 'five-seat' || snapshot?.guideChoice === 'five-seat'
        ? 'Five seats'
        : snapshot?.inventoryEdited
          ? seatingLabel(snapshot.seatingFilter) ?? 'Both SUVs'
          : snapshot?.guideChoice === 'both'
            ? 'Both SUVs'
            : 'Winter guide'
  const lastClick = viewingAvailability && reportScope === 'last'
  const insight = viewingAvailability
    ? lastClick
      ? {
          kicker: 'Availability',
          headline: (
            <>
              You see <em>one click.</em>
            </>
          ),
          explanation: snapshotVehicle
            ? `Check Availability · ${snapshotVehicle.stock}. How did they get here?`
            : 'Check Availability. How did they get here?',
        }
      : {
          kicker: 'Availability',
          headline: (
            <>
              They checked <em>availability.</em>
            </>
          ),
          explanation: 'Would your report give the guide credit?',
        }
    : stage === 'vehicle' && selected
      ? {
          kicker: 'Vehicle detail',
          headline: (
            <>
              Now it’s <em>one SUV.</em>
            </>
          ),
          explanation: `They opened the ${selected.model}. Your reporting can connect that winter guide to stock ${selected.stock}.`,
        }
      : stage === 'inventory'
        ? inventoryEdited
          ? {
              kicker: 'Inventory',
              headline: (
                <>
                  They refined <em>their search.</em>
                </>
              ),
              explanation: seatingFilter
                ? `They filtered by seating and found the Ford ${vehicleForSeating(seatingFilter)?.model ?? 'SUV'}.`
                : 'They cleared the seating filter to compare both SUVs.',
            }
          : {
              kicker: 'Inventory',
              headline:
                guideChoice === 'three-row' || guideChoice === 'five-seat' ? (
                  <>
                    Your guide <em>did the filtering.</em>
                  </>
                ) : (
                  <>
                    They’re shopping <em>your lot.</em>
                  </>
                ),
              explanation:
                guideChoice === 'three-row'
                  ? 'They chose three rows. Your guide took them straight to the Explorer in your inventory.'
                  : guideChoice === 'five-seat'
                    ? 'They chose five seats. Your guide took them straight to the Bronco Sport in your inventory.'
                    : 'One click took them from your guide to both matching SUVs.',
            }
        : stage === 'guide'
          ? {
              kicker: discoveryPath === 'ai' ? 'AI Overview' : 'Organic search',
              headline:
                discoveryPath === 'ai' ? (
                  <>
                    They found you <em>in AI search.</em>
                  </>
                ) : (
                  <>
                    They chose <em>your result.</em>
                  </>
                ),
              explanation:
                discoveryPath === 'ai'
                  ? 'Your winter guide earned a visit before they’d even picked a model.'
                  : 'Their question brought them to your site. Now your guide can help them choose.',
            }
          : {
              kicker: 'Discovery',
              headline: (
                <>
                  They didn’t search <em>for your store.</em>
                </>
              ),
              explanation:
                'They asked about Cleveland winters. Your guide appears in the AI answer and in search.',
            }
  const title = pageTitle(stage, selected)
  const address = pageAddress(stage, selected, stage === 'inventory' ? seatingFilter : null)
  const researchPath = discoveryPath ?? 'organic'
  const sceneIndex =
    viewingAvailability || (reachedAvailability && recapOpen)
      ? 4
      : stage === 'vehicle'
        ? 3
        : stage === 'inventory'
          ? 2
          : stage === 'guide'
            ? 1
            : 0
  const helpCopy = recapOpen
    ? 'Compare the two reporting views.'
    : tourMode !== 'idle'
      ? 'Choose any action to take over.'
      : stage === 'search'
        ? 'Choose a yellow box to begin.'
        : 'Follow the yellow boxes.'

  useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) return
    const update = () => {
      const frameRect = frame.getBoundingClientRect()
      const overlay = frame.querySelector('.agency-demo-overlay')
      if (overlay instanceof SVGSVGElement) {
        overlay.setAttribute('viewBox', `0 0 ${frameRect.width} ${frameRect.height}`)
      }
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [stage, vehicleId, historyIndex, recapOpen])

  useLayoutEffect(() => {
    if (!pending) return
    const site = siteNode()
    const frame = frameRef.current
    if (!site || !frame) return

    const update = () => {
      const journey = pendingJourneyRef.current
      const source = beamSourceRef.current
      if (!journey || !source) return
      const point = liveOrigin(journey)
      if (!point) return
      source.setAttribute('cx', String(point.x))
      source.setAttribute('cy', String(point.y))
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(frame)
    observer.observe(site)
    site.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      site.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pending, signalNonce, stage])

  useGSAP(
    () => {
      const journey = pendingJourneyRef.current
      if (!journey || signalNonce === 0) return

      const frame = frameRef.current
      const path = beamPathRef.current
      const glow = beamGlowRef.current
      const dot = beamDotRef.current
      const source = beamSourceRef.current
      const destination = rootRef.current?.querySelector(`[data-milestone="${journey.kind}"]`)
      if (!frame || !path || !glow || !dot || !source || !destination) {
        commitJourney(journey.id)
        return
      }

      const start =
        liveOrigin(journey) ??
        journey.origin ??
        pointIn(frame, rootRef.current?.querySelector('.agency-demo-browser') ?? null)
      const end = markPoint(frame, destination)
      if (!start || !end) {
        commitJourney(journey.id)
        return
      }

      const tone = SIGNAL_TONES[journey.kind]
      const stacked = window.matchMedia('(max-width: 979px)').matches
      path.style.stroke = tone
      glow.style.stroke = tone
      dot.style.fill = tone
      source.style.stroke = tone
      path.style.opacity = '1'
      glow.style.opacity = '0.42'

      const finish = () => {
        commitJourney(journey.id)
        gsap.to([dot, source], { autoAlpha: 0, duration: 0.16 })
        gsap.to([path, glow], { opacity: 0, duration: 0.18 })
      }

      if (prefersReducedMotion()) {
        commitJourney(journey.id)
        return
      }

      setSignal(true)
      gsap.set(source, { autoAlpha: 1, attr: { cx: start.x, cy: start.y, r: 7 } })
      timelineRef.current?.kill()

      if (stacked) {
        const tl = gsap.timeline({
          onComplete: () => {
            finish()
          },
        })
        timelineRef.current = tl
        tl.to(source, { attr: { r: 16 }, duration: 0.2, ease: 'power2.out' }, 0)
        tl.to(source, { autoAlpha: 0, duration: 0.16 }, 0.22)
        return
      }

      const browser = rootRef.current?.querySelector('.agency-demo-browser')
      const browserRect = browser instanceof HTMLElement ? browser.getBoundingClientRect() : null
      const frameRect = frame.getBoundingClientRect()
      const exitX = browserRect ? browserRect.right - frameRect.left : start.x
      const exitY = start.y
      const midX = exitX + (end.x - exitX) * 0.55
      const d =
        start.x < exitX - 8
          ? `M ${start.x} ${start.y} L ${exitX} ${exitY} C ${midX} ${exitY}, ${midX} ${end.y}, ${end.x} ${end.y}`
          : `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${end.y}, ${end.x} ${end.y}`
      path.setAttribute('d', d)
      glow.setAttribute('d', d)
      const length = path.getTotalLength()
      const duration = travelDuration(length)
      path.style.strokeDasharray = `${length}`
      path.style.strokeDashoffset = `${length}`
      glow.style.strokeDasharray = `${length}`
      glow.style.strokeDashoffset = `${length}`

      const travel = { t: 0 }
      gsap.set(dot, { autoAlpha: 1, attr: { cx: start.x, cy: start.y } })
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          finish()
        },
      })
      timelineRef.current = tl
      tl.to(source, { attr: { r: 15 }, duration: 0.18, ease: 'power2.out' }, 0)
      tl.to(path, { strokeDashoffset: 0, duration }, 0)
      tl.to(glow, { strokeDashoffset: 0, duration }, 0)
      tl.to(
        travel,
        {
          t: 1,
          duration,
          onUpdate: () => {
            const point = path.getPointAtLength(length * travel.t)
            dot.setAttribute('cx', String(point.x))
            dot.setAttribute('cy', String(point.y))
          },
        },
        0,
      )
    },
    { dependencies: [signalNonce], scope: rootRef },
  )

  return (
    <div
      ref={rootRef}
      className={`agency-demo-stage${signal ? ' is-signaling' : ''}${pending ? ' is-pending' : ''}${shown.availability ? ' is-complete' : ''}${payoffPulse ? ' is-payoff' : ''}${fresh ? ' is-fresh' : ''}${tourMode !== 'idle' ? ' is-touring' : ''}${recapOpen ? ' is-recap' : ''}${lastClick ? ' is-last-click' : ''}`}
      data-direction={direction}
      data-stage={stage}
      data-progress={completedCount}
      data-path={discoveryPath ?? 'none'}
      data-tour={tourMode}
      data-scene={sceneIndex}
      data-report={reportScope}
    >
      <header className="agency-demo-headline">
        <div className="agency-demo-intro">
          <p className="agency-demo-over">
            <span className="agency-demo-slashes" aria-hidden="true" />
            The shopper journey
          </p>
          <h2 id="shopper-demo-heading">
            From search to <em>stock number.</em>
          </h2>
        </div>
        <div className="agency-demo-tools">
          <p className="agency-demo-stage-status">
            {stage === 'search'
              ? 'Search'
              : stage === 'guide'
                ? 'Research'
                : stage === 'inventory'
                  ? 'Inventory'
                  : 'Vehicle'}
          </p>
          <button type="button" className="agency-demo-watch" onClick={toggleTour}>
            {tourMode === 'run'
              ? 'Pause'
              : tourMode === 'pause'
                ? 'Resume'
                : shown.availability
                  ? 'Replay'
                  : 'Watch the journey'}
            {tourMode === 'idle' && !shown.availability ? <span>21s</span> : null}
          </button>
          <button
            type="button"
            className="agency-demo-restart"
            onClick={restart}
            aria-label="Restart journey"
            title="Restart journey"
          >
            ↺
          </button>
        </div>
      </header>

      <div className="agency-demo-frame" ref={frameRef}>
        <svg className="agency-demo-overlay" aria-hidden="true" preserveAspectRatio="none">
          <path ref={beamGlowRef} className="agency-demo-beam-glow" />
          <path ref={beamPathRef} className="agency-demo-beam-path" />
          <circle ref={beamSourceRef} className="agency-demo-beam-source" r="8" />
          <circle ref={beamDotRef} className="agency-demo-beam-dot" r="6.5" />
        </svg>

        <div className="agency-demo-shopper">
          <div className={`agency-demo-browser is-${stage}`} aria-busy={pending}>
            <div className="agency-demo-browser-bar">
              <div className="agency-demo-browser-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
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
                  <LockIcon />
                  <span>{address}</span>
                </p>
              </div>
            </div>

            <div className="agency-demo-site" tabIndex={0} aria-label="Simulated website">
              {stage === 'search' ? (
                <section className="agency-demo-search" aria-labelledby="demo-search-heading">
                  <div className="agency-demo-search-brand">
                    <strong>search.</strong>
                    <span>Cleveland, OH</span>
                  </div>
                  <div className="agency-demo-search-bar">
                    <SearchIcon />
                    <p id="demo-search-query" className="agency-demo-search-query">
                      {QUERY}
                    </p>
                  </div>
                  <div className="agency-demo-search-tabs" aria-hidden="true">
                    <span>AI Mode</span>
                    <span className="is-active">All</span>
                    <span>Images</span>
                    <span>Shopping</span>
                    <span>News</span>
                    <span>More</span>
                  </div>
                  <h3 ref={stageHeadingRef} tabIndex={-1} id="demo-search-heading" className="sr-only">
                    Search results
                  </h3>

                  <section className="agency-demo-aio" aria-labelledby="demo-aio-heading">
                    <div className="agency-demo-aio-main">
                      <p className="agency-demo-aio-kicker" id="demo-aio-heading">
                        <SparkIcon />
                        AI Overview
                      </p>
                      <p>
                        For Cleveland winters, compare <strong>seating, cargo space and drivetrain.</strong>{' '}
                        Ford Demo’s winter guide compares the five-seat Bronco Sport and three-row
                        Explorer.
                      </p>
                      <button
                        type="button"
                        className={`agency-demo-aio-source is-entry${tourCue === 'ai' ? ' is-tour-cue' : ''}`}
                        data-tour="ai"
                        onClick={(event) => openGuide('ai', event)}
                      >
                        <span className="agency-demo-monogram" aria-hidden="true">
                          {retailer.monogram}
                        </span>
                        <span>
                          <small>{retailer.domain}</small>
                          <span className="agency-demo-entry-title">Best Family SUVs for Cleveland Winters</span>
                        </span>
                        <strong className="agency-demo-your-site">Your site</strong>
                      </button>
                      <div className="agency-demo-publishers">
                        <span>Other sources</span>
                        <span>Edmunds</span>
                        <span>Car and Driver</span>
                      </div>
                    </div>
                  </section>

                  <button
                    type="button"
                    className="agency-demo-serp is-entry"
                    onClick={(event) => openGuide('organic', event)}
                  >
                    <span className="agency-demo-serp-source">
                      <span className="agency-demo-monogram" aria-hidden="true">
                        {retailer.monogram}
                      </span>
                      <span>
                        {retailer.name}
                        <small>
                          {retailer.domain} › research › winter-suvs
                        </small>
                      </span>
                    </span>
                    <span className="agency-demo-serp-title">{researchGuide.title} | {retailer.name}</span>
                    <span className="agency-demo-serp-desc">
                      Compare two Ford SUVs by seating, drivetrain and cargo space, then find one that
                      fits your family in Cleveland.
                    </span>
                  </button>
                  {supportingResults.map((result) => (
                    <article key={`${result.source}-${result.title}`} className="agency-demo-serp-quiet">
                      <p className="agency-demo-serp-source">
                        <span className="agency-demo-favicon" aria-hidden="true">
                          {result.mark}
                        </span>
                        <span>
                          {result.source}
                          <small>{result.path}</small>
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
                  <DealerMasthead
                    active="research"
                    onResearch={() => undefined}
                    onInventory={openInventory}
                  />
                  <p className="agency-demo-crumb">
                    <span>Home / Model Research / Winter SUVs</span>
                  </p>
                  <div className="agency-demo-guide-hero">
                    <div className="agency-demo-guide-hero-copy">
                      <p>{researchGuide.kicker}</p>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        {researchGuide.title}
                      </h3>
                      <p className="agency-demo-guide-lede">{researchGuide.lede}</p>
                    </div>
                    <figure className="agency-demo-guide-hero-visual">
                      <img
                        src={imagery.bronco.src}
                        alt={imagery.bronco.alt}
                        width={imagery.bronco.width}
                        height={imagery.bronco.height}
                      />
                    </figure>
                  </div>
                  <section className="agency-demo-room" aria-labelledby="demo-room-heading">
                    <h4 id="demo-room-heading">{researchGuide.roomHeading}</h4>
                    <p>{researchGuide.roomCopy}</p>
                    <div className="agency-demo-room-choices">
                      <button
                        type="button"
                        className="agency-demo-site-btn is-primary is-lead"
                        data-tour="five-seat"
                        onClick={(event) => shopFromGuide('five-seat', event)}
                      >
                        {researchGuide.fiveSeatsCta}
                      </button>
                      <button
                        type="button"
                        className={`agency-demo-site-btn is-primary is-lead${tourCue === 'three-row' ? ' is-tour-cue' : ''}`}
                        data-tour="three-row"
                        onClick={(event) => shopFromGuide('three-row', event)}
                      >
                        {researchGuide.threeRowsCta}
                      </button>
                    </div>
                    <button
                      type="button"
                      className="agency-demo-text-action"
                      onClick={(event) => shopFromGuide('both', event)}
                    >
                      {researchGuide.bothCta}
                    </button>
                  </section>
                  <section className="agency-demo-guide-answer" aria-labelledby="demo-answer-heading">
                    <h4 id="demo-answer-heading">{researchGuide.answerHeading}</h4>
                    <p>{researchGuide.answer}</p>
                  </section>
                  <section className="agency-demo-consider" aria-labelledby="demo-consider-heading">
                    <h4 id="demo-consider-heading">What matters most for this winter?</h4>
                    <ol className="agency-demo-consider-list">
                      {considerations.map((item) => (
                        <li key={item.id}>
                          <span className="agency-demo-consider-index">{item.index}</span>
                          <span className="agency-demo-consider-icon" aria-hidden="true">
                            <TileIcon id={item.id} />
                          </span>
                          <div>
                            <h5>{item.title}</h5>
                            <p>{item.copy}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                  <section className="agency-demo-guide-compare" aria-labelledby="demo-compare-heading">
                    <div className="agency-demo-section-head">
                      <h4 id="demo-compare-heading">{researchGuide.compareHeading}</h4>
                      <button
                        type="button"
                        className="agency-demo-text-action"
                        onClick={(event) => shopFromGuide('both', event)}
                      >
                        {researchGuide.shopCta}
                      </button>
                    </div>
                    <div className="agency-demo-compare">
                      {vehicles.map((vehicle) => (
                        <figure key={vehicle.id}>
                          <img
                            src={vehicle.image}
                            alt={vehicle.alt}
                            width={vehicle.imageWidth}
                            height={vehicle.imageHeight}
                          />
                          <figcaption>
                            <strong>{vehicle.name}</strong>
                            <span className="agency-demo-compare-price">
                              {formatPrice(vehicle.price)}
                              <small> base MSRP</small>
                            </span>
                            <span>
                              {vehicle.seating} · {vehicle.engine}
                            </span>
                            <span>
                              {vehicle.drivetrain} · {vehicle.horsepower}
                            </span>
                            <span>{vehicle.distinction}</span>
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  </section>
                  <section className="agency-demo-faq" aria-labelledby="demo-faq-heading">
                    <h4 id="demo-faq-heading">{researchGuide.faqHeading}</h4>
                    <div className="agency-demo-faq-list">
                      {faqs.map((item) => {
                        const expanded = openFaq === item.id
                        const buttonId = `${faqPrefix}-${item.id}-button`
                        const panelId = `${faqPrefix}-${item.id}-panel`
                        return (
                          <div key={item.id} className={`agency-demo-faq-item${expanded ? ' is-open' : ''}`}>
                            <h5>
                              <button
                                type="button"
                                id={buttonId}
                                aria-expanded={expanded}
                                aria-controls={panelId}
                                onClick={() => toggleFaq(item.id, item.question)}
                              >
                                {item.question}
                                <span aria-hidden="true">{expanded ? '–' : '+'}</span>
                              </button>
                            </h5>
                            <div
                              id={panelId}
                              role="region"
                              aria-labelledby={buttonId}
                              hidden={!expanded}
                            >
                              <p>{item.answer}</p>
                              {item.id === 'family-needs' ? (
                                <button
                                  type="button"
                                  className="agency-demo-site-btn is-primary"
                                  onClick={(event) => shopFromGuide('both', event)}
                                >
                                  {researchGuide.shopCta}
                                </button>
                              ) : null}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </section>
                  <section className="agency-demo-guide-close">
                    <div>
                      <p className="agency-demo-guide-kicker">{researchGuide.closeKicker}</p>
                      <h4>{researchGuide.closeTitle}</h4>
                      <p>{researchGuide.closeCopy}</p>
                    </div>
                    <button
                      type="button"
                      className="agency-demo-site-btn is-primary"
                      onClick={(event) => shopFromGuide('both', event)}
                    >
                      {researchGuide.shopCta}
                    </button>
                  </section>
                </article>
              ) : null}

              {stage === 'inventory' ? (
                <div className="agency-demo-inventory">
                  <DealerMasthead
                    active="inventory"
                    onResearch={(event) => openGuide(researchPath, event)}
                    onInventory={openInventory}
                  />
                  <p className="agency-demo-crumb">
                    <span>Home / New Vehicles / 4WD SUVs</span>
                  </p>
                  <div className="agency-demo-vsrp-head">
                    <div>
                      <h3 ref={stageHeadingRef} tabIndex={-1}>
                        New Ford 4x4 & 4WD SUVs
                      </h3>
                      <p>Find the right fit for your family.</p>
                    </div>
                  </div>
                  <div className="agency-demo-vsrp-layout">
                    <aside className="agency-demo-filter-panel" aria-label="Filter vehicles">
                      <p>Filter vehicles</p>
                      <fieldset>
                        <legend>Condition</legend>
                        <label>
                          <input type="checkbox" checked={newOnly} onChange={toggleNewOnly} />
                          New ({vehicles.filter((vehicle) => vehicle.condition === 'New').length})
                        </label>
                      </fieldset>
                      <fieldset>
                        <legend>Model</legend>
                        <label>
                          <input
                            type="checkbox"
                            checked={modelKeys.includes('bronco-sport')}
                            onChange={() => toggleModel('bronco-sport', 'Bronco Sport')}
                          />
                          Bronco Sport ({vehicles.filter((vehicle) => vehicle.modelKey === 'bronco-sport').length})
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={modelKeys.includes('explorer')}
                            onChange={() => toggleModel('explorer', 'Explorer')}
                          />
                          Explorer ({vehicles.filter((vehicle) => vehicle.modelKey === 'explorer').length})
                        </label>
                      </fieldset>
                      <fieldset>
                        <legend>Drivetrain</legend>
                        <label>
                          <input type="checkbox" checked={drivetrainOnly} onChange={toggleDrivetrain} />
                          4x4 / 4WD ({vehicles.length})
                        </label>
                      </fieldset>
                      <fieldset>
                        <legend>Seating</legend>
                        <label>
                          <input
                            type="checkbox"
                            checked={seatingFilter === 'five-seat'}
                            onChange={() => toggleSeating('five-seat')}
                          />
                          Five seats ({vehicles.filter((vehicle) => vehicle.seatingKey === 'five-seat').length})
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={seatingFilter === 'three-row'}
                            onChange={() => toggleSeating('three-row')}
                          />
                          Three rows ({vehicles.filter((vehicle) => vehicle.seatingKey === 'three-row').length})
                        </label>
                      </fieldset>
                      <button type="button" className="agency-demo-text-action" onClick={clearFilters}>
                        Clear filters
                      </button>
                    </aside>
                    <div className="agency-demo-vsrp-results">
                      <div className="agency-demo-filters">
                        <p>
                          {visibleVehicles.length} matching vehicle
                          {visibleVehicles.length === 1 ? '' : 's'}
                        </p>
                        {seatingFilter ? (
                          <button
                            type="button"
                            className="agency-demo-filter-chip"
                            onClick={() => applySeatingFilter(null)}
                          >
                            {seatingLabel(seatingFilter)} ×
                          </button>
                        ) : null}
                        <label>
                          Sort:
                          <select
                            value={sortKey}
                            onChange={(event) => changeSort(event.target.value as SortKey)}
                          >
                            <option value="price-asc">Price low to high</option>
                            <option value="price-desc">Price high to low</option>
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
                                width={vehicle.imageWidth}
                                height={vehicle.imageHeight}
                                loading="lazy"
                                decoding="async"
                              />
                              <div className="agency-demo-listing-copy">
                                <p className="agency-demo-stock">{vehicle.condition}</p>
                                <h4>{vehicle.name}</h4>
                                <p>{vehicle.color}</p>
                                <p>
                                  {vehicle.engine} · {vehicle.seating}
                                </p>
                                <p className="agency-demo-stock">Stock {vehicle.stock}</p>
                              </div>
                              <div className="agency-demo-listing-action">
                                <p className="agency-demo-price-label">Base MSRP*</p>
                                <p className="agency-demo-price">{formatPrice(vehicle.price)}</p>
                                <button
                                  type="button"
                                  className={`agency-demo-site-btn is-primary is-lead${tourCue === 'explorer' && vehicle.id === 'silver-family' ? ' is-tour-cue' : ''}`}
                                  data-tour={vehicle.id === 'silver-family' ? 'explorer' : 'bronco'}
                                  onClick={(event) => openVehicle(vehicle.id, event)}
                                >
                                  View Vehicle →
                                </button>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="agency-demo-empty">No vehicles match those filters.</p>
                      )}
                      <p className="agency-demo-price-note">*{priceDisclaimer}</p>
                    </div>
                  </div>
                </div>
              ) : null}

              {stage === 'vehicle' && selected ? (
                <article className="agency-demo-vdp">
                  <DealerMasthead
                    active="vehicle"
                    onResearch={(event) => openGuide(researchPath, event)}
                    onInventory={openInventory}
                  />
                  <p className="agency-demo-crumb">
                    <button type="button" onClick={(event) => openInventory(event)}>
                      New Vehicles
                    </button>
                    <span>
                      {' '}
                      / {selected.model} / {selected.trim}
                    </span>
                  </p>
                  <p className="agency-demo-stock">
                    {selected.condition} · Stock {selected.stock}
                  </p>
                  <h3 ref={stageHeadingRef} tabIndex={-1}>
                    {selected.name}
                  </h3>
                  <p className="agency-demo-vdp-meta">
                    {selected.color} · {selected.engine} · {selected.seating}
                  </p>
                  <div className="agency-demo-vdp-layout">
                    <figure className="agency-demo-vdp-visual">
                      <img
                        className="agency-demo-vdp-photo"
                        src={selected.image}
                        alt={selected.alt}
                        width={selected.imageWidth}
                        height={selected.imageHeight}
                        decoding="async"
                      />
                      <figcaption>{selected.photoCaption}</figcaption>
                    </figure>
                    <div className="agency-demo-vdp-buy">
                      <p className="agency-demo-price-label">Base MSRP*</p>
                      <p className="agency-demo-price">{formatPrice(selected.price)}</p>
                      <p className="agency-demo-availability">
                        Stock {selected.stock} · {selected.condition}
                      </p>
                      <p className="agency-demo-price-note">
                        Destination {formatPrice(selected.destination)} is extra. {selected.colorNote}{' '}
                        Options and taxes are extra. This is a reference price, not a dealership offer.
                      </p>
                      <button
                        type="button"
                        className={`agency-demo-site-btn is-convert${availabilityOpen ? '' : ' is-lead'}${tourCue === 'availability' ? ' is-tour-cue' : ''}`}
                        data-tour="availability"
                        onClick={(event) => checkAvailability(event)}
                        disabled={availabilityOpen}
                      >
                        {availabilityOpen ? 'Availability requested' : 'Check Availability →'}
                      </button>
                      {availabilityOpen ? (
                        <div className="agency-demo-availability-card" role="status">
                          <p>Availability interest recorded</p>
                          <p>
                            {selected.name} · Stock {selected.stock}
                          </p>
                          <p>This is an availability-interest action, not a submitted lead.</p>
                        </div>
                      ) : null}
                      <h4>Vehicle details</h4>
                      <dl className="agency-demo-specs">
                        <div>
                          <dt>Drivetrain</dt>
                          <dd>{selected.drivetrain}</dd>
                        </div>
                        <div>
                          <dt>Engine</dt>
                          <dd>{selected.engine}</dd>
                        </div>
                        <div>
                          <dt>Transmission</dt>
                          <dd>{selected.transmission}</dd>
                        </div>
                        <div>
                          <dt>Seating</dt>
                          <dd>{selected.seating}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                  <section className="agency-demo-vdp-more">
                    <ul className="agency-demo-vdp-highlights">
                      {selected.highlights.map((item) => (
                        <li key={item.label}>
                          <strong>{item.label}</strong>
                          <span>{item.value}</span>
                          <em>{item.note}</em>
                        </li>
                      ))}
                    </ul>
                    <p>{selected.summary}</p>
                    <button
                      type="button"
                      className="agency-demo-site-btn"
                      onClick={(event) => openInventory(event)}
                    >
                      Back to 4x4 and 4WD inventory
                    </button>
                  </section>
                </article>
              ) : null}
            </div>
            {recapOpen && recapVehicle ? (
              <>
                <section
                  className={`agency-demo-recap${reportScope === 'last' ? ' is-last' : ''}${wipeTo ? ' is-wiping' : ''}`}
                  aria-label="Journey recap"
                >
                  <p className="agency-demo-recap-kicker">
                    {reportScope === 'last' ? 'Last click' : 'Availability click'}
                  </p>
                  <button
                    type="button"
                    className="agency-demo-recap-back"
                    onClick={() => {
                      setRecapOpen(false)
                      setAnnouncement(`Returned to ${recapVehicle.name}, stock ${recapVehicle.stock}.`)
                    }}
                  >
                    Back to vehicle
                  </button>
                  <h3>
                    <em>
                      {reportScope === 'last' ? '“Check Availability”' : `“${QUERY}”`}
                    </em>
                  </h3>
                  <p className="agency-demo-recap-stock">{recapVehicle.stock}</p>
                  <img
                    className={recapVehicle.id === 'white-compact' ? 'is-bronco' : 'is-explorer'}
                    src={recapVehicle.image}
                    alt={recapVehicle.alt}
                    width={recapVehicle.imageWidth}
                    height={recapVehicle.imageHeight}
                  />
                  <p className="agency-demo-recap-model">
                    {recapVehicle.name}
                    <span>{recapVehicle.seating}</span>
                  </p>
                </section>
                {wipeTo ? (
                  <>
                    <section
                      className={`agency-demo-recap is-outgoing${wipeTo === 'full' ? ' is-last' : ''}`}
                      aria-hidden="true"
                      inert
                    >
                      <p className="agency-demo-recap-kicker">
                        {wipeTo === 'full' ? 'Last click' : 'Availability click'}
                      </p>
                      <h3>
                        <em>{wipeTo === 'full' ? '“Check Availability”' : `“${QUERY}”`}</em>
                      </h3>
                      <p className="agency-demo-recap-stock">{recapVehicle.stock}</p>
                      <img
                        className={recapVehicle.id === 'white-compact' ? 'is-bronco' : 'is-explorer'}
                        src={recapVehicle.image}
                        alt=""
                        width={recapVehicle.imageWidth}
                        height={recapVehicle.imageHeight}
                      />
                      <p className="agency-demo-recap-model">
                        {recapVehicle.name}
                        <span>{recapVehicle.seating}</span>
                      </p>
                    </section>
                    <div
                      className={`agency-demo-seam${wipeTo === 'last' ? ' is-to-last' : ''}`}
                      aria-hidden="true"
                    />
                  </>
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        <div className="agency-demo-aside">
        <aside
          className="agency-demo-measure"
          aria-labelledby="demo-measure-heading"
          data-scene={sceneIndex}
        >
          <div className="agency-demo-scene" aria-hidden="true">
            <img src="/demo/cleveland.svg" alt="" />
          </div>
          <div className="agency-demo-measure-head">
            <p className="agency-demo-measure-kicker">Dealership view</p>
            <p className="agency-demo-measure-journey">
              0{sceneIndex + 1} <span>/ 05</span>
            </p>
          </div>
          <div className="agency-demo-impact">
            <p className="agency-demo-insight-kicker">{insight.kicker}</p>
            <h3 id="demo-measure-heading">{insight.headline}</h3>
            <p className="agency-demo-insight-copy">{insight.explanation}</p>
            {stage === 'guide' && faqNote ? (
              <p className="agency-demo-insight-faq">They opened “{faqNote}”.</p>
            ) : null}
            {reachedAvailability && snapshotVehicle ? (
              <div className="agency-demo-report">
                <div className="agency-demo-switch" role="group" aria-label="Compare reporting views">
                  <button
                    type="button"
                    aria-pressed={reportScope === 'last'}
                    onClick={() => revealReport('last')}
                  >
                    Last click
                  </button>
                  <button
                    type="button"
                    aria-pressed={reportScope === 'full'}
                    onClick={() => revealReport('full')}
                  >
                    Full journey
                  </button>
                </div>
                <p className="agency-demo-chain">
                  {reportScope === 'full' ? (
                    <>
                      <span>{snapshotPath === 'ai' ? 'AI answer' : 'Organic result'}</span>
                      <span>Winter guide</span>
                      <span>{snapshotFit}</span>
                      <span>{snapshotVehicle.model}</span>
                    </>
                  ) : (
                    <>
                      <span>{snapshotVehicle.stock}</span>
                      <span>Availability click</span>
                    </>
                  )}
                </p>
              </div>
            ) : null}
          </div>

          <ol className="agency-demo-journey" aria-label="Observed journey">
            {milestones.map((milestone) => {
              const complete = milestoneComplete(milestone.id)
              const detail = milestoneDetail(milestone.id)
              const active = milestoneActive(milestone.id)
              return (
                <li
                  key={milestone.id}
                  className={`${complete ? (milestone.id === 'discovery' ? 'is-visible' : 'is-complete') : ''}${fresh === milestone.id ? ' is-fresh' : ''}${active ? ' is-active' : ''}`}
                  data-tone={milestone.id}
                  data-milestone={milestone.id}
                >
                  <span className="agency-demo-journey-mark" aria-hidden="true">
                    {complete && milestone.id !== 'discovery' ? <CheckIcon /> : <StopIcon id={milestone.id} />}
                  </span>
                  <strong>{milestone.label}</strong>
                  {detail ? <span className="sr-only">{detail}</span> : null}
                </li>
              )
            })}
          </ol>

          {reachedAvailability ? (
            <div className="agency-demo-payoff">
              <a href="#opportunity-review" className="agency-btn agency-demo-review" data-review-cta="journey">
                Review My Dealership →
              </a>
            </div>
          ) : null}
        </aside>
        </div>
      </div>

      <div className="agency-demo-foot">
        <p className="agency-demo-help">
          <i aria-hidden="true" />
          {helpCopy}
        </p>
        <p className="agency-demo-disclosure">
          Interactive demonstration featuring a fictional Ford Demo dealership, simulated search
          visibility and shopper activity. Search placement is not a verified ranking or referral.
          Vehicle prices are reference base MSRP figures. No actual dealership leads or performance
          results are represented.
        </p>
      </div>

      <p id={liveId} className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  )
}
