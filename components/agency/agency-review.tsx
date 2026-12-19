'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { finalCta } from '@/lib/site-data'
import { submitOpportunityReview, type ReviewRequest } from '@/lib/submit-review'
import { trackReviewSubmitSuccess } from '@/lib/track-review'

export function AgencyReview() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const submittingRef = useRef(false)
  const successHeadingRef = useRef<HTMLHeadingElement>(null)
  const errorRegionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (status === 'success') successHeadingRef.current?.focus()
    if (status === 'error') errorRegionRef.current?.focus()
  }, [status])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submittingRef.current || status === 'submitting') return
    const form = event.currentTarget
    const formData = new FormData(form)
    const data: ReviewRequest = {
      name: String(formData.get('name') ?? '').trim(),
      email: String(formData.get('email') ?? '').trim(),
      dealership: String(formData.get('dealership') ?? '').trim(),
      website: String(formData.get('website') ?? '').trim(),
      role: String(formData.get('role') ?? '').trim(),
      concern: String(formData.get('concern') ?? ''),
      notes: String(formData.get('notes') ?? '').trim(),
      company_website: String(formData.get('company_website') ?? ''),
    }

    const nextErrors: Record<string, string> = {}
    if (!data.name) nextErrors.name = 'Please enter your name.'
    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
      nextErrors.email = 'Please enter a valid work email.'
    }
    if (!data.dealership) nextErrors.dealership = 'Please enter your dealership or group.'
    if (!data.website) nextErrors.website = 'Please enter your website URL.'
    if (!data.concern) nextErrors.concern = 'Please choose a primary concern.'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      setStatus('idle')
      const firstKey = ['name', 'email', 'dealership', 'website', 'concern'].find((key) => nextErrors[key])
      requestAnimationFrame(() => {
        form.querySelector<HTMLElement>(firstKey ? `#review-${firstKey}` : '[aria-invalid="true"]')?.focus()
      })
      return
    }

    submittingRef.current = true
    setStatus('submitting')
    try {
      const result = await submitOpportunityReview(data)
      if (result.ok) {
        trackReviewSubmitSuccess()
        setStatus('success')
        return
      }
      if (result.errors) setErrors(result.errors)
      setStatus('error')
      submittingRef.current = false
    } catch {
      setStatus('error')
      submittingRef.current = false
    }
  }

  return (
    <section
      id="opportunity-review"
      className="agency-section agency-review"
      aria-labelledby="review-heading"
    >
      <div className="agency-section-inner">
        <p className="agency-kicker">{finalCta.eyebrow}</p>
        <h2 id="review-heading">{finalCta.headline}</h2>
        <div className="agency-review-grid">
          <div>
            <p className="agency-section-copy" style={{ marginTop: 0 }}>
              {finalCta.supporting}
            </p>
            <p className="agency-section-copy">{finalCta.confidence}</p>
          </div>

          <div className="agency-form">
            {status === 'success' ? (
              <div role="status" className="agency-success">
                <h3 ref={successHeadingRef} tabIndex={-1}>
                  {finalCta.successHeading}
                </h3>
                <p className="agency-form-note">{finalCta.successCopy}</p>
              </div>
            ) : (
              <form noValidate onSubmit={handleSubmit}>
                <div
                  className="absolute -left-[9999px] h-px w-px overflow-hidden"
                  aria-hidden="true"
                  inert
                >
                  <input name="company_website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                </div>

                <div className="agency-form-row">
                  <label htmlFor="review-name">
                    Name
                    <input
                      id="review-name"
                      name="name"
                      autoComplete="name"
                      required
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'review-name-error' : undefined}
                    />
                    {errors.name ? (
                      <span id="review-name-error" className="agency-field-error">
                        {errors.name}
                      </span>
                    ) : null}
                  </label>
                  <label htmlFor="review-email">
                    Work email
                    <input
                      id="review-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'review-email-error' : undefined}
                    />
                    {errors.email ? (
                      <span id="review-email-error" className="agency-field-error">
                        {errors.email}
                      </span>
                    ) : null}
                  </label>
                </div>

                <div className="agency-form-row">
                  <label htmlFor="review-dealership">
                    Dealership or dealer group
                    <input
                      id="review-dealership"
                      name="dealership"
                      autoComplete="organization"
                      required
                      aria-invalid={Boolean(errors.dealership)}
                      aria-describedby={errors.dealership ? 'review-dealership-error' : undefined}
                    />
                    {errors.dealership ? (
                      <span id="review-dealership-error" className="agency-field-error">
                        {errors.dealership}
                      </span>
                    ) : null}
                  </label>
                  <label htmlFor="review-website">
                    Website URL
                    <input
                      id="review-website"
                      name="website"
                      type="url"
                      inputMode="url"
                      placeholder="https://"
                      autoComplete="url"
                      required
                      aria-invalid={Boolean(errors.website)}
                      aria-describedby={errors.website ? 'review-website-error' : undefined}
                    />
                    {errors.website ? (
                      <span id="review-website-error" className="agency-field-error">
                        {errors.website}
                      </span>
                    ) : null}
                  </label>
                </div>

                <div className="agency-form-row">
                  <label htmlFor="review-role">
                    Role
                    <input id="review-role" name="role" autoComplete="organization-title" />
                  </label>
                  <label htmlFor="review-concern">
                    Primary concern
                    <select
                      id="review-concern"
                      name="concern"
                      required
                      defaultValue=""
                      aria-invalid={Boolean(errors.concern)}
                      aria-describedby={errors.concern ? 'review-concern-error' : undefined}
                    >
                      <option value="" disabled>
                        Choose one
                      </option>
                      {finalCta.concernOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {errors.concern ? (
                      <span id="review-concern-error" className="agency-field-error">
                        {errors.concern}
                      </span>
                    ) : null}
                  </label>
                </div>

                <label htmlFor="review-notes">
                  What should your website be doing better? (optional)
                  <textarea id="review-notes" name="notes" rows={4} />
                </label>

                {status === 'error' ? (
                  <div ref={errorRegionRef} role="alert" tabIndex={-1} className="agency-form-error">
                    {finalCta.errorCopy}
                  </div>
                ) : null}

                {status === 'submitting' ? (
                  <p role="status" className="sr-only">
                    Sending your request
                  </p>
                ) : null}

                <button type="submit" className="agency-btn" disabled={status === 'submitting'} aria-busy={status === 'submitting'}>
                  {status === 'submitting' ? 'Sending…' : finalCta.submitLabel}
                </button>
                <p className="agency-form-consent">{finalCta.consent}</p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
