'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useRef } from 'react'

gsap.registerPlugin(useGSAP)

type Point = { x: number; y: number }

function pointIn(canvas: DOMRect, el: Element, xRatio: number, yRatio: number): Point {
  const rect = el.getBoundingClientRect()
  return {
    x: rect.left - canvas.left + rect.width * xRatio,
    y: rect.top - canvas.top + rect.height * yRatio,
  }
}

function curve(from: Point, to: Point, bend: number) {
  const mx = (from.x + to.x) / 2
  return `C ${mx} ${from.y + bend * 0.35}, ${mx} ${to.y - bend * 0.2}, ${to.x} ${to.y}`
}

function layoutSignals(root: HTMLElement) {
  const canvas = root.querySelector('.agency-intro-canvas')
  if (!(canvas instanceof HTMLElement)) return
  const photo = canvas.querySelector('.agency-intro-research-photo')
  const inventory = canvas.querySelector('.agency-intro-inventory')
  const intel = canvas.querySelector('.agency-intro-intel')
  const research = canvas.querySelector('.agency-intro-research')
  if (!photo || !inventory || !intel || !research) return

  const box = canvas.getBoundingClientRect()
  if (box.width < 8 || box.height < 8) return

  const compact = window.matchMedia('(max-width: 1023px)').matches
  const origin = pointIn(box, photo, compact ? 0.28 : 0.62, compact ? 0.58 : 0.46)
  const stock = pointIn(box, inventory, compact ? 0.22 : 0.18, compact ? 0.42 : 0.38)
  const insight = pointIn(box, intel, compact ? 0.18 : 0.22, compact ? 0.42 : 0.48)
  const home = pointIn(box, research, compact ? 0.12 : 0.1, compact ? 0.16 : 0.18)
  const intelBox = intel.getBoundingClientRect()
  const descent = {
    x: insight.x,
    y: Math.min(box.height - 4, intelBox.bottom - box.top + (compact ? 14 : 18)),
  }

  const forward = `M ${origin.x} ${origin.y} ${curve(origin, stock, compact ? 18 : 26)} ${curve(stock, insight, compact ? 16 : 14)}`
  const back = `M ${insight.x} ${insight.y} C ${insight.x - (compact ? 36 : 72)} ${insight.y + 18}, ${home.x + 24} ${home.y + 64}, ${home.x} ${home.y}`
  const lead = `M ${insight.x} ${insight.y} L ${descent.x} ${descent.y}`

  canvas.querySelectorAll('.agency-intro-signal').forEach((signal) => {
    if (!(signal instanceof SVGSVGElement)) return
    signal.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`)
    const path = signal.querySelector('.agency-intro-signal-path')
    const glow = signal.querySelector('.agency-intro-signal-glow')
    const retrace = signal.querySelector('.agency-intro-signal-return')
    const exit = signal.querySelector('.agency-intro-signal-lead')
    const nodes = [...signal.querySelectorAll('.agency-intro-signal-node')]
    const dot = signal.querySelector('.agency-intro-signal-dot')
    if (path instanceof SVGPathElement) path.setAttribute('d', forward)
    if (glow instanceof SVGPathElement) glow.setAttribute('d', forward)
    if (retrace instanceof SVGPathElement) retrace.setAttribute('d', back)
    if (exit instanceof SVGPathElement) exit.setAttribute('d', lead)
    const points = [origin, stock, insight]
    nodes.forEach((node, index) => {
      const point = points[index]
      if (!point) return
      node.setAttribute('cx', String(point.x))
      node.setAttribute('cy', String(point.y))
    })
    if (dot instanceof SVGCircleElement) {
      dot.setAttribute('cx', String(origin.x))
      dot.setAttribute('cy', String(origin.y))
    }
  })
}

function SignalGraphic({ variant }: { variant: 'wide' | 'compact' }) {
  return (
    <svg
      className={`agency-intro-signal is-${variant}`}
      viewBox="0 0 640 560"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path className="agency-intro-signal-return" d="M0 0" />
      <path className="agency-intro-signal-lead" d="M0 0" />
      <path className="agency-intro-signal-glow" d="M0 0" />
      <path className="agency-intro-signal-path" d="M0 0" />
      <circle className="agency-intro-signal-node is-origin" cx="0" cy="0" r="4.5" />
      <circle className="agency-intro-signal-node is-inventory" cx="0" cy="0" r="4.5" />
      <circle className="agency-intro-signal-node is-intel" cx="0" cy="0" r="4.5" />
      <circle className="agency-intro-signal-dot" cx="0" cy="0" r="5" />
    </svg>
  )
}

export function AgencyOrganicIntro() {
  const rootRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      const collect = () =>
        [...root.querySelectorAll('.agency-intro-signal')].flatMap((signal) => {
          const path = signal.querySelector('.agency-intro-signal-path')
          const glow = signal.querySelector('.agency-intro-signal-glow')
          const retrace = signal.querySelector('.agency-intro-signal-return')
          const lead = signal.querySelector('.agency-intro-signal-lead')
          const dot = signal.querySelector('.agency-intro-signal-dot')
          const nodes = [...signal.querySelectorAll('.agency-intro-signal-node')]
          if (
            !(path instanceof SVGPathElement) ||
            !(glow instanceof SVGPathElement) ||
            !(retrace instanceof SVGPathElement) ||
            !(lead instanceof SVGPathElement) ||
            !(dot instanceof SVGCircleElement)
          ) {
            return []
          }
          return [
            {
              signal,
              path,
              glow,
              retrace,
              lead,
              dot,
              nodes,
              length: path.getTotalLength(),
              returnLength: retrace.getTotalLength(),
              leadLength: lead.getTotalLength(),
            },
          ]
        })

      layoutSignals(root)
      let signals = collect()
      if (!signals.length) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const settle = () => {
        layoutSignals(root)
        signals = collect()
        signals.forEach(({ path, glow, retrace, lead, dot, nodes, length, returnLength, leadLength }) => {
          path.style.strokeDasharray = `${length}`
          glow.style.strokeDasharray = `${length}`
          retrace.style.strokeDasharray = `${returnLength}`
          lead.style.strokeDasharray = `${leadLength}`
          path.style.strokeDashoffset = '0'
          glow.style.strokeDashoffset = '0'
          retrace.style.strokeDashoffset = '0'
          lead.style.strokeDashoffset = '0'
          gsap.set(dot, { autoAlpha: 0 })
          gsap.set(nodes, { autoAlpha: 1 })
        })
        root.classList.add('is-ready')
      }

      if (reduce) {
        settle()
        const onResize = () => settle()
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
      }

      const prime = () => {
        layoutSignals(root)
        signals = collect()
        signals.forEach(({ path, glow, retrace, lead, dot, nodes, length, returnLength, leadLength }) => {
          path.style.strokeDasharray = `${length}`
          glow.style.strokeDasharray = `${length}`
          retrace.style.strokeDasharray = `${returnLength}`
          lead.style.strokeDasharray = `${leadLength}`
          path.style.strokeDashoffset = `${length}`
          glow.style.strokeDashoffset = `${length}`
          retrace.style.strokeDashoffset = `${returnLength}`
          lead.style.strokeDashoffset = `${leadLength}`
          gsap.set(dot, { autoAlpha: 0 })
          gsap.set(nodes, { autoAlpha: 0.28 })
        })
      }
      prime()

      let played = false
      const play = () => {
        if (played) return
        played = true
        prime()
        const active =
          signals.find(({ signal }) => getComputedStyle(signal).display !== 'none') ?? signals[0]
        const travel = { t: 0 }
        const tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          onComplete: settle,
        })
        tl.set(active.dot, { autoAlpha: 1 }, 0.08)
        tl.to(active.nodes[0], { autoAlpha: 1, duration: 0.28 }, 0.08)
        tl.to(active.path, { strokeDashoffset: 0, duration: 1.55, ease: 'power1.inOut' }, 0.12)
        tl.to(active.glow, { strokeDashoffset: 0, duration: 1.55, ease: 'power1.inOut' }, 0.12)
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
          0.12,
        )
        tl.to(active.nodes[1], { autoAlpha: 1, duration: 0.24 }, 0.78)
        tl.to(active.nodes[2], { autoAlpha: 1, duration: 0.24 }, 1.42)
        tl.to(active.retrace, { strokeDashoffset: 0, duration: 0.9, ease: 'power1.inOut' }, 1.58)
        tl.to(active.lead, { strokeDashoffset: 0, duration: 0.42, ease: 'power1.inOut' }, 1.72)
        tl.to(active.dot, { autoAlpha: 0, duration: 0.28 }, 1.62)
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.28)) {
            play()
            observer.disconnect()
          }
        },
        { threshold: [0.28, 0.5] },
      )
      observer.observe(root)

      const onResize = () => {
        if (played || root.classList.contains('is-ready')) settle()
        else prime()
      }
      window.addEventListener('resize', onResize)
      return () => {
        observer.disconnect()
        window.removeEventListener('resize', onResize)
      }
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
        <div className="agency-intro-copy">
          <p className="agency-intro-eyebrow">The intelligence behind organic growth</p>
          <h2 id="organic-growth-heading">
            <span>The art of being discovered.</span>
            <em>The science of what follows.</em>
          </h2>
          <p className="agency-intro-body">
            We create exceptional automotive content designed to rank, connect shoppers to your
            inventory, and measure the journey beyond the click.
          </p>
          <p className="agency-intro-close">
            Create exceptional experiences. Understand what works. Build on it.
          </p>
        </div>

        <figure className="agency-intro-canvas">
          <figcaption className="sr-only">
            Conceptual illustration of automotive research content connecting a shopper to dealership
            inventory, then to recorded buyer activity that informs the next content experience.
          </figcaption>

          <article className="agency-intro-research">
            <header>
              <span>Ford Demo</span>
              <em>Model research</em>
            </header>
            <p className="agency-intro-research-kicker">Cleveland winter guide</p>
            <h3>Best Family SUVs for Cleveland Winters</h3>
            <div className="agency-intro-research-photo">
              <img
                src="/images/ford-bronco-sport-big-bend.webp"
                alt=""
                width={1280}
                height={930}
              />
            </div>
          </article>

          <aside className="agency-intro-inventory">
            <img
              src="/images/ford-bronco-sport-big-bend.webp"
              alt=""
              width={1280}
              height={930}
            />
            <div>
              <span>Matching inventory</span>
              <strong>Bronco Sport Big Bend 4x4</strong>
              <em>Stock FD-1907</em>
            </div>
          </aside>

          <aside className="agency-intro-intel">
            <p>Observed journey</p>
            <ol>
              <li>Search</li>
              <li>Research</li>
              <li>Inventory</li>
              <li>Vehicle</li>
              <li className="is-live">Availability</li>
            </ol>
            <span>Conceptual activity · not a lead</span>
          </aside>

          <SignalGraphic variant="wide" />
          <SignalGraphic variant="compact" />
        </figure>

        <a href="#shopper-demo" className="agency-intro-cue">
          <span>Now, follow one shopper through the experience.</span>
          <i aria-hidden="true" />
        </a>
      </div>
      <div className="agency-intro-fade" aria-hidden="true" />
    </section>
  )
}
