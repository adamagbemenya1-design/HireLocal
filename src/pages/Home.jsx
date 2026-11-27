import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { JobCard, PersonCard } from '../components/Cards.jsx'

const FEATURES = [
  {
    title: 'One apply link',
    desc: 'Share it on WhatsApp or hand it to walk-ins. Every application lands in the same place.',
    icon: 'link'
  },
  {
    title: 'A pipeline that shows progress',
    desc: 'Move people from new to shortlisted, contacted, hired or rejected — without a spreadsheet.',
    icon: 'stack'
  },
  {
    title: 'Apply once, apply anywhere',
    desc: 'Job seekers keep one profile and apply to any open role on the board in a single tap.',
    icon: 'spark'
  }
]

const STAGES = ['New', 'Shortlisted', 'Contacted', 'Hired']

const EMPTY_FORM = { business_name: '', full_name: '', phone: '', headline: '', email: '', password: '' }

export default function Home() {
  const nav = useNavigate()
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('employer')
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [openJobs, setOpenJobs] = useState(null)
  const [hired, setHired] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [showAllJobs, setShowAllJobs] = useState(false)
  const [showAllHired, setShowAllHired] = useState(false)

  useEffect(() => {
    api('/auth/me')
      .then(res => nav(res.user.role === 'seeker' ? '/find-work' : '/dashboard'))
      .catch(() => {})
  }, [nav])

  useEffect(() => {
    api('/public/jobs').then(res => setOpenJobs(res.jobs)).catch(() => setOpenJobs([]))
    api('/public/hired').then(res => setHired(res.hired)).catch(() => setHired([]))
  }, [])

  /* the account form lives in a dialog now: lock the page and close on Escape */
  useEffect(() => {
    if (!authOpen) return
    const onKey = e => {
      if (e.key === 'Escape') setAuthOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [authOpen])

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res =
        mode === 'signup'
          ? await api('/auth/signup', { method: 'POST', body: JSON.stringify({ ...form, role }) })
          : await api('/auth/login', {
              method: 'POST',
              body: JSON.stringify({ email: form.email, password: form.password })
            })
      nav(res.user.role === 'seeker' ? '/find-work' : '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const switchMode = next => {
    setMode(next)
    setError('')
  }

  /* menu items open the account dialog in the right state */
  function openAccount(nextMode, nextRole) {
    setMode(nextMode)
    if (nextRole) setRole(nextRole)
    setError('')
    setMenuOpen(false)
    setAuthOpen(true)
  }

  return (
    <div id="top" className="min-h-screen">
      <header className="glass-bar sticky top-0 z-40">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <a href="#top" className="flex items-baseline gap-1.5">
            <span className="font-display text-[19px] font-semibold leading-none tracking-tight text-ink">
              HireLocal
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          </a>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openAccount('login')}
              className="neu-sm inline-flex h-10 shrink-0 items-center rounded-xl px-3 text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand sm:px-4"
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(v => !v)}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="neu-sm inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-ink-soft transition-colors duration-200 hover:text-brand"
            >
              {menuOpen ? (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mx-auto max-w-6xl px-6 pb-5">
            <nav id="site-menu" className="neu rounded-2xl p-2">
              <a
                href="#available-work"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                Available work
                {openJobs && openJobs.length > 0 && (
                  <span className="text-[11px] font-bold text-ink-faint">{openJobs.length}</span>
                )}
              </a>
              <a
                href="#recently-hired"
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                Recently hired
                {hired && hired.length > 0 && (
                  <span className="text-[11px] font-bold text-ink-faint">{hired.length}</span>
                )}
              </a>

              <div className="my-2 h-px bg-line opacity-40" />

              <button
                type="button"
                onClick={() => openAccount('signup', 'employer')}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                I’m hiring
                <span className="text-[11px] font-medium text-ink-faint">Post a role</span>
              </button>
              <button
                type="button"
                onClick={() => openAccount('signup', 'seeker')}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                I’m looking for work
                <span className="text-[11px] font-medium text-ink-faint">One-tap apply</span>
              </button>
              <button
                type="button"
                onClick={() => openAccount('login')}
                className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                Log in
                <span className="text-[11px] font-medium text-ink-faint">Existing account</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto grid max-w-6xl items-start gap-12 px-6 pb-14 pt-4 lg:grid-cols-[1.05fr_440px] lg:gap-16 lg:pt-8">
        <section className="neu rise rounded-[1.75rem] p-6 sm:p-8">
          <h1 className="text-[2.55rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-ink sm:text-[3.35rem]">
            Find work.
            <br />
            Fill a role.
            <br />
            <span className="text-brand">Stay local.</span>
          </h1>

          <p className="mt-6 max-w-lg text-[16px] leading-relaxed text-ink-soft">
            HireLocal is the hiring board for neighbourhood businesses. Employers post a role and get one tidy
            pipeline. Job seekers keep one profile and apply to any open role in a tap.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-1.5 gap-y-2">
            {STAGES.map((stage, i) => (
              <div key={stage} className="flex items-center gap-1.5">
                <span className="neu-sm rounded-full px-3.5 py-1.5 text-xs font-semibold text-ink-soft">{stage}</span>
                {i < STAGES.length - 1 && (
                  <svg
                    viewBox="0 0 16 16"
                    className="h-3 w-3 text-line"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M6 3l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            ))}
          </div>

          <dl className="mt-10 space-y-6">
            {FEATURES.map(f => (
              <div key={f.title} className="flex gap-4">
                <span className="neu-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-brand">
                  <FeatureIcon name={f.icon} />
                </span>
                <div className="pt-0.5">
                  <dt className="text-[15px] font-semibold text-ink">{f.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-ink-soft">{f.desc}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        {/* two photos, each about half the height of the copy card beside them */}
        <div className="rise rise-1 grid gap-4">
          <figure className="glass-photo">
            <img
              src="/hired-hero.jpg"
              alt="A tailor handing over an apron and fabric to a new employee on her first day in the shop"
              width="880"
              height="1184"
              className="h-[238px] w-full object-cover object-center sm:h-[300px] lg:h-[344px]"
            />
            <figcaption className="glass-caption">
              <span className="text-[13px] font-bold text-ink">First day on the job</span>
              <span className="text-[11px] font-medium text-ink-muted">Hired through HireLocal</span>
            </figcaption>
          </figure>

          <figure className="glass-photo">
            <img
              src="/hired-shop.jpg"
              alt="A shop assistant arranging fabric in a small neighbourhood tailoring shop"
              width="1184"
              height="880"
              loading="lazy"
              decoding="async"
              className="h-[238px] w-full object-cover object-center sm:h-[300px] lg:h-[344px]"
            />
            <figcaption className="glass-caption">
              <span className="text-[13px] font-bold text-ink">Posted in minutes</span>
              <span className="text-[11px] font-medium text-ink-muted">Kente &amp; Co. Tailoring</span>
            </figcaption>
          </figure>
        </div>
      </main>

      {authOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[rgba(44,32,24,0.2)] p-4 py-8 backdrop-blur-md sm:py-14"
          onClick={() => setAuthOpen(false)}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="neu relative w-full max-w-md rounded-[2rem] p-6 sm:p-7"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center gap-2">
              <div className="neu-inset flex flex-1 rounded-2xl p-1.5">
                {[
                  ['login', 'Log in'],
                  ['signup', 'Sign up']
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => switchMode(value)}
                    className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-200 ${
                      mode === value ? 'neu-sm text-ink' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAuthOpen(false)}
                aria-label="Close"
                className="neu-sm inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors duration-200 hover:text-brand"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <h2 id="auth-title" className="pr-10 text-xl font-bold tracking-tight text-ink">
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {mode === 'signup'
                ? role === 'employer'
                  ? 'Post roles and keep every applicant in one pipeline.'
                  : 'Build one profile, then apply to any open role in a tap.'
                : 'Log in to pick up where you left off.'}
            </p>

            {mode === 'signup' && (
              <div className="neu-inset mt-5 flex rounded-2xl p-1.5">
                {[
                  ['employer', 'I’m hiring'],
                  ['seeker', 'Looking for work']
                ].map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setRole(value)
                      setError('')
                    }}
                    className={`flex-1 rounded-xl px-2 py-2 text-[13px] font-semibold transition-colors duration-200 ${
                      role === value ? 'neu-sm text-brand' : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={submit} className="mt-5 space-y-4">
              {mode === 'signup' && role === 'employer' && (
                <div>
                  <label className="mb-2 block text-sm font-medium text-ink-soft">Business name</label>
                  <input
                    className="field rounded-xl"
                    value={form.business_name}
                    onChange={e => setForm({ ...form, business_name: e.target.value })}
                    placeholder="e.g. Ama's Chop Bar"
                    autoComplete="organization"
                    required
                  />
                </div>
              )}

              {mode === 'signup' && role === 'seeker' && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">Full name</label>
                    <input
                      className="field rounded-xl"
                      value={form.full_name}
                      onChange={e => setForm({ ...form, full_name: e.target.value })}
                      placeholder="e.g. Kwame Antwi"
                      autoComplete="name"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">Phone number</label>
                    <input
                      className="field rounded-xl"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="e.g. 024 511 9082"
                      inputMode="tel"
                      autoComplete="tel"
                      required
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium text-ink-soft">
                      What work are you looking for? <span className="font-normal text-ink-faint">optional</span>
                    </label>
                    <input
                      className="field rounded-xl"
                      value={form.headline}
                      onChange={e => setForm({ ...form, headline: e.target.value })}
                      placeholder="e.g. Kitchen help, 2 years experience"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-ink-soft">Email</label>
                <input
                  type="email"
                  className="field rounded-xl"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-ink-soft">Password</label>
                <input
                  type="password"
                  className="field rounded-xl"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  required
                />
              </div>

              {error && <p className="neu-inset rounded-xl px-3 py-2 text-sm font-medium text-danger">{error}</p>}

              <button type="submit" disabled={loading} className="neu-primary neu-primary-lg w-full rounded-xl">
                {loading
                  ? 'Please wait…'
                  : mode === 'signup'
                    ? role === 'employer'
                      ? 'Create business account'
                      : 'Create job seeker account'
                    : 'Log in'}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-ink-muted">
              {mode === 'signup' ? (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('login')}
                    className="font-semibold text-brand hover:underline"
                  >
                    Log in
                  </button>
                </>
              ) : (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('signup')}
                    className="font-semibold text-brand hover:underline"
                  >
                    Create an account
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------- available work */}
      <section id="available-work" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Available work</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Open roles from local businesses. No account needed to look.
            </p>
          </div>
          {openJobs && openJobs.length > 0 && (
            <span className="neu-inset rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink-soft">
              {openJobs.length} open role{openJobs.length === 1 ? '' : 's'}
            </span>
          )}
        </div>

        {openJobs === null ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="neu-sm h-48 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : openJobs.length === 0 ? (
          <div className="neu-inset rounded-2xl p-8 text-center">
            <div className="text-sm font-semibold text-ink">No open roles right now</div>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-ink-muted">
              New jobs appear here the moment a business posts one.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAllJobs ? openJobs : openJobs.slice(0, 3)).map(job => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {openJobs && openJobs.length > 3 && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllJobs(v => !v)}
              aria-expanded={showAllJobs}
              className="neu-btn rounded-full px-5"
            >
              {showAllJobs ? 'Show fewer roles' : `Show all ${openJobs.length} roles`}
            </button>
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------ street banner */}
      <div className="mx-auto max-w-6xl px-6 pb-6">
        <figure className="glass-photo rise">
          {/* real photo: shop buildings lining a busy street in Accra Central */}
          <img
            src="/neighbourhood-wide.jpg"
            alt="Shop buildings with painted signs lining a busy market street in Accra Central, crowded with traders and traffic"
            width="1600"
            height="430"
            loading="lazy"
            decoding="async"
            className="h-[190px] w-full object-cover object-center sm:h-[250px] lg:h-[300px]"
          />
          <figcaption className="glass-caption">
            <span className="text-[13px] font-bold text-ink">Shops on the street</span>
            <span className="text-[11px] font-medium text-ink-muted">Accra Central</span>
          </figcaption>
        </figure>
        <p className="mt-2 px-1 text-[11px] font-medium text-ink-muted">
          Photo:{' '}
          <a
            href="https://commons.wikimedia.org/wiki/File:Accra_Central,_Accra,_Ghana.jpg"
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-2 transition-colors duration-200 hover:text-brand hover:underline"
          >
            Muntaka Chasant
          </a>{' '}
          · CC BY-SA 4.0 · Wikimedia Commons
        </p>
      </div>

      {/* ------------------------------------------------------- recently hired */}
      <section id="recently-hired" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-20">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-extrabold tracking-[-0.02em] text-ink">Recently hired</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Real people who found work through HireLocal — and the businesses that hired them.
            </p>
          </div>
          {hired && hired.length > 0 && (
            <span className="neu-inset rounded-full px-3 py-1.5 text-[11px] font-semibold text-ink-soft">
              {hired.length} hired
            </span>
          )}
        </div>

        {hired === null ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => (
              <div key={i} className="neu-sm h-44 animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : hired.length === 0 ? (
          <div className="neu-inset rounded-2xl p-8 text-center">
            <div className="text-sm font-semibold text-ink">No hires yet</div>
            <p className="mx-auto mt-1 max-w-sm text-[13px] leading-relaxed text-ink-muted">
              When a business marks an applicant as hired, they show up here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAllHired ? hired : hired.slice(0, 3)).map(person => (
              <PersonCard key={person.id} person={person} />
            ))}
          </div>
        )}

        {hired && hired.length > 3 && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAllHired(v => !v)}
              aria-expanded={showAllHired}
              className="neu-btn rounded-full px-5"
            >
              {showAllHired ? 'Show fewer hires' : `Show all ${hired.length} hires`}
            </button>
          </div>
        )}
      </section>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-6 py-6 text-xs font-medium text-ink-muted sm:flex-row">
          <span>HireLocal — local work, real people.</span>
          <span>Post · Apply · Shortlist · Hire</span>
        </div>
      </footer>
    </div>
  )
}

function FeatureIcon({ name }) {
  if (name === 'link') {
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9">
        <path d="M10 13a5 5 0 007.07 0l2.83-2.83a5 5 0 10-7.07-7.07L11.5 4.4" strokeLinecap="round" />
        <path d="M14 11a5 5 0 00-7.07 0L4.1 13.83a5 5 0 107.07 7.07l1.32-1.32" strokeLinecap="round" />
      </svg>
    )
  }
  if (name === 'stack') {
    return (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9">
        <rect x="3" y="4" width="5" height="16" rx="1.6" />
        <rect x="10" y="4" width="5" height="11" rx="1.6" />
        <rect x="17" y="4" width="4" height="7" rx="1.6" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9">
      <path d="M13 3.2L5.5 13.4h5.1L10.8 21l7.7-10.3h-5.2l-.3-7.5z" strokeLinejoin="round" />
    </svg>
  )
}
