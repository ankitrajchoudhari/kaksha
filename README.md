# Kaksha

Live weekend courses with a coin wallet, recordings and certificates anyone can check.

This repository holds the complete website and the business rules behind it. It runs today as a demo with no accounts or keys. The database, payments, email, video processing and Google Meet connection are the next step, and `docs/backend.md` says what they have to do.

## Run it

You need Node 22.

```sh
npm install
npm run dev        # http://localhost:3000
```

On the log-in page you can enter as a learner, an instructor or an admin with one click. Everything you do is kept in your own browser. "Start the demo over" in the footer resets it.

| Command | What it does |
| --- | --- |
| `npm run check` | Type check, unit tests and production build |
| `npm run e2e` | Browser tests of the main journeys (run `npx playwright install chromium` once first) |

## How the code is laid out

```
src/
  domain/      Rules with no framework: prices, schedule, attendance, certificates, permissions
  services/    What the platform can do, built from those rules. One file per area
  data/        How screens reach the services: a demo client and an HTTP client
  config/      Settings defaults, email templates, categories, navigation, integrations
  features/    Screens, grouped by area: home, courses, wallet, learn, teach, admin
  components/  Shared pieces: ui, layout, art (isometric drawings), three (3D scenes)
  app/         Routes. Each page is a few lines that put a feature on a URL
tests/         unit (rules and services) and e2e (browser)
```

Code points one way: `app` → `features` → `data` → `services` → `domain`. The feature folders follow the idea in [bulletproof-react](https://github.com/alan2207/bulletproof-react).

### One request, start to finish

1. A screen calls `useCommand("enrollment.enroll")`.
2. The data client passes the name and input on. The demo client runs the service in the browser. The HTTP client posts it to the backend.
3. `services/enrollment.ts` checks the rules, takes the coins and creates the enrolment together. If any step throws, nothing is saved.
4. Every query on screen refreshes.

The names in `services/index.ts` are the full contract, and TypeScript checks every call against it.

### Common changes

| To change | Edit |
| --- | --- |
| Recharge amount, certificate threshold, recording days | Admin, Settings (starting values are in `config/default-settings.ts`) |
| Colours, type, radii | The `@theme` block in `app/globals.css` |
| A course category | `config/catalog.ts`, its drawing in `components/art/course-art.tsx` and its bar colour in `features/home/timetable.tsx` |
| Email wording | Admin, Emails (starting text is in `config/email-templates.ts`) |
| An admin page | Add the route, then one line in `config/navigation.ts` |

## Design notes

The look comes from an Indian classroom: painted walls, a green board, navy uniforms. Marigold is only used for coins. Red is only used for a live class or a problem. The typeface is Anek, by the Indian foundry Ek Type.

The 3D classroom is built from code, not a downloaded model. Its board shows the next course and its clock shows the real time in India. It loads after the page is readable, stops drawing when it's off screen, and holds still for people who ask for less motion.

## Built for growth

- Public pages are pre-rendered, so a CDN can serve them without touching a server.
- 3D, PDF and video code is only downloaded by people who use it.
- Uploads go straight from the browser to storage, never through the web server.
- Screens keep no state on the server, so you can run as many copies as you need.

The demo has not been load tested, because it has no server to load. Do that against the real backend before launch.
