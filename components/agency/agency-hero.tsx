import { AgencyHeroEngine } from '@/components/agency/agency-hero-engine'
import { AgencyHeroJourney } from '@/components/agency/agency-hero-journey'
import { AgencyHeroJourneyMotion } from '@/components/agency/agency-hero-journey-motion'
import { AgencyHeroMotion } from '@/components/agency/agency-hero-motion'
import { AgencyHeroShowroom } from '@/components/agency/agency-hero-showroom'
import { AgencyHeroShowroomMotion } from '@/components/agency/agency-hero-showroom-motion'

const desktopAvif =
  '/hero/car-dealership-marketing-768.avif 768w, /hero/car-dealership-marketing-1024.avif 1024w, /hero/car-dealership-marketing-1440.avif 1440w, /hero/car-dealership-marketing-1838.avif 1838w'
const desktopWebp =
  '/hero/car-dealership-marketing-768.webp 768w, /hero/car-dealership-marketing-1024.webp 1024w, /hero/car-dealership-marketing-1440.webp 1440w, /hero/car-dealership-marketing-1838.webp 1838w'
const desktopJpg =
  '/hero/car-dealership-marketing-768.jpg 768w, /hero/car-dealership-marketing-1024.jpg 1024w, /hero/car-dealership-marketing-1440.jpg 1440w, /hero/car-dealership-marketing-1838.jpg 1838w'
const mobileAvif =
  '/hero/car-dealership-marketing-mobile-640.avif 640w, /hero/car-dealership-marketing-mobile-860.avif 860w, /hero/car-dealership-marketing-mobile-1066.avif 1066w'
const mobileWebp =
  '/hero/car-dealership-marketing-mobile-640.webp 640w, /hero/car-dealership-marketing-mobile-860.webp 860w, /hero/car-dealership-marketing-mobile-1066.webp 1066w'
const mobileJpg =
  '/hero/car-dealership-marketing-mobile-640.jpg 640w, /hero/car-dealership-marketing-mobile-860.jpg 860w, /hero/car-dealership-marketing-mobile-1066.jpg 1066w'

export type HeroVariant = 'photo' | 'showroom' | 'journey' | 'engine'

export function AgencyHero({ variant = 'journey' }: { variant?: HeroVariant }) {
  const showroom = variant === 'showroom'
  const journey = variant === 'journey'
  const engine = variant === 'engine'

  return (
    <section
      id="top"
      className={`agency-hero${showroom ? ' is-showroom' : ''}${journey ? ' is-journey' : ''}${engine ? ' is-engine' : ''}`}
      aria-labelledby="agency-hero-heading"
    >
      {engine ? (
        <AgencyHeroEngine />
      ) : journey ? (
        <AgencyHeroJourney />
      ) : showroom ? (
        <AgencyHeroShowroom />
      ) : (
        <>
          <div className="agency-hero-media">
            <picture>
              <source media="(max-width: 899px)" type="image/avif" srcSet={mobileAvif} sizes="100vw" />
              <source media="(max-width: 899px)" type="image/webp" srcSet={mobileWebp} sizes="100vw" />
              <source media="(max-width: 899px)" srcSet={mobileJpg} sizes="100vw" />
              <source type="image/avif" srcSet={desktopAvif} sizes="100vw" />
              <source type="image/webp" srcSet={desktopWebp} sizes="100vw" />
              <img
                src="/hero/car-dealership-marketing-1838.jpg"
                srcSet={desktopJpg}
                sizes="100vw"
                alt="Dealership manager reviewing marketing analytics on a tablet while a customer receives a white Jeep on the showroom floor."
                width={1838}
                height={856}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
          <div className="agency-hero-grade" aria-hidden="true" />
        </>
      )}
      {engine ? null : journey ? (
        <AgencyHeroJourneyMotion />
      ) : showroom ? (
        <AgencyHeroShowroomMotion />
      ) : (
        <AgencyHeroMotion />
      )}
      <div className="agency-hero-inner">
        <div className="agency-hero-copy">
          <p className="agency-kicker">Automotive digital marketing</p>
          <h1 id="agency-hero-heading">
            <span>Your next sale</span>
            <span>starts with</span>
            <span>
              a search<span className="agency-hero-stop">.</span>
            </span>
          </h1>
          <p className="agency-lede">
            We help dealerships get discovered on Google, Maps and AI search, guide shoppers to
            inventory, and measure the actions that matter.
          </p>
          <div className="agency-actions">
            <a href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </a>
            <a href="#shopper-demo" className="agency-btn-secondary">
              See It in Action →
            </a>
          </div>
          <p className="agency-hero-note">Works with your existing dealership website.</p>
        </div>
      </div>
    </section>
  )
}
