const services = [
  {
    title: 'Dealership SEO',
    body: 'Search-ready authority work for the dealership website, so local shoppers can find the pages that answer their questions.',
    href: '/seo-services',
    label: 'View Dealership SEO',
  },
  {
    title: 'Buyer Research',
    body: 'Research pages that help shoppers compare options and move from a question toward matching inventory.',
    href: '/seo-services#authority-experiences',
    label: 'View buyer research',
  },
  {
    title: 'Event Tracking',
    body: 'Measurement of the buyer actions that matter, so the dealership can see what the website is actually doing.',
    href: '/seo-services#measurement',
    label: 'View event tracking',
  },
] as const

export function AgencyServices() {
  return (
    <section id="services" className="agency-section" aria-labelledby="services-heading">
      <div className="agency-section-inner">
        <p className="agency-kicker" style={{ color: 'var(--ag-carbon)' }}>
          Services
        </p>
        <h2 id="services-heading">Work that connects discovery, inventory, and proof.</h2>
        <p className="agency-section-copy">
          Authomotive works alongside the dealership website, agency, and technology providers you
          already use, connecting discovery, inventory engagement, and measurement without replacing
          the systems already in place.
        </p>
        <ul className="agency-service-list">
          {services.map((service) => (
            <li key={service.title}>
              <h3>{service.title}</h3>
              <p>{service.body}</p>
              <a href={service.href} className="agency-text-link">
                {service.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
