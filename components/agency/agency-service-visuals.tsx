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

const SHELL: Record<
  ServiceId,
  { kicker: string; accent: string; note: string }
> = {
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
    <>
      <AgencyAiMarks className="agency-svc-marks" decorative />
      <p className="agency-svc-query">Which three-row SUVs are best for Cleveland winters?</p>
      <p className="agency-svc-answer">
        A three-row SUV with available four-wheel drive is a common starting point for winter family
        shopping.
      </p>
      <p className="agency-svc-cite">
        <span>1</span>
        Ford Demo Winter SUV Guide
      </p>
    </>
  )
}

function ContentBody() {
  return (
    <div className="agency-svc-article">
      <img
        src={imagery.explorer.src}
        alt={imagery.explorer.alt}
        width={imagery.explorer.width}
        height={imagery.explorer.height}
      />
      <div>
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
    ['Search & Maps', 'Discovery'],
    ['Phone calls', 'Contact'],
    ['Directions', 'Visit'],
    ['Website visits', 'Research'],
  ] as const

  return (
    <div className="agency-svc-profile">
      <div className="agency-svc-profile-id">
        <span className="agency-svc-monogram">{retailer.monogram}</span>
        <div>
          <strong>{retailer.name}</strong>
          <span>{retailer.marketShort}</span>
        </div>
      </div>
      <ul>
        {actions.map(([label, kind]) => (
          <li key={label}>
            <span>{kind}</span>
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function MeasureBody() {
  const events = [
    ['Research', 'Winter SUV guide'],
    ['Inventory', 'AWD selection'],
    ['Vehicle', 'Ford Explorer'],
    ['Stock', 'FD-1842'],
    ['Interest', 'Availability checked'],
  ] as const

  return (
    <ol className="agency-svc-timeline">
      {events.map(([label, value]) => (
        <li key={label}>
          <span>{label}</span>
          <strong>{value}</strong>
        </li>
      ))}
    </ol>
  )
}

function ReportBody() {
  const rows = [
    ['Search', 'Winter guide discovered'],
    ['Shopping', 'Explorer inventory explored'],
    ['Opportunity', 'Expand SUV comparisons'],
  ] as const

  return (
    <div className="agency-svc-summary">
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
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
