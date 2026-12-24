import { imagery } from '@/lib/ford-demo'

export function AgencyHeroShowroom() {
  return (
    <div className="agency-hero-showroom">
      <div className="agency-hero-showroom-studio" aria-hidden="true" />
      <svg
        className="agency-hero-showroom-paths"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path className="is-flow" d="M430 210 C620 188, 760 246, 910 318 C1040 380, 1160 392, 1320 360" />
        <path className="is-flow" d="M390 470 C560 430, 720 448, 880 510 C1020 564, 1168 548, 1340 500" />
        <path className="is-flow" d="M470 690 C640 640, 790 668, 960 704 C1100 734, 1220 712, 1360 668" />
        <path className="is-flow is-soft" d="M520 140 C700 168, 860 150, 1040 210 C1180 256, 1288 248, 1410 214" />
        <path className="is-flow is-soft" d="M360 560 C540 590, 700 548, 860 590 C1010 628, 1180 612, 1388 574" />
        <path
          className="is-signal"
          d="M455 248 C640 230, 790 286, 940 352 C1060 406, 1168 418, 1288 392"
        />
        <circle className="is-spark" cx="612" cy="236" r="2.2" />
        <circle className="is-spark" cx="848" cy="332" r="1.8" />
        <circle className="is-spark" cx="1094" cy="404" r="2.4" />
        <circle className="is-spark" cx="734" cy="468" r="1.6" />
        <circle className="is-spark" cx="1210" cy="528" r="2" />
      </svg>
      <p className="agency-hero-showroom-q is-a">Best three-row SUVs for Cleveland winters</p>
      <p className="agency-hero-showroom-q is-b">Compare family SUVs near me</p>
      <figure className="agency-hero-showroom-stage">
        <span className="agency-hero-showroom-floor" aria-hidden="true" />
        <img
          src={imagery.explorer.src}
          alt={imagery.explorer.alt}
          width={imagery.explorer.width}
          height={imagery.explorer.height}
          fetchPriority="high"
          decoding="async"
        />
        <figcaption className="agency-hero-showroom-id">
          <strong>Ford Explorer</strong>
          <span>FD-1842</span>
        </figcaption>
      </figure>
      <p className="agency-hero-showroom-note">Illustrative discovery scene. Not a verified ranking.</p>
    </div>
  )
}
