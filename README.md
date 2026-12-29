# DeepTrustxAI: Kaksha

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
  components/  Shared pieces: ui, layout, art (isometric drawings)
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
| Colours, type, radii, shadows, motion | The `@theme` block in `app/globals.css`, and `config/brand.ts` for PDFs and QR codes |
| The home page banner pictures | `public/images/home/hands-keyboard.webp` and `public/images/hero-lock.png` (placed in `features/home/hero-carousel.tsx`) |
| The subscription price and the "Trusted by" logos | `config/subscription.ts` |
| The price line above the header | `features/offers/offer-strip.tsx` (the price is read from the course list) |
| Sample ratings, struck-out prices, badges and reviews | `config/demo-content.ts`. They are made up and only show on demo data. Put real reviews there with `sample: false` |
| The company name and "Kaksha" under it | `config/brand.ts` (`COMPANY`, `SUB_BRAND`), and the logo pictures in `public/images`. Admin, Settings changes the name printed on certificates and invoices |
| The word made of dots | `components/art/particle-word.tsx`, used on the home page, the log in and sign up pages and the footer |
| The coin | `public/images/coin`: `small.webp` beside prices, `spin.webp` (20 frames of the 3D coin) and `pile.webp` on the log in and sign up pages |
| A course category | `config/catalog.ts` (name and colour) and its two pictures, `public/images/subjects/tall` and `wide` |
| Email wording | Admin, Emails (starting text is in `config/email-templates.ts`) |
| An admin page | Add the route, then one line in `config/navigation.ts` |
| Header, phone tab bar or footer links | `config/navigation.ts` |

## Design notes

The look is a soft off-white page with a slim pale violet offer line on top, a long search box in the header, picture cards, and violet for buttons and links and navy for dark bands. Marigold gold is only used for coins. Red is only used for a live class or a problem. All text is set in Hanken Grotesk. Section headings are light, with one word in italics and one in bold.

Each screen size gets its own layout rather than one layout squeezed down:

- **Phone** (under 768px): one column, swipeable course cards, and a tab bar at the bottom for the main places. Course pages keep an Enrol bar in reach.
- **Tablet** (768 to 1023px): two-column card grids and a header with Explore and the search box.
- **Desktop** (1024px and up): the full header, three subject cards and four course cards to a row on the home page, and row layouts.

The home page opens with "Kaksha" in dots that move away from the pointer (`features/home/intro.tsx`), then a carousel (`features/home/hero-carousel.tsx`). Its first slide is the price offer. The second is the workshop: the picture saved as `public/banners/workshop.png` or `workshop.jpg`, or a padlock until there is one. The rest are the live promotions placed on the home page. It slides on by itself in a loop, waits while the pointer is on one of its buttons, has a Pause button, and fades instead of sliding for people who ask for reduced motion.

## Built for growth

- Public pages are pre-rendered, so a CDN can serve them without touching a server.
- PDF and video code is only downloaded by people who use it.
- Uploads go straight from the browser to storage, never through the web server.
- Screens keep no state on the server, so you can run as many copies as you need.

## When something fails

| What fails | What happens |
| --- | --- |
| The server is restarting or slow | A read is given up after 15 seconds and tried three more times. A page that already loaded keeps showing its data |
| A payment, enrolment or any other change fails | It is never sent again by itself, so nobody is charged twice. The person sees a message and decides |
| One page breaks | `app/error.tsx` keeps the header and offers "Try again". `app/global-error.tsx` is the last resort if the whole layout breaks |
| The site was updated while a page was open | "Try again" loads the page fresh |
| The browser's saved demo data is damaged, full or blocked | The demo starts over, or goes on in memory |

What is kept: scripts and styles for a year (their names change with their content), pictures in `public/images` for a day, answers from the server for 30 seconds in the page. Private answers are never stored by a browser or CDN.

Load test, 29 December 2026, one copy of the production build on an 8 GB laptop: 50 people clicking every 3 seconds got half of the pages within 30 ms and nearly all within 0.7 seconds. 200 people clicking without a pause got theirs within 2 seconds, and no request failed. This covers the pages, because demo data never reaches a server. Test the real backend on its own server before launch.
