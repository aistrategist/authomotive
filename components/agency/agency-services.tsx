import { AgencyServicesShowcase } from '@/components/agency/agency-services-showcase'
import { ServiceVisual, type ServiceId } from '@/components/agency/agency-service-visuals'

const services = [
  {
    n: '01' as ServiceId,
    label: 'Search & AI visibility',
    title: 'Get discovered before they know your name.',
    body: 'We identify the questions buyers are asking and optimize your dealership\'s presence across traditional search, AI-generated answers and local discovery.',
    meta: 'SEO · AEO · GEO · Technical optimization',
    href: '/seo-services',
    link: 'View Dealership SEO',
  },
  {
    n: '02' as ServiceId,
    label: 'Automotive content',
    title: 'Give shoppers something worth finding.',
    body: 'We create original buying guides, model comparisons and vehicle research experiences designed around actual shopping decisions, with direct paths to relevant inventory.',
    meta: 'Research hubs · Buying guides · Model comparisons',
    href: '/seo-services#authority-experiences',
    link: 'View buyer research',
  },
  {
    n: '03' as ServiceId,
    label: 'Local market presence',
    title: 'Become more visible where you sell.',
    body: 'We strengthen your Google Business Profile, identify local search opportunities and measure how nearby shoppers engage with your dealership.',
    meta: 'Google Maps · Business Profiles · Local search',
    href: '/seo-services',
    link: 'View Dealership SEO',
  },
  {
    n: '04' as ServiceId,
    label: 'Measurement & intelligence',
    title: 'Know which work deserves more investment.',
    body: 'We implement automotive event tracking and connect measurable research activity, inventory exploration and conversion events to inform your next marketing decision.',
    meta: 'GA4 · GTM · ASC · Buyer journey measurement',
    href: '/seo-services#measurement',
    link: 'View event tracking',
  },
  {
    n: '05' as ServiceId,
    label: 'Reporting & strategy',
    title: 'Turn performance into a plan.',
    body: 'Each month, we explain what\'s changing, what the evidence suggests and where your dealership should focus next.',
    meta: 'Monthly reporting · Strategic review · Optimization priorities',
    href: '/seo-services#reporting',
    link: 'View reporting',
  },
] as const

export function AgencyServices() {
  return (
    <section id="services" className="agency-services" aria-labelledby="services-heading">
      <AgencyServicesShowcase
        intro={
          <header className="agency-services-intro">
            <p className="agency-services-eyebrow">What we deliver</p>
            <h2 id="services-heading">
              <span>Built for dealerships.</span>
              <em>Driven by buyer behavior.</em>
            </h2>
            <p className="agency-services-lede">
              From search visibility to inventory engagement, we build and continually improve the
              organic marketing experiences that help shoppers find and explore your vehicles.
            </p>
          </header>
        }
      >
        <ol className="agency-services-list">
          {services.map((service) => (
            <li key={service.n} data-service={service.n}>
              <p className="agency-services-index">
                <span>{service.n}</span>
                <span aria-hidden="true">/</span>
                <span>{service.label}</span>
              </p>
              <h3>{service.title}</h3>
              <p className="agency-services-body">{service.body}</p>
              <div className="agency-services-mobile-visual">
                <ServiceVisual id={service.n} />
              </div>
              <p className="agency-services-meta">{service.meta}</p>
              <a href={service.href} className="agency-services-link">
                {service.link}
                <span aria-hidden="true"> →</span>
              </a>
            </li>
          ))}
        </ol>
      </AgencyServicesShowcase>
    </section>
  )
}
