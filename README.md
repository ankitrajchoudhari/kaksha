# DeepTrustxAI: Kaksha

Live weekend courses with a coin wallet, recordings and certificates anyone can check.

This repository holds the complete website and the business rules behind it. It runs today as a demo with no accounts or keys. The database, payments, email, video processing and Google Meet connection are the next step, and `docs/backend.md` says what they have to do.

## Run it

You need Node 22.

```sh
npm install
npm run dev        # the learners' site, http://localhost:3000
npm run admin      # in a second window: the admin site, http://localhost:3001
```

`npm run dev` keeps its sample data in one file, `.data/local.json`, so every browser on your computer sees the same thing and the admin site shows it within five seconds. Delete the file to start over. It has no passwords, so it only answers to this computer. A finished build (`npm run build`) keeps its sample data in each visitor's own browser instead. Set `NEXT_PUBLIC_DATA_SOURCE` to `local`, `demo` or `http` to choose for yourself.

Log in with one of the sample accounts. Learners and instructors use `/login`; staff use `/admin/login`. The demo doesn't check passwords, so type anything:

| Account | Email |
| --- | --- |
| Learner (Meera: coins, a class on now, a certificate) | `learner@kaksha.demo` |
| Instructor (Kabir: three courses) | `instructor@kaksha.demo` |
| Admin (Jai: a course waiting for approval), at `/admin/login` | `admin@kaksha.demo` |

| Command | What it does |
| --- | --- |
| `npm run check` | Type check, unit tests and production build |
| `npm run e2e` | Browser tests of the main journeys (run `npx playwright install chromium` once first) |
| `npm run push:all` | Pushes your commits to `origin`, then to `DeepTrustx-AI/course-enrollment`. Stops if the first push fails |

## Two sites

`app/(site)` is the learners' site. `app/admin` is the admin site. They share the code but not the page around them, the login or the session: a staff account can't log in on the learners' site, and a learner can't log in at `/admin/login`. A visitor never downloads the admin screens.

What staff do there:

| Page | What it is for |
| --- | --- |
| Workshops | Add a workshop with its picture, price, dates and search text, publish it, and switch it on or off the home banner |
| Budgets | What a workshop may cost, what it has cost and what learners paid |
| Feedback | Learners are asked for stars and a few words when their last class has ended. One button publishes them on the home page and the workshop pages. The words can't be edited, and nothing goes live unless the learner agreed |
| Coupons | A percentage or a number of coins off one workshop or all of them. Shown on the site, the old price is crossed out for everyone; hidden, it works for people who type it. Discounts never add up: the lower price wins |
| Referrals | Who invited whom, and what was paid out |
| Users | Everyone with an account, with their workshops, payments and certificates |
| Banners and promotions | Every banner on the site, with uploaded pictures |

Every admin page asks for news every five seconds while its tab is open, and the overview lists the latest activity.

## Refer a friend

Every account has a code made from the person's name (`MEERA-7K3M`). A friend who signs up with it, by link or by typing it, gets 100 coins and the person who invited gets 50. Both arrive when the friend joins a first workshop that costs at least 150 coins after discounts, which is the two amounts added together. Without that floor, someone could open accounts to make coins from nothing. The amounts are in Admin, Settings.

## Certificates

Each certificate is made by itself after the last class: the learner's name, the workshop, its dates, a random number such as `DT/2026/7K3M9Q` and a QR code that opens its check page. The design is `public/images/certificate-blank.jpg` and the places of the words are in `features/certificates/certificate-layout.ts`. The picture has no name, number or signature on it, because every browser can download it. What proves a certificate is the QR code.

A workshop's rating is the average of every answer, published or not.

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
| Home page banners, their words and buttons | Admin, Banners and promotions. A picture of any size is cut to 1600 × 480; the sizes and the two slides the page comes with are in `config/promotions.ts` |
| The home page banner pictures | `public/images/home/hands-keyboard.webp` and `public/images/hero-lock.png` (placed in `features/home/home-slide.tsx`) |
| The subscription price | `config/subscription.ts` |
| The partner logos and the words above them | `config/partners.ts`, with the pictures in `public/images/trusted` |
| The sample certificate on the home page | `public/images/sample-certificate.webp`. "SAMPLE" is part of the picture and it shows the names of the signers, not their signatures |
| The price line above the header | `features/offers/offer-strip.tsx` (the price is read from the course list) |
| Reviews | Admin, Feedback. The first three are in `seedFeedback` in `data/demo/seed.ts` |
| What search engines and AI assistants are told | `config/seo.ts`, `app/sitemap.ts`, `app/robots.ts` and `app/llms.txt`. One workshop: its own form in Admin |
| The picture shown with shared links | `public/images/share.jpg` |
| The company name and "Kaksha" under it | `config/brand.ts` (`COMPANY`, `SUB_BRAND`), and the logo pictures in `public/images`. Admin, Settings changes the name printed on certificates and invoices |
| The word made of dots | `components/art/particle-word.tsx`, used halfway down the home page, on the log in and sign up pages and the footer |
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

The home page opens with a carousel (`features/home/hero-carousel.tsx`). "Kaksha" in dots that move away from the pointer is halfway down, beside who we are and our partners (`features/home/about-band.tsx`). Its first slide is the price offer. The second is the workshop: the picture saved as `public/banners/workshop.png` or `workshop.jpg`, or a padlock until there is one. The rest are the live promotions placed on the home page. It slides on by itself in a loop, waits while the pointer is on one of its buttons, has a Pause button, and fades instead of sliding for people who ask for reduced motion.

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
