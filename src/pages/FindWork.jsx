import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { JobCard } from '../components/Cards.jsx'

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

export default function FindWork() {
  const nav = useNavigate()
  const [user, setUser] = useState(null)
  const [jobs, setJobs] = useState([])
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState(null)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const me = await api('/auth/me')
        if (me.user.role !== 'seeker') {
          nav('/dashboard')
          return
        }
        if (cancelled) return
        setUser(me.user)
        const [j, a] = await Promise.all([api('/public/jobs'), api('/my/applications')])
        if (cancelled) return
        setJobs(j.jobs)
        setApps(a.applications)
      } catch {
        nav('/')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [nav])

  async function logout() {
    await api('/auth/logout', { method: 'POST' })
    nav('/')
  }

  async function apply(job) {
    setBusyId(job.id)
    setNote('')
    setError('')
    try {
      await api(`/jobs/${job.id}/apply`, { method: 'POST' })
      const a = await api('/my/applications')
      setApps(a.applications)
      setNote(`Application sent to ${job.business_name}. They will call you on the number in your profile.`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="neu-sm h-8 w-52 animate-pulse rounded-xl" />
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="neu-sm h-52 animate-pulse rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  const appliedIds = new Set(apps.map(a => a.job_id))

  return (
    <div className="min-h-screen">
      <header className="glass-bar sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link to="/" className="flex items-baseline gap-1.5">
            <span className="font-display text-[17px] font-semibold leading-none tracking-tight text-ink">
              HireLocal
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          </Link>
          <div className="flex items-center gap-2">
            <span className="neu-inset hidden rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink-soft sm:inline-flex">
              Job seeker
            </span>
            <button onClick={logout} className="neu-btn neu-btn-sm rounded-xl">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
        <div className="rise flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-extrabold tracking-[-0.03em] text-ink">Work near you</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Apply to any open role in a tap — your name and number travel with you.
            </p>
          </div>
        </div>

        {user && (
          <div className="neu mt-6 flex flex-wrap items-center gap-4 rounded-2xl p-5">
            {/* on narrow screens the counters drop to their own row so the name isn’t squeezed */}
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <span className="neu-inset inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold text-brand">
                {(user.full_name || user.email || '?')
                  .split(/\s+/)
                  .slice(0, 2)
                  .map(w => w[0].toUpperCase())
                  .join('')}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[15px] font-semibold text-ink">{user.full_name || 'Your profile'}</div>
                <div className="truncate text-[12px] text-ink-muted">
                  {[user.headline, user.phone].filter(Boolean).join(' · ') || user.email}
                </div>
              </div>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <span className="neu-inset flex-1 rounded-xl px-3 py-2 text-center sm:flex-none">
                <span className="block text-base font-bold leading-none text-ink">{apps.length}</span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                  Applied
                </span>
              </span>
              <span className="neu-inset flex-1 rounded-xl px-3 py-2 text-center sm:flex-none">
                <span className="block text-base font-bold leading-none text-brand">
                  {apps.filter(a => a.status === 'hired').length}
                </span>
                <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint">
                  Hired
                </span>
              </span>
            </div>
          </div>
        )}

        {note && <p className="neu-inset mt-4 rounded-xl px-4 py-3 text-sm font-medium text-brand">{note}</p>}
        {error && <p className="neu-inset mt-4 rounded-xl px-4 py-3 text-sm font-medium text-danger">{error}</p>}

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between px-1">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">Open roles</h2>
            <span className="text-[11px] font-semibold text-ink-faint">{jobs.length}</span>
          </div>

          {jobs.length === 0 ? (
            <div className="neu-inset rounded-2xl p-8 text-center">
              <div className="text-sm font-semibold text-ink">Nothing open right now</div>
              <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-ink-muted">
                Check back soon — new roles from local businesses appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {jobs.map(job => (
                <JobCard
                  key={job.id}
                  job={job}
                  action={
                    appliedIds.has(job.id) ? (
                      <div className="flex items-center gap-2">
                        <span className="neu-inset flex-1 rounded-xl px-3 py-2 text-center text-[11px] font-semibold text-brand">
                          Applied
                        </span>
                        <Link to={`/jobs/${job.id}`} className="neu-btn neu-btn-sm rounded-xl">
                          View
                        </Link>
                      </div>
                    ) : (
                      <button
                        onClick={() => apply(job)}
                        disabled={busyId === job.id}
                        className="neu-primary w-full rounded-xl"
                      >
                        {busyId === job.id ? 'Sending…' : 'Apply in one tap'}
                      </button>
                    )
                  }
                />
              ))}
            </div>
          )}
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between px-1">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
              Your applications
            </h2>
            <span className="text-[11px] font-semibold text-ink-faint">{apps.length}</span>
          </div>

          {apps.length === 0 ? (
            <div className="neu-inset rounded-2xl p-8 text-center">
              <div className="text-sm font-semibold text-ink">No applications yet</div>
              <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-ink-muted">
                Tap “Apply in one tap” on a role above and it lands straight with the business.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {apps.map(a => (
                <div key={a.id} className="neu-sm flex flex-wrap items-center gap-3 rounded-2xl p-4">
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[14px] font-semibold text-ink">{a.title}</div>
                    <div className="truncate text-[11px] text-ink-muted">
                      {[a.business_name, a.location, a.pay].filter(Boolean).join(' · ')}
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      STATUS_TEXT[a.status] || 'text-ink-muted'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${DOT[a.status] || 'bg-line'}`} />
                    {STATUS_LABELS[a.status] || a.status}
                  </span>
                  <Link to={`/jobs/${a.job_id}`} className="neu-btn neu-btn-xs rounded-lg">
                    View role
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
