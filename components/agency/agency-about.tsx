import { founder } from '@/lib/site-data'

export function AgencyAbout() {
  return (
    <section id="about" className="agency-section agency-about" aria-labelledby="about-heading">
      <div className="agency-section-inner agency-about-grid">
        <div>
          <p className="agency-kicker" style={{ color: 'var(--ag-carbon)' }}>
            {founder.eyebrow}
          </p>
          <h2 id="about-heading">{founder.headline}</h2>
        </div>
        <div>
          <p className="agency-section-copy" style={{ marginTop: 0 }}>
            {founder.copy}
          </p>
          <p className="agency-section-copy">{founder.supporting}</p>
        </div>
      </div>
    </section>
  )
}
