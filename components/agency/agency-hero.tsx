export function AgencyHero() {
  return (
    <section id="top" className="agency-hero" aria-labelledby="agency-hero-heading">
      <div className="agency-hero-inner">
        <div className="agency-rise">
          <p className="agency-kicker">Automotive marketing and measurement</p>
          <h1 id="agency-hero-heading">
            <span>Get found.</span>
            <span>Guide buyers.</span>
            <span>Prove what works.</span>
          </h1>
          <p className="agency-lede">
            Authomotive helps dealerships reach more local shoppers through search and AI, connect
            buyer research to available inventory, and measure the actions that move shoppers closer
            to a purchase.
          </p>
          <div className="agency-actions">
            <a href="#opportunity-review" className="agency-btn" data-review-cta="hero">
              Request My Opportunity Review
            </a>
            <a href="#services" className="agency-btn-secondary">
              Explore Our Services
            </a>
          </div>
        </div>
        <ol className="agency-index">
          <li>
            <span>01</span>
            Reach local shoppers through search and AI.
          </li>
          <li>
            <span>02</span>
            Connect buyer research to available inventory.
          </li>
          <li>
            <span>03</span>
            Measure the actions that move a purchase closer.
          </li>
        </ol>
      </div>
    </section>
  )
}
