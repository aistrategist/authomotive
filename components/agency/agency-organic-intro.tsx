'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

function DiscoveryArt() {
  return (
    <svg className="agency-intro-art" viewBox="0 0 320 196" aria-hidden="true">
      <rect x="18" y="16" width="284" height="164" fill="#fbf7f0" stroke="#1c2226" strokeWidth="1.1" />
      <path d="M18 40h284" stroke="#1c2226" strokeOpacity=".18" />
      <circle cx="34" cy="28" r="3.1" fill="#1c2226" fillOpacity=".28" />
      <circle cx="46" cy="28" r="3.1" fill="#1c2226" fillOpacity=".18" />
      <circle cx="58" cy="28" r="3.1" fill="#1c2226" fillOpacity=".12" />
      <rect x="78" y="22" width="168" height="12" fill="none" stroke="#1c2226" strokeOpacity=".22" />
      <text x="86" y="31.5" fill="#5c5852" fontSize="8" letterSpacing=".04em">
        best family suvs for cleveland winters
      </text>
      <path d="M34 58h92" stroke="#1c2226" strokeOpacity=".16" />
      <path d="M34 70h248" stroke="#f47732" strokeWidth="1.2" />
      <path
        d="M46 86.5 48.4 93l6.6 1.8-6.6 1.8L46 103l-2.4-6.4-6.6-1.8 6.6-1.8Z"
        fill="#f47732"
      />
      <text x="60" y="96" fill="#1c2226" fontSize="9.5" fontWeight="700">
        AI Overview
      </text>
      <text x="34" y="116" fill="#3d4146" fontSize="9">
        Ford Demo compares the Bronco Sport and Explorer.
      </text>
      <rect x="32" y="128" width="256" height="36" fill="#fff6ea" stroke="#f47732" strokeWidth="1.4" />
      <circle cx="48" cy="146" r="8" fill="#1c2226" />
      <text x="45.1" y="149.2" fill="#f7f8f8" fontSize="8" fontWeight="700">
        FD
      </text>
      <text x="64" y="143" fill="#1c2226" fontSize="10" fontWeight="700">
        Best Family SUVs for Cleveland Winters
      </text>
      <text x="64" y="156" fill="#6a645c" fontSize="8">
        forddemo.example · Your research guide
      </text>
    </svg>
  )
}

function ShopperArt() {
  return (
    <svg className="agency-intro-art" viewBox="0 0 320 196" aria-hidden="true">
      <rect x="18" y="16" width="168" height="164" fill="#fbf7f0" stroke="#1c2226" strokeWidth="1.1" />
      <text x="32" y="40" fill="#f47732" fontSize="8" letterSpacing=".16em">
        WINTER GUIDE
      </text>
      <text x="32" y="60" fill="#1c2226" fontSize="13" fontWeight="700">
        How many seats
      </text>
      <text x="32" y="76" fill="#1c2226" fontSize="13" fontWeight="700">
        does your family need?
      </text>
      <path d="M32 90h138" stroke="#1c2226" strokeOpacity=".14" />
      <text x="32" y="108" fill="#4d4740" fontSize="8.5">
        Compare traction, cargo and
      </text>
      <text x="32" y="120" fill="#4d4740" fontSize="8.5">
        seating before you visit.
      </text>
      <rect x="32" y="136" width="62" height="22" fill="none" stroke="#1c2226" strokeOpacity=".35" />
      <text x="41" y="150.5" fill="#1c2226" fontSize="8">
        Five seats
      </text>
      <rect x="102" y="136" width="66" height="22" fill="#1c2226" />
      <text x="111" y="150.5" fill="#f7f8f8" fontSize="8">
        Three rows
      </text>
      <path d="M186 98h28" stroke="#f47732" strokeWidth="1.4" />
      <path d="M208 92.5 216 98l-8 5.5" fill="none" stroke="#f47732" strokeWidth="1.4" />
      <rect x="222" y="42" width="80" height="112" fill="#fbf7f0" stroke="#1c2226" strokeWidth="1.1" />
      <rect x="232" y="54" width="60" height="38" fill="#e7e1d6" />
      <path d="M240 80h44l-6-12h-10l-6-8h-16l-6 8h-8Z" fill="#1c2226" fillOpacity=".78" />
      <circle cx="250" cy="82" r="4.2" fill="#fbf7f0" stroke="#1c2226" />
      <circle cx="276" cy="82" r="4.2" fill="#fbf7f0" stroke="#1c2226" />
      <text x="232" y="110" fill="#1c2226" fontSize="9" fontWeight="700">
        Explorer
      </text>
      <text x="232" y="124" fill="#6a645c" fontSize="8">
        FD-1842
      </text>
      <text x="232" y="142" fill="#f47732" fontSize="8" letterSpacing=".08em">
        IN STOCK
      </text>
    </svg>
  )
}

function MeasureArt() {
  return (
    <svg className="agency-intro-art" viewBox="0 0 320 196" aria-hidden="true">
      <rect x="18" y="16" width="284" height="164" fill="#fbf7f0" stroke="#1c2226" strokeWidth="1.1" />
      <text x="34" y="40" fill="#f47732" fontSize="8" letterSpacing=".16em">
        ORGANIC JOURNEY
      </text>
      <path d="M42 150V58" stroke="#1c2226" strokeOpacity=".2" />
      <path d="M42 150h236" stroke="#1c2226" strokeOpacity=".2" />
      <path
        d="M54 132c22-6 28-28 48-30 22-2 28 18 50 16 24-2 30-34 52-40 18-5 32 8 50 4"
        fill="none"
        stroke="#1c2226"
        strokeOpacity=".28"
        strokeWidth="1.2"
      />
      <path
        className="agency-intro-measure-path"
        d="M54 132c22-6 28-28 48-30 22-2 28 18 50 16 24-2 30-34 52-40 18-5 32 8 50 4"
        fill="none"
        stroke="#f47732"
        strokeWidth="1.8"
      />
      <circle cx="54" cy="132" r="3.2" fill="#fbf7f0" stroke="#1c2226" />
      <circle cx="102" cy="102" r="3.2" fill="#fbf7f0" stroke="#1c2226" />
      <circle cx="152" cy="118" r="3.2" fill="#fbf7f0" stroke="#1c2226" />
      <circle cx="204" cy="78" r="3.2" fill="#fbf7f0" stroke="#1c2226" />
      <circle cx="254" cy="82" r="5.2" fill="#f47732" />
      <text x="48" y="166" fill="#6a645c" fontSize="7.5">
        Search
      </text>
      <text x="92" y="166" fill="#6a645c" fontSize="7.5">
        Guide
      </text>
      <text x="140" y="166" fill="#6a645c" fontSize="7.5">
        Inventory
      </text>
      <text x="194" y="166" fill="#6a645c" fontSize="7.5">
        Vehicle
      </text>
      <text x="240" y="166" fill="#1c2226" fontSize="7.5" fontWeight="700">
        Interest
      </text>
    </svg>
  )
}

const capabilities = [
  {
    index: '01',
    title: 'Get discovered.',
    meta: 'SEO · AEO · GEO',
    body: 'Earn visibility where shoppers ask their most important questions.',
    Art: DiscoveryArt,
  },
  {
    index: '02',
    title: 'Guide the buyer.',
    meta: 'Automotive content & UX',
    body: 'Turn research into relevant inventory and vehicle discovery.',
    Art: ShopperArt,
  },
  {
    index: '03',
    title: 'Measure the impact.',
    meta: 'Organic intelligence',
    body: 'Connect organic engagement to inventory views, vehicle consideration and conversion activity.',
    Art: MeasureArt,
  },
] as const

export function AgencyOrganicIntro() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const arts = root.querySelectorAll('.agency-intro-art')
      const signals = [...root.querySelectorAll('.agency-intro-signal')].flatMap((signal) => {
        const path = signal.querySelector('.agency-intro-signal-path')
        const glow = signal.querySelector('.agency-intro-signal-glow')
        const dot = signal.querySelector('.agency-intro-signal-dot')
        if (!(path instanceof SVGPathElement) || !(glow instanceof SVGPathElement) || !(dot instanceof SVGCircleElement)) {
          return []
        }
        return [{ signal, path, glow, dot, length: path.getTotalLength() }]
      })
      if (!signals.length) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const settle = () => {
        signals.forEach(({ path, glow, dot, length }) => {
          path.style.strokeDasharray = `${length}`
          glow.style.strokeDasharray = `${length}`
          path.style.strokeDashoffset = '0'
          glow.style.strokeDashoffset = '0'
          gsap.set(dot, { autoAlpha: 0 })
        })
        gsap.set(arts, { autoAlpha: 1, y: 0 })
        root.classList.add('is-ready')
      }

      if (reduce) {
        settle()
        return
      }

      signals.forEach(({ path, glow, dot, length }) => {
        path.style.strokeDasharray = `${length}`
        glow.style.strokeDasharray = `${length}`
        path.style.strokeDashoffset = `${length}`
        glow.style.strokeDashoffset = `${length}`
        gsap.set(dot, { autoAlpha: 0 })
      })
      gsap.set(arts, { autoAlpha: 0.28, y: 10 })

      let played = false
      const play = () => {
        if (played) return
        played = true
        const active = signals.find(({ signal }) => getComputedStyle(signal).display !== 'none') ?? signals[0]
        const travel = { t: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          onComplete: () => {
            settle()
          },
        })
        tl.to(arts, { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.12 }, 0)
        tl.set(active.dot, { autoAlpha: 1 }, 0.18)
        tl.to(active.path, { strokeDashoffset: 0, duration: 1.55, ease: 'power1.inOut' }, 0.18)
        tl.to(active.glow, { strokeDashoffset: 0, duration: 1.55, ease: 'power1.inOut' }, 0.18)
        tl.to(
          travel,
          {
            t: 1,
            duration: 1.55,
            ease: 'power1.inOut',
            onUpdate: () => {
              const point = active.path.getPointAtLength(active.length * travel.t)
              active.dot.setAttribute('cx', String(point.x))
              active.dot.setAttribute('cy', String(point.y))
            },
          },
          0.18,
        )
        tl.to(active.dot, { autoAlpha: 0, duration: 0.28 }, 1.7)
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.38)) {
            play()
            observer.disconnect()
          }
        },
        { threshold: [0.38, 0.55] },
      )
      observer.observe(root)
      return () => observer.disconnect()
    },
    { scope: rootRef },
  )

  return (
    <section
      ref={rootRef}
      id="organic-growth"
      className="agency-intro"
      aria-labelledby="organic-growth-heading"
    >
      <div className="agency-intro-inner">
        <p className="agency-intro-eyebrow">Organic growth for automotive dealerships</p>
        <h2 id="organic-growth-heading">
          <span>We create the content shoppers find.</span>
          <em>And show you where it leads.</em>
        </h2>
        <p className="agency-intro-body">
          We build automotive research experiences that help your dealership get discovered in Google
          Search and AI-generated answers, guide shoppers toward your inventory, and reveal which
          organic experiences generate meaningful shopping activity.
        </p>

        <div className="agency-intro-stage">
          <svg className="agency-intro-signal is-across" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
            <path className="agency-intro-signal-glow" d="M20 12 H980" />
            <path className="agency-intro-signal-path" d="M20 12 H980" />
            <circle className="agency-intro-signal-dot" cx="20" cy="12" r="4.5" />
          </svg>
          <svg className="agency-intro-signal is-down" viewBox="0 0 24 1000" preserveAspectRatio="none" aria-hidden="true">
            <path className="agency-intro-signal-glow" d="M12 20 V980" />
            <path className="agency-intro-signal-path" d="M12 20 V980" />
            <circle className="agency-intro-signal-dot" cx="12" cy="20" r="4.5" />
          </svg>
          <ol className="agency-intro-caps">
            {capabilities.map((item) => (
              <li key={item.index}>
                <item.Art />
                <p className="agency-intro-index">{item.index}</p>
                <h3>{item.title}</h3>
                <p className="agency-intro-meta">{item.meta}</p>
                <p>{item.body}</p>
              </li>
            ))}
          </ol>
        </div>

        <a href="#shopper-demo" className="agency-intro-cue">
          <span>What does that look like in practice?</span>
          <i aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
