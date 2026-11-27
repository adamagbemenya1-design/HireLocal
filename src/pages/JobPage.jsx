import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../lib/api'

export default function JobPage() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({ name: '', phone: '', experience: '', message: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api(`/jobs/${id}`)
      .then(res => {
        if (!cancelled) setJob(res.job)
      })
      .catch(err => {
        if (!cancelled) setLoadError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  /* a signed-in job seeker should not have to retype their own details */
  useEffect(() => {
    let cancelled = false
    api('/auth/me')
      .then(res => {
        if (cancelled || res.user?.role !== 'seeker') return
        setForm(f => ({
          ...f,
          name: f.name || res.user.full_name || '',
          phone: f.phone || res.user.phone || '',
          experience: f.experience || res.user.headline || ''
        }))
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await api(`/jobs/${id}/applications`, {
        method: 'POST',
        body: JSON.stringify(form)
      })
      setSubmitted(res.application)
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header business={null} />
        <main className="mx-auto max-w-5xl px-6 py-10">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            <div className="neu-sm h-72 animate-pulse rounded-3xl" />
            <div className="neu-sm h-96 animate-pulse rounded-3xl" />
          </div>
        </main>
      </div>
    )
  }

  if (loadError || !job) {
    return (
      <div className="min-h-screen">
        <Header business={null} />
        <main className="mx-auto max-w-md px-6 py-20">
          <div className="neu rounded-[2rem] p-9 text-center">
            <div className="neu-inset mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-ink-muted">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-6 w-6">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 8v4m0 4h.01" strokeLinecap="round" />
              </svg>
            </div>
            <h1 className="text-lg font-bold tracking-tight text-ink">This job isn’t available</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {loadError || 'The role may have been removed, or the link is incomplete.'}
            </p>
            <Link to="/" className="neu-btn mt-6 rounded-xl">
              Go to HireLocal
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const closed = job.status !== 'open'

  return (
    <div className="min-h-screen">
      <Header business={job.business_name} />

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="space-y-4">
            <section className="neu rise rounded-[2rem] p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="neu-inset inline-flex h-12 w-12 items-center justify-center rounded-2xl text-xs font-bold text-ink-soft">
                    {initials(job.business_name)}
                  </span>
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                      Hiring at
                    </div>
                    <div className="text-sm font-semibold text-ink">{job.business_name}</div>
                  </div>
                </div>
                <span
                  className={`neu-inset inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                    closed ? 'text-ink-muted' : 'text-brand'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${closed ? 'bg-line' : 'bg-accent'}`}
                  />
                  {closed ? 'Closed' : 'Open for applications'}
                </span>
              </div>

              <h1 className="mt-6 text-[2rem] font-extrabold leading-tight tracking-[-0.03em] text-ink sm:text-[2.4rem]">
                {job.title}
              </h1>

              <div className="mt-5 flex flex-wrap gap-2">
                {job.location && <Meta icon="pin">{job.location}</Meta>}
                {job.job_type && <Meta icon="clock">{job.job_type}</Meta>}
                {job.pay && <Meta icon="cash">{job.pay}</Meta>}
              </div>
            </section>

            {job.description && (
              <section className="neu-inset rounded-[1.5rem] p-6">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                  About the role
                </h2>
                <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">
                  {job.description}
                </p>
              </section>
            )}

            <p className="px-1 text-xs leading-relaxed text-ink-faint">
              Your application goes directly to {job.business_name}. HireLocal does not charge candidates and does not
              share your details with anyone else.
            </p>
          </div>

          <aside className="rise rise-1 lg:sticky lg:top-24">
            {closed && (
              <div className="neu-inset rounded-[1.5rem] p-6">
                <div className="neu-sm flex h-12 w-12 items-center justify-center rounded-2xl text-warn">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                    <path d="M12 8v5m0 4h.01" strokeLinecap="round" />
                    <path d="M10.3 4.3h3.4l6.2 10.8a2 2 0 01-1.7 3H5.8a2 2 0 01-1.7-3l6.2-10.8z" />
                  </svg>
                </div>
                <h2 className="mt-4 text-[17px] font-bold tracking-tight text-ink">Applications are closed</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {job.business_name} is no longer taking new applications for this role. If you already applied,
                  they’ll contact you directly.
                </p>
              </div>
            )}

            {!closed && submitted && (
              <div className="neu rounded-[1.5rem] p-6">
                <div className="neu-sm flex h-12 w-12 items-center justify-center rounded-2xl text-brand">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                    <path
                      fillRule="evenodd"
                      d="M16.704 5.29a1 1 0 010 1.415l-7.2 7.2a1 1 0 01-1.415 0l-3-3a1 1 0 111.415-1.415l2.293 2.293 6.493-6.492a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <h2 className="mt-4 text-[17px] font-bold tracking-tight text-ink">Application sent</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Thanks, <strong className="font-semibold text-ink">{submitted.name}</strong>. Your details are
                  with <strong className="font-semibold text-ink">{job.business_name}</strong>. If they’d like to
                  talk, they’ll reach you on{' '}
                  <strong className="font-semibold text-ink">{submitted.phone}</strong>.
                </p>
                <Link to="/" className="neu-btn neu-btn-sm mt-5 rounded-xl">
                  Browse other roles
                </Link>
              </div>
            )}

            {!closed && !submitted && (
              <div className="neu rounded-[1.5rem] p-6">
                <h2 className="text-[17px] font-bold tracking-tight text-ink">Apply for this job</h2>
                <p className="mt-1 text-sm text-ink-muted">No account needed — just your name and phone number.</p>

                <form onSubmit={submit} className="mt-5 space-y-3.5">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">Full name</label>
                    <input
                      className="field rounded-xl"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Kofi Mensah"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">Phone number</label>
                    <input
                      className="field rounded-xl"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="e.g. 024 111 2233"
                      inputMode="tel"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">
                      Experience <span className="font-normal text-ink-faint">optional</span>
                    </label>
                    <input
                      className="field rounded-xl"
                      value={form.experience}
                      onChange={e => setForm({ ...form, experience: e.target.value })}
                      placeholder="e.g. 2 years in a busy kitchen"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">
                      Anything else? <span className="font-normal text-ink-faint">optional</span>
                    </label>
                    <textarea
                      className="field rounded-xl"
                      rows="3"
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="e.g. I can start immediately and work weekends."
                    />
                  </div>

                  {error && (
                    <p className="neu-inset rounded-xl px-3 py-2 text-sm font-medium text-danger">{error}</p>
                  )}

                  <button type="submit" disabled={submitting} className="neu-primary w-full rounded-xl">
                    {submitting ? 'Sending…' : 'Send application'}
                  </button>
                  <p className="text-center text-[11px] text-ink-faint">Takes less than a minute.</p>
                </form>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}

function Header({ business }) {
  return (
    <header className="glass-bar sticky top-0 z-20">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-baseline gap-1.5">
          <span className="font-display text-[17px] font-semibold leading-none tracking-tight text-ink">
            HireLocal
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
        </Link>
        {business && <span className="hidden text-sm font-medium text-ink-muted sm:block">{business}</span>}
      </div>
    </header>
  )
}

function Meta({ children, icon }) {
  return (
    <span className="neu-sm inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-ink-soft">
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.7">
        {icon === 'pin' && (
          <>
            <path d="M10 17s5-4.2 5-8a5 5 0 10-10 0c0 3.8 5 8 5 8z" strokeLinejoin="round" />
            <circle cx="10" cy="9" r="1.8" />
          </>
        )}
        {icon === 'clock' && (
          <>
            <circle cx="10" cy="10" r="7" />
            <path d="M10 6.5V10l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {icon === 'cash' && (
          <>
            <rect x="2.5" y="5.5" width="15" height="9" rx="2" />
            <circle cx="10" cy="10" r="1.7" />
          </>
        )}
      </svg>
      {children}
    </span>
  )
}

function initials(text = '') {
  return (
    text
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('') || 'H'
  )
}
