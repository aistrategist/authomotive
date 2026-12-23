'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

const stages = [
  {
    index: '01',
    title: 'Be discovered.',
    meta: 'SEO · AEO · GEO',
  },
  {
    index: '02',
    title: 'Create demand.',
    meta: 'Research · Inventory',
  },
  {
    index: '03',
    title: 'See what follows.',
    meta: 'Measurement · Insights',
  },
] as const

function DiscoveryArt() {
  return (
    <div className="agency-intro-art is-discover" aria-hidden="true">
      <div className="agency-intro-pane is-search">
        <span>search.example</span>
        <strong>Best family SUVs for Cleveland winters</strong>
      </div>
      <div className="agency-intro-pane is-answer">
        <em>AI answer</em>
        <p>Ford Demo compares the Bronco Sport and Explorer for Cleveland winters.</p>
        <span>forddemo.example</span>
      </div>
    </div>
  )
}

function DemandArt() {
  return (
    <figure className="agency-intro-art is-demand">
      <img
        src="/images/ford-bronco-sport-big-bend.webp"
        alt=""
        width={1280}
        height={930}
      />
      <figcaption>
        <span>Matching inventory</span>
        <strong>Bronco Sport Big Bend 4x4</strong>
        <em>Stock FD-1907</em>
      </figcaption>
    </figure>
  )
}

function MeasureArt() {
  return (
    <div className="agency-intro-art is-measure" aria-hidden="true">
      <p>Buyer journey</p>
      <ol>
        <li>Search</li>
        <li>Research</li>
        <li>Inventory</li>
        <li>Vehicle</li>
        <li className="is-live">Availability</li>
      </ol>
      <span>Activity recorded · not a lead</span>
    </div>
  )
}

const arts = [DiscoveryArt, DemandArt, MeasureArt] as const

export function AgencyOrganicIntro() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return
      const subjects = root.querySelectorAll('.agency-intro-art')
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
        gsap.set(subjects, { autoAlpha: 1, y: 0 })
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
      gsap.set(subjects, { autoAlpha: 0.22, y: 12 })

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
        tl.to(subjects, { autoAlpha: 1, y: 0, duration: 0.62, stagger: 0.1 }, 0)
        tl.set(active.dot, { autoAlpha: 1 }, 0.2)
        tl.to(active.path, { strokeDashoffset: 0, duration: 1.45, ease: 'power1.inOut' }, 0.2)
        tl.to(active.glow, { strokeDashoffset: 0, duration: 1.45, ease: 'power1.inOut' }, 0.2)
        tl.to(
          travel,
          {
            t: 1,
            duration: 1.45,
            ease: 'power1.inOut',
            onUpdate: () => {
              const point = active.path.getPointAtLength(active.length * travel.t)
              active.dot.setAttribute('cx', String(point.x))
              active.dot.setAttribute('cy', String(point.y))
            },
          },
          0.2,
        )
        tl.to(active.dot, { autoAlpha: 0, duration: 0.28 }, 1.62)
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.32)) {
            play()
            observer.disconnect()
          }
        },
        { threshold: [0.32, 0.5] },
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
        <p className="agency-intro-eyebrow">The next generation of automotive SEO</p>
        <h2 id="organic-growth-heading">
          <span>We don't just bring shoppers to your website.</span>
          <em>We connect them to your inventory.</em>
        </h2>
        <p className="agency-intro-body">
          Powerful search visibility. Exceptional automotive content. Connected buyer experiences. All
          working together on the website you already own.
        </p>

        <div className="agency-intro-stage">
          <svg className="agency-intro-signal is-across" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
            <path className="agency-intro-signal-glow" d="M18 12 H982" />
            <path className="agency-intro-signal-path" d="M18 12 H982" />
            <circle className="agency-intro-signal-dot" cx="18" cy="12" r="4.5" />
          </svg>
          <svg className="agency-intro-signal is-down" viewBox="0 0 24 1000" preserveAspectRatio="none" aria-hidden="true">
            <path className="agency-intro-signal-glow" d="M12 18 V982" />
            <path className="agency-intro-signal-path" d="M12 18 V982" />
            <circle className="agency-intro-signal-dot" cx="12" cy="18" r="4.5" />
          </svg>
          <ol className="agency-intro-sequence">
            {stages.map((item, index) => {
              const Art = arts[index]
              return (
                <li key={item.index}>
                  <Art />
                  <p className="agency-intro-index">{item.index}</p>
                  <h3>{item.title}</h3>
                  <p className="agency-intro-meta">{item.meta}</p>
                </li>
              )
            })}
          </ol>
        </div>

        <a href="#shopper-demo" className="agency-intro-cue">
          <span>One shopper. One connected journey.</span>
          <em>See what happens when it all works together.</em>
          <i aria-hidden="true" />
        </a>
      </div>
      <div className="agency-intro-fade" aria-hidden="true" />
    </section>
  )
}
