'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { finalCta } from '@/lib/site-data'
import { submitOpportunityReview, type ReviewRequest } from '@/lib/submit-review'
import { trackReviewSubmitSuccess } from '@/lib/track-review'

const concernChoices = [
  { value: 'Our content is not earning enough visibility', label: 'Search visibility' },
  { value: 'Our AI discovery foundation is unclear', label: 'AI discovery' },
  { value: 'Important buyer actions are not being tracked', label: 'Tracking and attribution' },
  { value: 'We cannot clearly explain performance', label: 'Reporting clarity' },
  { value: 'We need help across research, tracking, and reporting', label: 'Overall strategy' },
  { value: 'I am not sure yet', label: 'Not sure yet' },
] as const

const reviewTopics = [
  {
    index: '01',
    title: 'Search & AI visibility',
    copy: 'Where your dealership could reach more buyers.',
  },
  {
    index: '02',
    title: 'Research to inventory',
    copy: 'Where shoppers can move closer to a vehicle.',
  },
  {
    index: '03',
    title: 'Measurement gaps',
    copy: 'Which meaningful actions you may be missing.',
  },
] as const

export function AgencyReview() {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [notesOpen, setNotesOpen] = useState(false)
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
      const firstKey = ['website', 'name', 'email', 'dealership', 'concern'].find((key) => nextErrors[key])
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
      <div className="agency-review-inner">
        <div className="agency-review-copy">
          <p className="agency-kicker">Dealership Opportunity Review</p>
          <h2 id="review-heading">
            Let&apos;s find your <em>next opportunity.</em>
          </h2>
          <p className="agency-review-lede">
            We&apos;ll review how shoppers discover your dealership, how they reach your inventory and
            where your website could be doing more.
          </p>
          <ol className="agency-review-topics">
            {reviewTopics.map((topic) => (
              <li key={topic.index}>
                <span>{topic.index}</span>
                <div>
                  <strong>{topic.title}</strong>
                  <p>{topic.copy}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="agency-review-founder">
            <strong>Chris Gabriel</strong>
            <span>Founder, Authomotive</span>
          </p>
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
              <h3 className="agency-form-heading">Tell us about your dealership.</h3>
              <div
                className="absolute -left-[9999px] h-px w-px overflow-hidden"
                aria-hidden="true"
                inert
              >
                <input name="company_website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              </div>

              <label htmlFor="review-website">
                Dealership website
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
                  Dealership or group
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
                <label htmlFor="review-role">
                  Role (optional)
                  <input id="review-role" name="role" autoComplete="organization-title" />
                </label>
              </div>

              <fieldset
                className="agency-concern"
                aria-invalid={Boolean(errors.concern)}
                aria-describedby={errors.concern ? 'review-concern-error' : undefined}
              >
                <legend>What would you like to improve?</legend>
                <div className="agency-concern-grid">
                  {concernChoices.map((choice, index) => (
                    <label key={choice.value} className="agency-concern-tile">
                      <input
                        id={index === 0 ? 'review-concern' : undefined}
                        type="radio"
                        name="concern"
                        value={choice.value}
                        required={index === 0}
                        onChange={() => {
                          setErrors((current) => {
                            if (!current.concern) return current
                            const next = { ...current }
                            delete next.concern
                            return next
                          })
                        }}
                      />
                      <span>{choice.label}</span>
                    </label>
                  ))}
                </div>
                {errors.concern ? (
                  <span id="review-concern-error" className="agency-field-error">
                    {errors.concern}
                  </span>
                ) : null}
              </fieldset>

              <div className="agency-notes">
                <button
                  type="button"
                  className="agency-notes-toggle"
                  aria-expanded={notesOpen}
                  aria-controls="review-notes-panel"
                  onClick={() => setNotesOpen((open) => !open)}
                >
                  Add more context (optional)
                </button>
                <div id="review-notes-panel" hidden={!notesOpen}>
                  <label htmlFor="review-notes">
                    Additional details
                    <textarea id="review-notes" name="notes" rows={4} />
                  </label>
                </div>
              </div>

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

              <button type="submit" className="agency-btn agency-review-submit" disabled={status === 'submitting'} aria-busy={status === 'submitting'}>
                {status === 'submitting' ? 'Sending…' : finalCta.submitLabel}
                <span aria-hidden="true">→</span>
              </button>
              <p className="agency-form-consent">{finalCta.consent}</p>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
