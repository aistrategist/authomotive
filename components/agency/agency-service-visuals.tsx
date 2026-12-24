import { AgencyAiMarks } from '@/components/agency/agency-ai-marks'
import { imagery, retailer } from '@/lib/ford-demo'

export type ServiceId = '01' | '02' | '03' | '04' | '05'

export const SERVICE_HEADLINES: Record<ServiceId, readonly [string, string]> = {
  '01': ['Get discovered.', 'Become the answer.'],
  '02': ['Create the guide.', 'Guide the buyer.'],
  '03': ['Own your market.', 'Start locally.'],
  '04': ['Follow the journey.', 'Reveal the impact.'],
  '05': ['Understand what works.', 'Decide what’s next.'],
}

const SHELL: Record<ServiceId, { kicker: string; accent: string; note: string }> = {
  '01': {
    kicker: 'Search & AI visibility',
    accent: 'is-search',
    note: 'Illustrative example. Not a verified ranking or citation.',
  },
  '02': {
    kicker: 'Automotive content',
    accent: 'is-content',
    note: 'Illustrative research preview. Not a live inventory listing.',
  },
  '03': {
    kicker: 'Local market presence',
    accent: 'is-local',
    note: 'Fictional Ford Demo dealership. Not a real listing or ranking.',
  },
  '04': {
    kicker: 'Measurement & intelligence',
    accent: 'is-measure',
    note: 'Interest is recorded separately from a lead.',
  },
  '05': {
    kicker: 'Reporting & strategy',
    accent: 'is-report',
    note: 'Sample summary for demonstration. Not verified client results.',
  },
}

export function ServiceVisual({ id }: { id: ServiceId }) {
  const shell = SHELL[id]

  return (
    <figure className={`agency-svc-visual ${shell.accent}`}>
      <header className="agency-svc-head">
        <span className="agency-svc-kicker">{shell.kicker}</span>
        <span className="agency-svc-index">{id} / 05</span>
      </header>
      <div className="agency-svc-body">
        {id === '01' ? <SearchBody /> : null}
        {id === '02' ? <ContentBody /> : null}
        {id === '03' ? <LocalBody /> : null}
        {id === '04' ? <MeasureBody /> : null}
        {id === '05' ? <ReportBody /> : null}
      </div>
      <p className="agency-svc-note">{shell.note}</p>
    </figure>
  )
}

function SearchBody() {
  return (
    <div className="agency-svc-search">
      <AgencyAiMarks className="agency-svc-marks" decorative />
      <div className="agency-svc-question">
        <span>Shopper question</span>
        <p>Which three-row SUVs are best for Cleveland winters?</p>
      </div>
      <p className="agency-svc-answer">
        A three-row SUV with available four-wheel drive is a common starting point for winter family
        shopping.
      </p>
      <p className="agency-svc-cite">
        <span>1</span>
        <em>
          <small>Dealership source</small>
          Ford Demo Winter SUV Guide
        </em>
      </p>
    </div>
  )
}

function ContentBody() {
  return (
    <div className="agency-svc-article">
      <div className="agency-svc-article-photos">
        <img
          src={imagery.bronco.src}
          alt={imagery.bronco.alt}
          width={imagery.bronco.width}
          height={imagery.bronco.height}
        />
        <img
          src={imagery.explorer.src}
          alt={imagery.explorer.alt}
          width={imagery.explorer.width}
          height={imagery.explorer.height}
        />
      </div>
      <div className="agency-svc-article-copy">
        <p className="agency-svc-kicker">Buying guide</p>
        <strong>Bronco Sport or Explorer</strong>
        <p>Compare seating, winter confidence and the inventory behind the research.</p>
        <em>See matching inventory →</em>
      </div>
    </div>
  )
}

function LocalBody() {
  const actions = [
    ['Phone', 'Call Ford Demo'],
    ['Place', retailer.marketShort],
    ['Directions', 'Get directions'],
    ['Website', retailer.domain],
  ] as const

  return (
    <div className="agency-svc-profile">
      <div className="agency-svc-profile-hero">
        <div className="agency-svc-profile-id">
          <span className="agency-svc-monogram">{retailer.monogram}</span>
          <div>
            <strong>{retailer.name}</strong>
            <span>{retailer.marketShort}</span>
            <span>Business profile</span>
          </div>
        </div>
        <div className="agency-svc-profile-stock">
          <img
            src={imagery.explorer.src}
            alt={imagery.explorer.alt}
            width={imagery.explorer.width}
            height={imagery.explorer.height}
          />
          <span>Listed inventory · FD-1842</span>
        </div>
      </div>
      <ul>
        {actions.map(([label, value]) => (
          <li key={label}>
            <ProfileIcon name={label} />
            <span>{label}</span>
            {value}
          </li>
        ))}
      </ul>
    </div>
  )
}

function MeasureBody() {
  const events = [
    ['research', 'Research', 'Winter SUV guide'],
    ['inventory', 'Inventory', 'AWD selection'],
    ['vehicle', 'Vehicle', 'Ford Explorer'],
    ['stock', 'Stock', 'FD-1842'],
    ['interest', 'Interest', 'Availability checked'],
  ] as const

  return (
    <ol className="agency-svc-timeline">
      {events.map(([tone, label, value]) => (
        <li key={label} data-tone={tone}>
          <span className="agency-svc-timeline-mark">
            <MeasureIcon tone={tone} />
          </span>
          <span>{label}</span>
          <strong>{value}</strong>
        </li>
      ))}
    </ol>
  )
}

function ReportBody() {
  const rows = [
    ['Search', 'Winter guide discovered', '72%'],
    ['Shopping', 'Explorer inventory explored', '58%'],
    ['Opportunity', 'Expand SUV comparisons', '44%'],
  ] as const

  return (
    <div className="agency-svc-summary">
      <p className="agency-svc-sample">Illustrative monthly sample</p>
      <svg className="agency-svc-trend" viewBox="0 0 220 42" aria-hidden="true">
        <polyline
          fill="none"
          stroke="#267d80"
          strokeWidth="2"
          points="8,30 48,26 88,22 128,18 168,20 212,12"
        />
        <circle cx="212" cy="12" r="2.4" fill="#7eb8ba" />
      </svg>
      <dl>
        {rows.map(([label, value, width]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              <span className="agency-svc-bar" style={{ width }} />
            </dd>
          </div>
        ))}
      </dl>
      <p className="agency-svc-next">
        <span>Recommended next action</span>
        Expand the winter buying guide to cover additional three-row SUVs.
      </p>
    </div>
  )
}

function ProfileIcon({ name }: { name: string }) {
  if (name === 'Phone') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M4.2 2.8h2.1l.7 2.2-1.3.8a8.2 8.2 0 0 0 4.5 4.5l.8-1.3 2.2.7v2.1c0 .6-.5 1.1-1.1 1.1C6.8 13 3 9.2 3 3.9c0-.6.5-1.1 1.2-1.1Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
    )
  }
  if (name === 'Place') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 13.4s4.2-3.4 4.2-6.3A4.2 4.2 0 0 0 3.8 7.1C3.8 10 8 13.4 8 13.4Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        />
        <circle cx="8" cy="7" r="1.3" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  if (name === 'Directions') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8h8.2L8.8 5.6M11.2 8 8.8 10.4" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M3 4.2v7.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="2.4" y="3.2" width="11.2" height="9.6" rx="1.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      <path d="M2.4 6h11.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

function MeasureIcon({ tone }: { tone: string }) {
  if (tone === 'research') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path
          d="M8 4.1c-1.5-1-3.4-1.2-5.2-.6v8.2c1.8-.6 3.7-.4 5.2.6 1.5-1 3.4-1.2 5.2-.6V3.5c-1.8-.6-3.7-.4-5.2.6Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.3"
        />
      </svg>
    )
  }
  if (tone === 'inventory') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <rect x="2.4" y="3.2" width="11.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <rect x="2.4" y="9.4" width="11.2" height="3.4" rx="0.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  if (tone === 'vehicle') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M2.4 9.1 4.2 5.4h7.6l1.8 3.7v3.3H2.4V9.1Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M2.4 9.1h11.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  if (tone === 'stock') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3.2 3.4h6.4l3.2 3.2v6H3.2V3.4Z" fill="none" stroke="currentColor" strokeWidth="1.3" />
        <path d="M9.6 3.4v3.2h3.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.4 8.2 6.3 11l6.3-6.4" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
}
