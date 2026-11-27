import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../lib/api'

const STATUS_LABELS = {
  new: 'New',
  shortlisted: 'Shortlisted',
  contacted: 'Contacted',
  hired: 'Hired',
  rejected: 'Rejected'
}

const STATUS_TEXT = {
  new: 'text-info',
  shortlisted: 'text-warn',
  contacted: 'text-violet',
  hired: 'text-brand',
  rejected: 'text-ink-muted'
}

const DOT = {
  new: 'bg-info',
  shortlisted: 'bg-warn',
  contacted: 'bg-violet',
  hired: 'bg-accent',
  rejected: 'bg-line'
}

const PIPELINE = ['new', 'shortlisted', 'contacted', 'hired', 'rejected']

const INITIAL_TONES = [
  'bg-tone-info text-info',
  'bg-tone-violet text-violet',
  'bg-tone-brand text-brand',
  'bg-tone-warn text-warn',
  'bg-tone-neutral text-ink-soft'
]

function initials(text = '') {
  return (
    text
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(w => w[0].toUpperCase())
      .join('') || '?'
  )
}

function toneFor(text = '') {
  let hash = 0
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) % 9973
  return INITIAL_TONES[hash % INITIAL_TONES.length]
}

export default function Dashboard() {
  const nav = useNavigate()
  const [user, setUser] = useState(null)
  const [jobs, setJobs] = useState([])
  const [summary, setSummary] = useState(null)
  const [selected, setSelected] = useState(null)
  const [apps, setApps] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', location: '', job_type: 'Full-time', pay: '', description: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [copied, setCopied] = useState(false)

  async function load(selectId) {
    try {
      const me = await api('/auth/me')
      if (me.user.role === 'seeker') {
        nav('/find-work')
        return
      }
      setUser(me.user)
      const [j, s] = await Promise.all([api('/jobs'), api('/dashboard/summary')])
      setJobs(j.jobs)
      setSummary(s.summary)
      const toSelect = selectId || selected?.id || j.jobs[0]?.id
      if (toSelect) await loadApps(toSelect, j.jobs)
      else {
        setSelected(null)
        setApps([])
      }
    } catch {
      nav('/')
    } finally {
      setLoading(false)
    }
  }

  async function loadApps(jobId, jobsList = jobs) {
    const job = (jobsList || []).find(x => x.id === jobId)
    setSelected(job || null)
    if (!job) return setApps([])
    const a = await api(`/jobs/${jobId}/applications`)
    setApps(a.applications)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    nav('/')
  }

  async function createJob(e) {
    e.preventDefault()
    setError('')
    try {
      const res = await api('/jobs', { method: 'POST', body: JSON.stringify(form) })
      setShowForm(false)
      setForm({ title: '', location: '', job_type: 'Full-time', pay: '', description: '' })
      await load(res.job.id)
    } catch (err) {
      setError(err.message)
    }
  }

  async function setJobStatus(id, status) {
    await api(`/jobs/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    await load(id)
  }

  async function setAppStatus(id, status) {
    await api(`/applications/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) })
    if (selected) await loadApps(selected.id)
  }

  async function copyLink() {
    if (!selected) return
    const url = `${window.location.origin}/jobs/${selected.id}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.prompt('Copy this application link:', url)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="neu-sm h-8 w-44 animate-pulse rounded-xl" />
          <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[0, 1, 2, 3].map(i => (
              <div key={i} className="neu-sm h-24 animate-pulse rounded-2xl" />
            ))}
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
            <div className="neu-sm h-64 animate-pulse rounded-2xl" />
            <div className="neu-sm h-96 animate-pulse rounded-2xl" />
          </div>
        </div>
      </div>
    )
  }

  const statCards = summary
    ? [
        { label: 'Jobs posted', value: summary.jobs, hint: 'All roles' },
        { label: 'Open jobs', value: summary.openJobs, hint: 'Accepting applicants' },
        { label: 'Applicants', value: summary.applications, hint: 'Across every job' },
        { label: 'Needs review', value: summary.newApplications, hint: 'Still marked new', accent: true }
      ]
    : []

  return (
    <div className="min-h-screen">
      <div className="lg:grid lg:grid-cols-[262px_minmax(0,1fr)]">
        {/* ---------------------------------------------------------- sidebar */}
        <aside className="sticky top-0 hidden h-screen flex-col gap-6 px-5 py-6 lg:flex">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-[18px] font-semibold leading-none tracking-tight text-ink">
              HireLocal
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
            <div className="ml-auto text-[11px] font-medium text-ink-muted">Employer</div>
          </div>

          <div className="neu-inset rounded-2xl p-4">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${toneFor(
                  user?.business_name || ''
                )}`}
              >
                {initials(user?.business_name)}
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-ink">{user?.business_name}</div>
                <div className="truncate text-[11px] text-ink-muted">{user?.email}</div>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-3 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Pipeline
            </div>
            <ul className="space-y-2">
              {PIPELINE.map(s => (
                <li key={s} className="flex items-center gap-2.5 text-[13px] font-medium text-ink-soft">
                  <span className={`h-1.5 w-1.5 rounded-full ${DOT[s]}`} />
                  {STATUS_LABELS[s]}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto space-y-2">
            <Link
              to={selected ? `/jobs/${selected.id}` : '/'}
              className="neu-btn neu-btn-between w-full rounded-xl"
            >
              Preview public page
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-3.5 w-3.5">
                <path d="M6 12l4-4-4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <button onClick={logout} className="neu-btn w-full rounded-xl">
              Log out
            </button>
          </div>
        </aside>

        <div className="neu-rail min-w-0">
          {/* --------------------------------------------------- mobile topbar */}
          <header className="glass-bar sticky top-0 z-20 flex items-center justify-between px-5 py-3 lg:hidden">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="font-display text-[16px] font-semibold leading-none tracking-tight text-ink">
                HireLocal
              </span>
              <span className="truncate text-[11px] text-ink-muted">{user?.business_name}</span>
            </div>
            <button onClick={logout} className="neu-btn neu-btn-sm shrink-0 rounded-xl">
              Log out
            </button>
          </header>

          <main className="mx-auto max-w-6xl px-5 py-7 sm:px-8 sm:py-9">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-ink">Jobs</h1>
                <p className="mt-1 text-sm text-ink-muted">
                  Post a role, share the link, and keep every applicant moving.
                </p>
              </div>
              <button onClick={() => setShowForm(v => !v)} className="neu-primary rounded-xl">
                <span className="text-base leading-none">+</span>
                Post a job
              </button>
            </div>

            {summary && (
              <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
                {statCards.map(card => (
                  <div key={card.label} className="neu rounded-2xl p-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold tracking-tight text-ink">{card.value}</span>
                      {card.accent && card.value > 0 && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
                    </div>
                    <div className="mt-1 text-[13px] font-semibold text-ink-soft">{card.label}</div>
                    <div className="mt-0.5 text-[11px] text-ink-faint">{card.hint}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start">
              {/* ------------------------------------------------ job list */}
              <section>
                <div className="mb-3 flex items-center justify-between px-1">
                  <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">Your jobs</h2>
                  <span className="text-[11px] font-semibold text-ink-faint">{jobs.length}</span>
                </div>

                {showForm && (
                  <form onSubmit={createJob} className="neu mb-3 space-y-2.5 rounded-2xl p-4">
                    <div className="mb-1 text-sm font-semibold text-ink">New job</div>
                    <input
                      className="field rounded-xl"
                      placeholder="Job title"
                      value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      required
                    />
                    <input
                      className="field rounded-xl"
                      placeholder="Location (e.g. Osu, Accra)"
                      value={form.location}
                      onChange={e => setForm({ ...form, location: e.target.value })}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        className="field rounded-xl"
                        value={form.job_type}
                        onChange={e => setForm({ ...form, job_type: e.target.value })}
                      >
                        <option>Full-time</option>
                        <option>Part-time</option>
                        <option>Contract</option>
                        <option>Casual</option>
                      </select>
                      <input
                        className="field rounded-xl"
                        placeholder="Pay"
                        value={form.pay}
                        onChange={e => setForm({ ...form, pay: e.target.value })}
                      />
                    </div>
                    <textarea
                      className="field rounded-xl"
                      rows="3"
                      placeholder="What does the job involve?"
                      value={form.description}
                      onChange={e => setForm({ ...form, description: e.target.value })}
                    />
                    {error && (
                      <p className="neu-inset rounded-xl px-2.5 py-1.5 text-xs font-medium text-danger">{error}</p>
                    )}
                    <div className="flex gap-2 pt-0.5">
                      <button type="submit" className="neu-primary rounded-xl">
                        Create job
                      </button>
                      <button type="button" onClick={() => setShowForm(false)} className="neu-btn rounded-xl">
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-2.5">
                  {jobs.length === 0 && (
                    <div className="neu-inset rounded-2xl p-5">
                      <div className="text-sm font-semibold text-ink">No jobs yet</div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                        Post your first role to start collecting applicants in one place.
                      </p>
                    </div>
                  )}

                  {jobs.map(j => {
                    const active = selected?.id === j.id
                    return (
                      <button
                        key={j.id}
                        onClick={() => loadApps(j.id)}
                        className={`w-full rounded-2xl p-4 text-left transition-shadow duration-200 ${
                          active ? 'neu-inset' : 'neu-sm hover:text-ink'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="truncate text-[14px] font-semibold text-ink">{j.title}</div>
                            <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                              {j.location || 'Location not set'} · {j.job_type || '—'}
                            </div>
                          </div>
                          <span
                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              j.status === 'open' ? 'text-brand' : 'text-ink-muted'
                            }`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${
                                j.status === 'open' ? 'bg-accent' : 'bg-line'
                              }`}
                            />
                            {j.status}
                          </span>
                        </div>
                        <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-ink-muted">
                          <span className="neu-chip inline-flex h-5 min-w-[20px] items-center justify-center rounded-md bg-surface px-1 font-bold text-ink-soft">
                            {j.applicant_count}
                          </span>
                          applicant{j.applicant_count == 1 ? '' : 's'}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </section>

              {/* --------------------------------------------------- detail */}
              <section>
                {!selected ? (
                  <div className="neu-inset flex min-h-[340px] items-center justify-center rounded-[1.5rem] p-8 text-center">
                    <div className="max-w-xs">
                      <div className="neu-sm mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl text-ink-muted">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className="h-5 w-5">
                          <rect x="3" y="7" width="18" height="13" rx="2" />
                          <path d="M9 7V5.5A1.5 1.5 0 0110.5 4h3A1.5 1.5 0 0115 5.5V7" strokeLinecap="round" />
                        </svg>
                      </div>
                      <div className="text-[15px] font-semibold text-ink">Select a job</div>
                      <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                        Pick a role on the left to see its applicants and move them through the pipeline.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="neu rounded-[1.5rem] p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-[18px] font-bold tracking-tight text-ink">{selected.title}</h2>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                              selected.status === 'open' ? 'text-brand' : 'text-ink-muted'
                            }`}
                          >
                            <span
                              className={`h-1 w-1 rounded-full ${
                                selected.status === 'open' ? 'bg-accent' : 'bg-line'
                              }`}
                            />
                            {selected.status}
                          </span>
                        </div>
                        <p className="mt-1 text-[13px] text-ink-muted">
                          {[selected.location, selected.job_type, selected.pay].filter(Boolean).join(' · ') ||
                            'No extra details'}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        <button onClick={copyLink} className="neu-btn neu-btn-sm rounded-xl">
                          {copied ? 'Copied' : 'Copy link'}
                        </button>
                        {selected.status === 'open' ? (
                          <button onClick={() => setJobStatus(selected.id, 'closed')} className="neu-btn neu-btn-sm rounded-xl">
                            Close job
                          </button>
                        ) : (
                          <button
                            onClick={() => setJobStatus(selected.id, 'open')}
                            className="neu-primary rounded-xl"
                          >
                            Reopen job
                          </button>
                        )}
                      </div>
                    </div>

                    {selected.description && (
                      <p className="mt-4 text-[13px] leading-relaxed text-ink-soft">{selected.description}</p>
                    )}

                    <div className="neu-inset mt-4 flex flex-wrap items-center gap-2 rounded-xl px-3 py-2 text-[12px]">
                      <span className="font-medium text-ink-faint">Public link</span>
                      <Link
                        to={`/jobs/${selected.id}`}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-brand hover:underline"
                      >
                        /jobs/{selected.id}
                      </Link>
                    </div>

                    <div className="mt-5 border-t border-hairline pt-5">
                      <div className="mb-4 flex items-center justify-between px-1">
                        <h3 className="text-[13px] font-semibold text-ink">Applicants</h3>
                        <span className="neu-inset rounded-full px-2.5 py-0.5 text-[11px] font-bold text-ink-soft">
                          {apps.length}
                        </span>
                      </div>

                      {apps.length === 0 ? (
                        <div className="neu-inset rounded-2xl p-6 text-center">
                          <div className="text-[13px] font-semibold text-ink">No applications yet</div>
                          <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-ink-muted">
                            Copy the apply link and share it on WhatsApp, or hand it to walk-in candidates.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {apps.map(a => (
                            <div key={a.id} className="neu-sm rounded-2xl p-4">
                              <div className="flex items-start gap-3">
                                <span
                                  className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${toneFor(
                                    a.name
                                  )}`}
                                >
                                  {initials(a.name)}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="truncate text-[13px] font-semibold text-ink">{a.name}</div>
                                      <div className="text-[11px] text-ink-muted">{a.phone}</div>
                                    </div>
                                    <span
                                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                        STATUS_TEXT[a.status] || 'text-ink-muted'
                                      }`}
                                    >
                                      <span className={`h-1 w-1 rounded-full ${DOT[a.status] || 'bg-line'}`} />
                                      {STATUS_LABELS[a.status] || a.status}
                                    </span>
                                  </div>

                                  {(a.experience || a.message) && (
                                    <div className="mt-2 space-y-1">
                                      {a.experience && (
                                        <p className="text-[12px] leading-relaxed text-ink-soft">
                                          <span className="font-semibold text-ink-soft">Experience:</span>{' '}
                                          {a.experience}
                                        </p>
                                      )}
                                      {a.message && (
                                        <p className="text-[12px] leading-relaxed text-ink-soft">
                                          <span className="font-semibold text-ink-soft">Note:</span> {a.message}
                                        </p>
                                      )}
                                    </div>
                                  )}

                                  <div className="mt-2 text-[11px] text-ink-faint">
                                    Applied {new Date(a.created_at).toLocaleString()}
                                  </div>

                                  <div className="mt-3 flex flex-wrap gap-1.5">
                                    {PIPELINE.map(s => {
                                      const isActive = a.status === s
                                      return (
                                        <button
                                          key={s}
                                          onClick={() => setAppStatus(a.id, s)}
                                          disabled={isActive}
                                          className={`rounded-lg transition-shadow ${
                                            isActive
                                              ? `neu-inset-deep neu-btn-xs font-semibold ${STATUS_TEXT[s]}`
                                              : 'neu-btn neu-btn-xs'
                                          }`}
                                        >
                                          {STATUS_LABELS[s]}
                                        </button>
                                      )
                                    })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
