# Kaksha

Live weekend courses with a coin wallet, recordings and certificates anyone can check.

This repository holds the complete website and the business rules behind it. It runs today as a demo with no accounts or keys. The database, payments, email, video processing and Google Meet connection are the next step, and `docs/backend.md` says what they have to do.

## Run it

You need Node 22.

```sh
npm install
npm run dev        # http://localhost:3000
```

Log in with one of the sample accounts. The demo doesn't check passwords, so type anything:

| Account | Email |
| --- | --- |
| Learner (Meera: coins, a class on now, a certificate) | `learner@kaksha.demo` |
| Instructor (Kabir: three courses) | `instructor@kaksha.demo` |
| Admin (Jai: a course waiting for approval) | `admin@kaksha.demo` |

 Everything you do is kept in your own browser. "Start the demo over" in the footer resets it.

| Command | What it does |
| --- | --- |
| `npm run check` | Type check, unit tests and production build |
| `npm run e2e` | Browser tests of the main journeys (run `npx playwright install chromium` once first) |
| `npm run push:all` | Pushes your commits to `origin`, then to `DeepTrustx-AI/course-enrollment`. Stops if the first push fails |

## How the code is laid out

```
src/
  domain/      Rules with no framework: prices, schedule, attendance, certificates, permissions
  services/    What the platform can do, built from those rules. One file per area
  data/        How screens reach the services: a demo client and an HTTP client
  config/      Settings defaults, email templates, categories, navigation, integrations
  features/    Screens, grouped by area: home, courses, wallet, learn, teach, admin
  components/  Shared pieces: ui, layout, art (isometric drawings), three (the 3D coin)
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
| Colours, type, radii, shadows, motion | The `@theme` block in `app/globals.css`, and `config/brand.ts` for PDFs, QR codes and the 3D coin |
| The home page picture | `public/images/hero-lock.png` (its size is set in `features/home/hero.tsx`) |
| A course category | `config/catalog.ts` (name and colour) and its drawing in `components/art/course-art.tsx` |
| Email wording | Admin, Emails (starting text is in `config/email-templates.ts`) |
| An admin page | Add the route, then one line in `config/navigation.ts` |
| Header, phone tab bar or footer links | `config/navigation.ts` |

## Design notes

The look is warm paper and graphite ink with one terracotta accent. Marigold gold is only used for coins. Red is only used for a live class or a problem. Headings are set in Poppins and body text in Inter. The क on the logo uses Anek Devanagari.

Each screen size gets its own layout rather than one layout squeezed down:

- **Phone** (under 768px): one column, swipeable course cards, and a tab bar at the bottom for the main places. Course pages keep an Enrol bar in reach.
- **Tablet** (768 to 1023px): two-column card grids and a compact header with icons.
- **Desktop** (1024px and up): the full header, the weekend calendar on the home page, and row layouts.

Sections fade in as they scroll into view (`components/ui/reveal.tsx`). People who ask for reduced motion see everything at once.

The coin in the wallet and on the home page is 3D, built from code. It loads after the page is readable, only draws while it moves, and falls back to a flat drawing where WebGL is missing. Its colours come from `config/brand.ts`, the same place the SVG coin and the PDFs read from.

## Built for growth

- Public pages are pre-rendered, so a CDN can serve them without touching a server.
- 3D, PDF and video code is only downloaded by people who use it.
- Uploads go straight from the browser to storage, never through the web server.
- Screens keep no state on the server, so you can run as many copies as you need.

The demo has not been load tested, because it has no server to load. Do that against the real backend before launch.
