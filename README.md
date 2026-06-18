# Social Media AI Manager 🪄📅

> Generate, schedule, and publish scroll-stopping social posts for **every** client — from one smart dashboard.

An AI-powered content studio for agencies and creators. Spin up client workspaces, let AI draft
captions and reference-image posts, line everything up on a content calendar, and watch the
engagement roll in on a clean analytics view. It ships with a polished marketing landing page, a
**client portal**, and a full **admin console** — all in one React app.

<p align="center">
  <img src="docs/media/landing-hero.png" alt="Social Media AI Manager landing page" width="820">
</p>

<p align="center">
  <img src="assets/demo.gif" alt="Guided tour: landing page, admin dashboard, analytics, and content calendar" width="820">
  <br>
  <em>A quick tour — landing &amp; login, the admin dashboard, analytics, and the weekly content calendar.</em>
</p>

---

## ✨ What's inside

- **AI content generation** — draft captions and image posts from a prompt, with optional reference
  images uploaded straight to your backend.
- **Multi-client workspaces** — create a "business", set up its brand, and manage all of a client's
  posts in one place.
- **Content calendar** — see what's scheduled and when, at a glance.
- **Analytics** — weekly engagement charts and top-line stats powered by [Recharts](https://recharts.org/).
- **Two front doors** — a marketing/landing + login page for clients, and a sidebar-driven admin
  console for the agency.
- **Accessible & responsive** — keyboard-friendly forms, labelled controls, and a layout that behaves
  from a 390px phone up to a widescreen monitor.

<p align="center">
  <img src="docs/media/admin-dashboard.png" alt="Admin dashboard" width="410">
  <img src="docs/media/client-dashboard.png" alt="Client dashboard" width="410">
</p>

<p align="center">
  <img src="docs/media/landing-mobile.png" alt="Mobile landing page" width="230">
  &nbsp;&nbsp;
  <img src="docs/media/admin-analytics.png" alt="Analytics view" width="560">
</p>

---

## 🧰 Tech stack

| Layer      | Tooling |
|------------|---------|
| Framework  | [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) |
| Build tool | [Vite 5](https://vitejs.dev/) (SWC) |
| UI         | [shadcn/ui](https://ui.shadcn.com/) (Radix primitives) + [Tailwind CSS](https://tailwindcss.com/) |
| Data       | [TanStack Query](https://tanstack.com/query) |
| Routing    | [React Router](https://reactrouter.com/) |
| Charts     | [Recharts](https://recharts.org/) |
| Icons      | [lucide-react](https://lucide.dev/) |

The app is a pure front-end that talks to your own backend API over `fetch` — no server code lives in
this repo. Point it at your API with a single environment variable and you're off.

---

## 🚀 Quick start (beginner-friendly)

You'll need **[Node.js](https://nodejs.org/) 18 or newer** (which includes `npm`). Check what you have:

```sh
node -v   # should print v18.x or higher
npm -v
```

If that errors, install Node first — the easiest way is [nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

### 1. Clone the repo

```sh
git clone https://github.com/waleedsworld/figma-to-react-hub.git
cd figma-to-react-hub
```

### 2. Install the dependencies

```sh
npm install
```

### 3. Tell the app where your API lives

Copy the example env file and edit the URL:

```sh
cp .env.example .env
```

Then open `.env` and set your backend's base URL:

```sh
VITE_BASE_URL=https://your-api-host.example.com
```

> No backend yet? The app still runs — the landing page, login, and dashboards all render.
> API-driven lists just come back empty until you wire up a server.

### 4. Fire up the dev server

```sh
npm run dev
```

Vite will print a local URL (default **http://localhost:8080**). Open it and you're in! 🎉

---

## 🗺️ Routes cheat-sheet

| Path                     | What you'll find |
|--------------------------|------------------|
| `/`                      | Marketing landing page + client login / signup |
| `/dashboard`             | Client portal home |
| `/posts`, `/analytics`, `/images`, `/profile`, `/settings` | Client portal pages |
| `/admin`                 | Agency admin console (home) |
| `/admin/posts`           | Create & manage AI posts |
| `/admin/clients`         | Manage client businesses |
| `/admin/topics`          | Content categories & topics |
| `/admin/calendar`        | Scheduled content calendar |
| `/admin/analytics`       | Engagement analytics |
| `/admin/create-business` | Onboard a new client |

---

## 📦 Handy scripts

```sh
npm run dev        # start the dev server with hot reload
npm run build      # production build → dist/
npm run build:dev  # development-mode build
npm run preview    # preview the production build locally
npm run lint       # run ESLint
```

---

## 🔌 Connecting a backend

Every API call goes through the tiny client in [`src/lib/api.ts`](src/lib/api.ts):

- `apiFetch(endpoint, options)` — JSON requests, base-URL-prefixed.
- `apiUpload(endpoint, formData)` — multipart uploads (e.g. reference images).
- `apiJson(endpoint, options)` — `apiFetch` + throw-on-error + parsed JSON.

The base URL comes **only** from `VITE_BASE_URL` — nothing is hardcoded — so swapping environments is a
one-line change. Endpoints the UI expects include `/posts/*`, `/clients/*`, `/get-all-topics`,
`/get-all-categories`, and `/images/upload`.

---

## 🌍 Live demo

Deploying soon — check back for a hosted link. In the meantime, `npm run dev` gets you the full
experience in under a minute.

---

## 🤝 Contributing

Issues and PRs are welcome. Keep changes typed (`npm run lint` should stay clean), and if you touch the
UI, a screenshot in the PR makes review a breeze.

## 📄 License

Released under the MIT License — do cool things with it.
