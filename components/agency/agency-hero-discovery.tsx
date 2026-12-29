'use client'

import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'
import { Button } from '@animate-ui/react/primitives/buttons/button'
import { Popover } from '@animate-ui/react/primitives/base-ui/popover'
import { ArrowUpRight, Globe, RotateCcw, Play, X } from 'lucide-react'
import { vehicles, researchGuide } from '@/lib/ford-demo'
import { carbon, CarbonLink } from './carbon-motion'

const explorer = vehicles.find((v) => v.modelKey === 'explorer')!
const timing = carbon.story
const response = [
  'The ',
  explorer.make + ' ' + explorer.model,
  ' is worth',
  ' a look.',
  ' It has',
  ' three rows',
  ' and available',
  ' four-wheel drive.',
]

function Stars() {
  return (
    <svg aria-hidden="true" width="28" height="28" viewBox="0 0 32 32" fill="currentColor">
      <path d="M13 5C14.6 13.7 16.1 15.6 25 17.6 16.1 19.4 14.6 21.1 13 30 11.2 21.1 9.6 19.4 1 17.6 9.6 15.6 11.2 13.7 13 5ZM25 0C25.8 4.8 26.8 5.6 31 6.5 26.8 7.4 25.8 8.3 25 13 24.1 8.3 23.2 7.4 19 6.5 23.2 5.6 24.1 4.8 25 0Z" />
    </svg>
  )
}

function SourceDetails() {
  return (
    <Popover.Root>
      <Popover.Trigger className="c17-tool">
        <Globe size={17} aria-hidden="true" />
        Source details
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} collisionPadding={14} className="c17-position">
          <Popover.Popup className="c17-pop" transition={{ duration: carbon.quick, ease: carbon.ease }}>
            <Popover.Title>About this example</Popover.Title>
            <Popover.Description>
              This simulated AI answer cites a fictional Ford Demo buying guide. Checking availability shows
              interest. No lead was submitted.
            </Popover.Description>

            <Popover.Close aria-label="Close source details">
              <X size={18} aria-hidden="true" />
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

export function AgencyHeroDiscovery({ paused }: { paused: boolean }) {
  const root = useRef<HTMLDivElement>(null)
  const clock = useRef<ReturnType<typeof animate> | null>(null)
  const [pass, setPass] = useState(0)
  const [reduced, setReduced] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    setReady(true)
    media.addEventListener('change', sync)
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio >= 0.32), {
            threshold: [0, 0.32],
          })
    if (observer) observer.observe(root.current!)
    else setVisible(true)
    return () => {
      media.removeEventListener('change', sync)
      observer?.disconnect()
    }
  }, [])

  useEffect(() => {
    const el = root.current
    if (!ready || !el || reduced) return
    const parts = Array.from(el.querySelectorAll<HTMLElement>('[data-cue]'))
    const fade = (time: number, start: number, span: number) => {
      const t = Math.min(1, Math.max(0, (time - start) / span))
      return 1 - (1 - t) ** 3
    }
    const cues = parts.map((node) => ({ node, at: Number(node.dataset.cue) }))
    const paint = (t: number) => {
      for (const { node, at } of cues) {
        const alpha = fade(t, at, 0.45)
        // Readable first paint, brighter phrases on first pass. Replay starts from a quiet panel.
        const floor = pass === 0 ? 0.68 : 0.58
        node.style.opacity = String(floor + (1 - floor) * alpha)
      }
      const warmth = fade(t, timing.source, 0.45) * (1 - fade(t, timing.vehicle, 0.88))
      el.style.setProperty('--c17-light', String(warmth))
      el.style.setProperty('--c17-scan', String(fade(t, timing.rule, 0.8)))
    }
    const reset = () => {
      parts.forEach((node) => node.style.removeProperty('opacity'))
      el.style.removeProperty('--c17-light')
      el.style.removeProperty('--c17-scan')
    }
    const animation = animate(0, timing.end, {
      autoplay: false,
      duration: timing.end,
      ease: 'linear',
      onUpdate: paint,
      onComplete: reset,
    })
    clock.current = animation
    return () => {
      animation.stop()
      clock.current = null
      reset()
    }
  }, [ready, reduced, pass])

  useEffect(() => {
    const animation = clock.current
    if (!animation || animation.state === 'finished') return
    if (paused || !visible) animation.pause()
    else animation.play()
  }, [paused, visible, ready, reduced, pass])

  return (
    <div className="c17" ref={root}>
      <section className="c17-panel" aria-label="Simulated AI search and dealership visit">
        <div className="c17-top">
          <Stars />
          AI Search <span>Demo</span>
        </div>
        <p className="c17-question" data-cue={timing.question}>
          What’s a good three-row SUV for Cleveland winters?
        </p>
        <div className="c17-body">
          <div className="c17-star">
            <Stars />
          </div>
          <p className="c17-answer">
            {response.map((text, i) =>
              i === 1 ? (
                <strong key={i} data-cue={timing.answer + i * 0.17}>
                  {text}
                </strong>
              ) : (
                <span key={i} data-cue={timing.answer + i * 0.17}>
                  {text}
                </span>
              ),
            )}{' '}
            <sup aria-hidden="true">[1]</sup>
          </p>
          <a
            className="c17-source"
            href="#shopper-demo"
            aria-label={`Follow this example in the shopper demo, ${researchGuide.title}`}
          >
            <span aria-hidden="true">1</span>
            <div>
              <small>Your Dealership</small>
              <strong>{researchGuide.title}</strong>
            </div>
            <ArrowUpRight aria-hidden="true" size={20} />
          </a>
          <div className="c17-tools">
            {ready ? <SourceDetails /> : <small>Illustrative search</small>}
            {ready && !reduced && (
              <Button
                type="button"
                className="c17-tool"
                hoverScale={1}
                tapScale={carbon.press}
                disabled={paused}
                onClick={() => setPass((v) => v + 1)}
                aria-label="Replay AI search animation"
              >
                <RotateCcw size={16} aria-hidden="true" />
                Replay
              </Button>
            )}
          </div>
        </div>
        <div className="c17-rule" aria-hidden="true" />
        <div className="c17-meta">On your website</div>
        <div className="c17-result">
          <strong data-cue={timing.vehicle}>
            {explorer.model} <span>·</span> {explorer.stock}
          </strong>
          <span data-cue={timing.interest}>Availability checked</span>
        </div>
      </section>
      <CarbonLink className="c17-demo" href="#shopper-demo">
        <span>
          <Play size={16} aria-hidden="true" fill="currentColor" />
        </span>
        <strong>See AI visibility in action</strong>
        <small>21-second demo</small>
      </CarbonLink>
    </div>
  )
}
