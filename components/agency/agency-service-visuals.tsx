import { imagery } from '@/lib/ford-demo'

export type ServiceId = '01' | '02' | '03' | '04' | '05'

export function ServiceVisual({ id }: { id: ServiceId }) {
  if (id === '01') return <SearchVisual />
  if (id === '02') return <ContentVisual />
  if (id === '03') return <LocalVisual />
  if (id === '04') return <MeasureVisual />
  return <ReportVisual />
}

function SearchVisual() {
  return (
    <figure className="agency-svc-visual is-search">
      <figcaption className="agency-svc-kicker">Illustrative AI answer</figcaption>
      <p className="agency-svc-query">Which three-row SUVs are best for Cleveland winters?</p>
      <p className="agency-svc-answer">
        For a three-row winter shopper, a family SUV with available four-wheel drive is a common
        starting point. A dealership research guide can explain seating, traction and inventory
        without asking the buyer to know the store name first.
      </p>
      <p className="agency-svc-source">
        <span>Supporting source</span>
        Ford Demo Winter SUV Guide
      </p>
      <p className="agency-svc-note">Illustrative composition. Not a verified ranking or citation.</p>
    </figure>
  )
}

function ContentVisual() {
  return (
    <figure className="agency-svc-visual is-content">
      <img
        src={imagery.explorer.src}
        alt={imagery.explorer.alt}
        width={imagery.explorer.width}
        height={imagery.explorer.height}
      />
      <figcaption>
        <span className="agency-svc-kicker">Buying guide</span>
        <strong>Bronco Sport or Explorer</strong>
        <span>Compare seating, winter confidence and the inventory behind the research.</span>
        <em>See matching inventory →</em>
      </figcaption>
    </figure>
  )
}

function LocalVisual() {
  return (
    <figure className="agency-svc-visual is-local">
      <svg viewBox="0 0 640 420" role="img" aria-label="Illustrative Cleveland-area market map" preserveAspectRatio="xMidYMid slice">
        <rect width="640" height="420" fill="#d5e0d6" />
        <path
          d="M0 0h640v118c-36 8-78 4-118 16-46 14-86 8-132 2-58-8-104 10-158 18C168 162 92 154 0 138V0z"
          fill="#7fa3b8"
        />
        <path
          d="M0 138c92 16 168 24 232 16 54-8 100-26 158-18 46 6 86 12 132-2 40-12 82-8 118-16v18c-40 10-86 8-124 20-50 16-96 10-146 4-62-8-112 12-168 20C132 188 64 180 0 164v-26z"
          fill="#c9d7cc"
        />
        <path
          d="M292 132c10 28 4 58-2 88-8 40 16 78 8 128"
          fill="none"
          stroke="#6d94a8"
          strokeWidth="10"
        />
        <path d="M36 214h568M48 268h544M62 322h516M118 168v220M214 176v212M338 170v218M456 182v206M548 196v190" stroke="#b7c6ba" strokeWidth="2.2" />
        <path d="M86 248c62-28 128-16 188 8 54 22 124 14 196-16" fill="none" stroke="#8aa394" strokeWidth="3.4" />
        <path d="M142 300c48-10 96 8 148 4 58-4 104-22 168-8" fill="none" stroke="#8aa394" strokeWidth="2.6" />
        <circle cx="338" cy="248" r="34" fill="#39735b" fillOpacity="0.16" />
        <circle cx="338" cy="248" r="8" fill="#39735b" />
        <circle cx="214" cy="286" r="4.5" fill="#4f6f60" />
        <circle cx="456" cy="228" r="4.5" fill="#4f6f60" />
        <circle cx="392" cy="312" r="4.5" fill="#4f6f60" />
        <circle cx="268" cy="232" r="4.5" fill="#4f6f60" />
      </svg>
      <figcaption>
        <span className="agency-svc-kicker">Illustrative market</span>
        <strong>Cleveland-area geography</strong>
        <ul>
          <li>Business profile details</li>
          <li>Calls, directions and website activity</li>
        </ul>
        <span className="agency-svc-note">Not a real dealership location or ranking.</span>
      </figcaption>
    </figure>
  )
}

function MeasureVisual() {
  const events = [
    'Research guide viewed',
    'AWD inventory explored',
    'Explorer vehicle viewed · FD-1842',
    'Availability interest recorded',
  ]

  return (
    <figure className="agency-svc-visual is-measure">
      <figcaption className="agency-svc-kicker">Ford Demo journey</figcaption>
      <ol>
        {events.map((event) => (
          <li key={event}>{event}</li>
        ))}
      </ol>
      <p className="agency-svc-note">Connected shopping events from the demonstration narrative.</p>
    </figure>
  )
}

function ReportVisual() {
  const rows = [
    ['Organic search', 'Guide visibility holding'],
    ['AI visibility', 'Guides appearing in research answers'],
    ['Inventory engagement', 'Explorer views after comparison'],
    ['Local activity', 'Directions and calls from nearby shoppers'],
  ] as const

  return (
    <figure className="agency-svc-visual is-report">
      <figcaption className="agency-svc-kicker">Illustrative monthly review</figcaption>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="agency-svc-observe">
        Shoppers who open winter comparisons continue into Explorer inventory more often than
        shoppers who land on a single model page.
      </p>
      <p className="agency-svc-next">
        Next: Expand winter SUV comparisons to cover the models shoppers explore most frequently.
      </p>
      <p className="agency-svc-note">Sample reporting for demonstration. Not verified client results.</p>
    </figure>
  )
}
