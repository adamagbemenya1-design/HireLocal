# HireLocal — frontend

HireLocal is a hiring board for Ghanaian neighbourhood businesses: post a role, share one
application link, and move every applicant from **new → shortlisted → contacted → hired/rejected**
in one place. This repository is the **React frontend only** — the UI, routing, forms and styling.

> **The backend is not in this repo.** The pages talk to a REST API under `/api` and expect the
> contract described in [Connecting a backend](#connecting-a-backend). Until that exists, the
> public pages render their empty states and the signed-in pages redirect home.

## Stack

- React 19 + React Router 7
- Vite 6
- Tailwind CSS v4 (design tokens and component classes live in `src/index.css`)

## Quick start

Requires Node 18+ and npm.

```bash
npm install
npm run dev          # http://127.0.0.1:5173
```

`npm run build` writes a static bundle to `dist/`.

### Pointing at an API

By default requests go to `/api` on the same origin: in dev, Vite proxies that to
`http://127.0.0.1:8787` (see `vite.config.js`). To talk to an API on a different origin, set:

```bash
VITE_API_URL=https://api.example.com npm run dev
```

The value is prefixed to every request in `src/lib/api.js` and must not include `/api` or a
trailing slash. Cross-origin APIs need CORS allowing the frontend origin with credentials, since
the session lives in an `httpOnly` cookie named `session`.

## Connecting a backend

`src/lib/api.js` wraps `fetch`, sends and accepts JSON, and throws `new Error(data.error)` for
non-2xx responses — so every error body should be `{ "error": "message" }`. The endpoints the UI
calls, and the top-level keys it reads:

| Method | Path | Returns | Used by |
| --- | --- | --- | --- |
| `GET` | `/api/public/jobs` | `{ jobs: [] }` | Home, Find work |
| `GET` | `/api/public/hired` | `{ hired: [] }` | Home |
| `GET` | `/api/jobs/:id` | `{ job }` | Job page |
| `POST` | `/api/jobs/:id/applications` | `{ application }` | Job page (apply form) |
| `GET` | `/api/jobs/:id/applications` | `{ applications: [] }` | Dashboard |
| `POST` | `/api/jobs/:id/apply` | `{ application }` | Find work (apply with saved profile) |
| `GET` | `/api/my/applications` | `{ applications: [] }` | Find work |
| `GET` | `/api/jobs` | `{ jobs: [] }` | Dashboard (the employer's own roles) |
| `POST` | `/api/jobs` | `{ job }` | Dashboard (post a role) |
| `PATCH` | `/api/jobs/:id` | `{ job }` — body `{ status }` | Dashboard (close / reopen) |
| `PATCH` | `/api/applications/:id` | `{ application }` — body `{ status }` | Dashboard (pipeline) |
| `GET` | `/api/dashboard/summary` | `{ summary: { jobs, openJobs, applications, newApplications } }` | Dashboard |
| `GET` | `/api/auth/me` | `{ user }` | Every signed-in page |
| `POST` | `/api/auth/signup` | `{ user }` | Auth dialog |
| `POST` | `/api/auth/login` | `{ user }` | Auth dialog |
| `POST` | `/api/auth/logout` | `{ ok: true }` | Header, dashboards |

A `user` is read as `{ id, role, full_name, phone, headline, ... }` where `role` is `"employer"` or
`"seeker"` — the app routes employers to `/dashboard` and seekers to `/find-work`.

## Deploying

`npm run build` produces a static site in `dist/` — no server code, no build secrets baked in
beyond `VITE_API_URL`. Upload that folder to any static host.

Two things must be true wherever it lands:

1. **Every path must serve `index.html`.** `/dashboard`, `/find-work` and `/jobs/42` are
   client-side routes: refresh one without a fallback rule and the host answers 404.
   `public/_redirects` (`/*  /index.html  200`) covers Netlify and Cloudflare Pages and is
   copied into `dist/` by the build. On Vercel, add `vercel.json` with
   `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`; on a host with no
   rewrites at all, the equivalent setting must be found before the app is usable.
2. **`VITE_API_URL` is baked in at build time** when the API lives on another origin:
   `VITE_API_URL=https://api.example.com npm run build`. Changing it needs a rebuild, not just
   re-uploading files.

Assets are referenced from the domain root (`/hired-hero.jpg`), so deploy at a root domain, not
in a subfolder like `username.github.io/hirelocal/` — or set Vite's `base` and rebuild.

**The one real trap is auth across origins.** The API's session is an `httpOnly` cookie named
`session` set with `SameSite=Lax`. A build on `app.example.com` calling an API on
`api.example.com` will not have that cookie sent, so every page behaves as signed out. Either
serve the build from the same origin as the API, or change the cookie to `SameSite=None; Secure`
on the backend and allow the frontend origin in CORS with credentials.

## Project structure

```
src/
  main.jsx           # entry, router
  App.jsx            # layout shell
  index.css          # design tokens, glass surfaces, component classes
  lib/api.js         # fetch wrapper
  components/        # JobCard, PersonCard
  pages/             # Home, FindWork, Dashboard, JobPage
public/              # photos and favicon served as-is
```

## Photos

- `public/neighbourhood-wide.jpg` — "Accra Central, Accra, Ghana" by **Muntaka Chasant**,
  [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Accra_Central,_Accra,_Ghana.jpg),
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Cropped to 1600×430; the
  banner keeps the attribution link in place, and the crop is shared under the same licence.
- `public/people/p1.jpg`–`p6.jpg` — Pexels-licensed portraits.
- `public/logo.png` and `public/favicon.png` — project artwork.

## Status

A prototype built for the Codetrain Innovation Challenge: one working journey, no AI, no
notifications, no file uploads. See the commit history for the scope decisions.
