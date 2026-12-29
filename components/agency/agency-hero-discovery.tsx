'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { searchQuery } from '@/lib/ford-demo'

function SearchIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="8.4" cy="8.4" r="5.1" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12.3 12.3 16.4 16.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SparkIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 1.2 9.05 6.1 14 7.2 9.05 8.3 8 13.2 6.95 8.3 2 7.2 6.95 6.1Z"
        fill="currentColor"
      />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M7.2 5.1v9.8L15.1 10 7.2 5.1Z" fill="currentColor" />
    </svg>
  )
}

function Wheel({
  x,
  y,
  rx,
  ry,
  near = false,
}: {
  x: number
  y: number
  rx: number
  ry: number
  near?: boolean
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="0" cy="0" rx={rx} ry={ry} fill="#101418" stroke={near ? '#F4F2EC' : '#A4AFB9'} strokeWidth={near ? 2.15 : 1.4} />
      <ellipse cx="0" cy="0" rx={rx * 0.58} ry={ry * 0.58} fill="#1b2127" stroke="#A4AFB9" strokeWidth="1.1" />
      <ellipse cx="0" cy="0" rx={rx * 0.16} ry={ry * 0.16} fill={near ? '#F47732' : '#8d99a4'} />
      <path
        d={`M0 ${-ry * 0.5}v${ry}M${-rx * 0.42} ${-ry * 0.18}l${rx * 0.84} ${ry * 0.36}M${-rx * 0.42} ${ry * 0.18}l${rx * 0.84} ${-ry * 0.36}`}
        fill="none"
        stroke="#A4AFB9"
        strokeWidth={near ? 1.15 : 0.95}
      />
    </g>
  )
}

function DiscoveryVehicle({ uid }: { uid: string }) {
  const silhouette =
    'M160 270c-2-14 8-24 26-28l28 8 134-24 42-54 40-58 174 14 16 56 32 30 24 34c2 20-6 36-24 44l-36 8c-8-28-28-46-54-46s-46 18-54 46H292c-8-28-28-46-54-46s-46 18-54 46l-10-6c-8-8-10-20-6-34l-8-30c0-10 2-14 0-20Z'

  return (
    <svg
      className="agency-hero-vehicle"
      viewBox="0 0 800 480"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-body`} x1="150" y1="120" x2="690" y2="360" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#536068" stopOpacity="0.92" />
          <stop offset="0.45" stopColor="#1e262c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#101418" stopOpacity="0.94" />
        </linearGradient>
        <linearGradient id={`${uid}-fascia`} x1="150" y1="240" x2="250" y2="350" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#627078" stopOpacity="0.94" />
          <stop offset="1" stopColor="#171c21" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${uid}-hood`} x1="168" y1="176" x2="400" y2="236" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f4f2ec" stopOpacity="0.22" />
          <stop offset="1" stopColor="#2a333a" stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={`${uid}-glass`} x1="280" y1="108" x2="640" y2="196" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#d7e0e6" stopOpacity="0.32" />
          <stop offset="1" stopColor="#8d99a4" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id={`${uid}-side`} x1="330" y1="210" x2="680" y2="340" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a333a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#12171b" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={`${uid}-roof`} x1="300" y1="110" x2="620" y2="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#3a454c" stopOpacity="0.92" />
          <stop offset="1" stopColor="#1a2126" stopOpacity="0.94" />
        </linearGradient>
        <radialGradient id={`${uid}-lamp`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ff9a58" stopOpacity="0.95" />
          <stop offset="1" stopColor="#f47732" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff9a58" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ff9a58" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff9a58" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${uid}-clip`}>
          <path d={silhouette} />
        </clipPath>
      </defs>

      <ellipse className="agency-hero-vehicle-shadow" cx="430" cy="414" rx="255" ry="16" fill="#07090d" opacity="0.74" />
      <ellipse cx="436" cy="406" rx="190" ry="9" fill="#20262c" opacity="0.4" />

      <g className="agency-hero-vehicle-wheels">
        <Wheel x={348} y={324} rx={13.5} ry={25.5} />
        <Wheel x={648} y={316} rx={12.5} ry={23.5} />
      </g>

      <g className="agency-hero-vehicle-body">
        <path
          d="M348 226 L604 214 C634 220 656 236 668 258 L676 294 C678 314 670 330 652 338 L616 346 C608 318 588 300 562 300 C536 300 516 318 508 346 L348 334 Z"
          fill={`url(#${uid}-side)`}
          stroke="#8d99a4"
          strokeWidth="1.1"
        />
        <path
          d="M214 250 L348 226 L348 334 L292 340 C284 312 264 294 238 294 C212 294 192 312 184 340 L174 334 C166 326 164 314 168 300 Z"
          fill={`url(#${uid}-body)`}
        />
        <path
          d="M160 270 C158 256 168 246 186 242 L214 250 L214 340 L182 344 C168 340 158 328 156 312 L154 286 C154 276 156 272 160 270 Z"
          fill={`url(#${uid}-fascia)`}
          stroke="#F4F2EC"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M186 242 L214 250 L348 226 L390 172 L248 184 L174 214 C168 224 172 234 186 242 Z"
          fill={`url(#${uid}-hood)`}
          stroke="#F4F2EC"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <path d="M198 218 C238 202 288 190 346 184" fill="none" stroke="#F4F2EC" strokeWidth="1.1" opacity="0.55" />
        <path
          d="M248 184 L390 172 L430 114 L292 124 C274 140 258 160 248 184 Z"
          fill={`url(#${uid}-glass)`}
          stroke="#F4F2EC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M292 124 L430 114 L604 128 L498 146 C428 140 358 134 292 124 Z"
          fill={`url(#${uid}-roof)`}
          stroke="#F4F2EC"
          strokeWidth="1.55"
          strokeLinejoin="round"
        />
        <path
          d="M348 226 L390 172 L430 114 L604 128 L620 184 L652 214 L508 226 L348 226 Z"
          fill={`url(#${uid}-glass)`}
          stroke="#A4AFB9"
          strokeWidth="1.15"
        />
        <path d="M430 114 L454 172 M498 146 L508 226" fill="none" stroke="#A4AFB9" strokeWidth="1.15" />
        <path
          d="M604 128 L666 164 L676 248 L620 184 Z"
          fill="#1b2227"
          stroke="#F4F2EC"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M612 142 L652 168 L658 214 L624 186 Z" fill={`url(#${uid}-glass)`} />
        <path
          className="agency-hero-vehicle-contour"
          d="M186 242 L214 250 L348 226 L390 172 L430 114 L604 128 L666 164"
          fill="none"
          stroke="#A4AFB9"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path d="M292 124 L248 184 M430 114 L390 172 M498 146 L454 172 M604 128 L620 184" fill="none" stroke="#A4AFB9" strokeWidth="1.2" />
        <path d="M214 292 L348 272 L652 268" fill="none" stroke="#A4AFB9" strokeWidth="1.3" />
        <path d="M214 250 L348 226" fill="none" stroke="#F4F2EC" strokeWidth="1.35" />
        <path
          d="M244 192 C256 186 272 186 282 192 C284 202 280 212 272 216 C260 218 248 214 242 206 C242 200 242 194 244 192 Z"
          fill="#20262c"
          stroke="#A4AFB9"
          strokeWidth="1.15"
        />
        <path d="M182 292 H252 V318 H182 Z" fill="#12171b" stroke="#A4AFB9" strokeWidth="1.1" />
        <path d="M188 300 H246 M188 308 H246" stroke="#A4AFB9" strokeWidth="1.1" />
        <path d="M176 324 H258" stroke="#20262c" strokeWidth="8" opacity="0.7" />
        <path
          className="agency-hero-vehicle-lamp"
          d="M164 264 C178 256 196 254 210 258 C212 270 210 280 204 286 C190 290 176 288 164 280 C162 272 162 268 164 264 Z"
          fill="#FF9A58"
        />
        <path
          d="M298 246 C312 240 326 240 338 244 C340 254 338 262 332 268 C320 270 308 268 298 262 C296 254 296 250 298 246 Z"
          fill="#FF9A58"
          opacity="0.76"
        />
        <path d="M166 262 C178 256 194 254 206 258" fill="none" stroke="#F4F2EC" strokeWidth="1.15" />
        <ellipse className="agency-hero-vehicle-lamp-glow" cx="188" cy="272" rx="28" ry="16" fill={`url(#${uid}-lamp)`} />
        <path
          className="agency-hero-vehicle-accent"
          d="M174 336 C214 348 262 354 318 352 H508"
          fill="none"
          stroke="#F47732"
          strokeWidth="1.85"
          strokeLinecap="round"
        />
        <path
          d="M654 246 C666 254 672 266 670 280 C660 284 648 284 638 278 C640 266 646 254 654 246 Z"
          fill="#20262c"
          stroke="#A4AFB9"
          strokeWidth="1.15"
        />
      </g>

      <g className="agency-hero-vehicle-wheels">
        <Wheel x={238} y={358} rx={25} ry={47} near />
        <Wheel x={548} y={350} rx={23.5} ry={45} near />
      </g>

      <path
        className="agency-hero-vehicle-arch"
        d="M184 358 C194 324 214 304 238 304 C262 304 282 324 292 358 M500 350 C510 318 528 300 548 300 C570 300 588 318 598 350"
        fill="none"
        stroke="#F4F2EC"
        strokeWidth="1.7"
      />

      <g clipPath={`url(#${uid}-clip)`}>
        <rect className="agency-hero-vehicle-sweep" x="-90" y="90" width="96" height="320" fill={`url(#${uid}-sweep)`} />
      </g>
    </svg>
  )
}

export function AgencyHeroDiscovery({ paused }: { paused: boolean }) {
  const uid = useId().replace(/:/g, '')
  const rootRef = useRef<HTMLAnchorElement>(null)
  const [inView, setInView] = useState(true)
  const [hidden, setHidden] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    const onVis = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVis)
    const node = rootRef.current
    const observer = node
      ? new IntersectionObserver(
          ([entry]) => setInView(entry.isIntersecting),
          { threshold: 0.18 },
        )
      : null
    if (node && observer) observer.observe(node)
    return () => {
      mq.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', onVis)
      observer?.disconnect()
    }
  }, [])

  const motionOff = paused || reduced || hidden || !inView

  return (
    <a
      ref={rootRef}
      href="#shopper-demo"
      className={`agency-hero-discovery${motionOff ? ' is-still' : ''}`}
      aria-label="Follow this shopper through the 21-second interactive demo"
    >
      <span className="agency-hero-query">
        <SearchIcon />
        <span>{searchQuery}</span>
        <span className="agency-hero-query-spark">
          <SparkIcon />
        </span>
      </span>
      <DiscoveryVehicle uid={uid} />
      <span className="agency-hero-invite">
        <span className="agency-hero-invite-play">
          <PlayIcon />
        </span>
        <span className="agency-hero-invite-copy">
          <strong>Follow this shopper →</strong>
          <em>21-second interactive demo</em>
        </span>
      </span>
    </a>
  )
}
