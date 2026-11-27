import { Link } from 'react-router-dom'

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

export function JobCard({ job, action }) {
  const meta = [job.location, job.job_type, job.pay].filter(Boolean)

  return (
    <article className="glass-plate flex h-full flex-col rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3">
        <span className="neu-inset inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-bold text-ink-soft">
          {initials(job.business_name)}
        </span>
        <span className="neu-inset inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-brand">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Open
        </span>
      </div>

      <h3 className="mt-3.5 text-[15px] font-semibold leading-snug text-ink">{job.title}</h3>
      <p className="mt-0.5 truncate text-[12px] text-ink-muted">{job.business_name}</p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {meta.map(item => (
          <span
            key={item}
            className="neu-chip rounded-lg bg-tone-neutral px-2 py-1 text-[11px] font-medium text-ink-soft"
          >
            {item}
          </span>
        ))}
      </div>

      <div className="mt-auto pt-4">
        {action || (
          <Link to={`/jobs/${job.id}`} className="neu-btn neu-btn-sm w-full rounded-xl">
            View &amp; apply
          </Link>
        )}
      </div>
    </article>
  )
}

export function PersonCard({ person }) {
  const hiredOn = person.created_at
    ? new Date(person.created_at).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
    : ''

  return (
    <article className="glass-plate flex h-full flex-col items-center rounded-2xl px-5 py-6 text-center">
      <img
        src={person.photo_url}
        alt={person.name}
        loading="lazy"
        className="neu-photo h-[72px] w-[72px] rounded-full object-cover"
      />
      <h3 className="mt-3.5 text-[14px] font-semibold text-ink">{person.name}</h3>
      <p className="mt-0.5 text-[12px] font-medium text-ink-soft">{person.title}</p>
      <p className="mt-0.5 text-[11px] text-ink-muted">{person.business_name}</p>

      <span className="neu-inset mt-4 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold text-brand">
        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
        Hired{hiredOn ? ` · ${hiredOn}` : ''}
      </span>
    </article>
  )
}
