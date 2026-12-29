# Connecting the backend

The screens are finished. They talk to a `DataClient` (`src/data/client.ts`). Set `NEXT_PUBLIC_DATA_SOURCE=http` and they call a real server.

## Endpoints

| Endpoint | Does |
| --- | --- |
| `POST /api/query/:name` | Runs one query from `services/index.ts` |
| `POST /api/command/:name` | Runs one command, inside one database transaction |
| `POST /api/auth/login`, `/logout`, `/reset` | Session cookie, password reset |
| `POST /api/recordings/upload-url` | A signed address for uploading a recording |
| `GET /api/recordings/:id/index.m3u8` | Encrypted playlist, only for a signed-in learner of that course |
| `POST /api/razorpay/webhook` | Checks the signature, then calls `settlePayment` |
| `GET /api/health` | Exists. Add a probe for each service as it is connected. The System health page also reads `backupAt` and, if there is one, `backup: { count, latestAt, bytes, keepDays }` |

Answer with `{ "data": ... }` or `{ "error": { "code", "message" } }`.

### Promotions

Banners on the home and courses pages come from `promotion.live` (open to everyone, `{ placement }`). The admin screen uses `admin.promotions`, `admin.savePromotion`, `admin.setPromotionActive` and `admin.deletePromotion`, which need the `manage_promotions` capability. The rules for a valid promotion are in `src/domain/promotions.ts`; run `promotionProblems` on the server too.

Four fields are new: `style` can be `picture`, `phoneImageUrl`, `buttonSide`, and `builtIn` (`offer` or `workshop`). The seed must add the two `builtIn` rows from `BUILT_IN_SLIDES` in `src/config/promotions.ts`; they can be changed and switched off, but not deleted, and `builtIn` is never taken from the browser.

`admin.trends` (`{ days: 7 | 30 | 91 }`) feeds the charts on the overview. See `src/services/trends.ts`: days are counted in Indian time.

`system.reportError` is open to every visitor and tells the admin site what broke. Limit it per address (for example 20 a minute), clean it again on the server as `src/services/system.ts` does, and keep at most 100 kinds. `admin.system` and `admin.fixError` are for staff.

### Admin on its own subdomain

Set `NEXT_PUBLIC_API_URL` to the API's full address (for example `https://api.example.com`). The browser then sends the session cookie with every request (`credentials: "include"`), so the API must:

- answer CORS with the exact origin of each site (never `*`) and `Access-Control-Allow-Credentials: true`;
- set the session cookie with `Domain=.example.com; Secure; SameSite=Lax`, one cookie name per site (see below).

## What must change on the server

The services take a `Context` whose `db` is a set of in-memory tables. That suits the demo and the tests. On the server, replace those reads and writes with Prisma queries and keep the rules in `src/domain` as they are. The unit tests describe the behaviour to preserve.

These need care, because a browser demo can't show them:

1. **Never expose `wallet.settle`, `account.find` or `account.signUp` as open commands.** Settling belongs to the webhook only. Finding an account and signing up belong to the auth routes, with hashed passwords, rate limits and email verification.
2. **Lock the wallet row while enrolling**, and put unique constraints on `payments.gateway_payment_id`, `invoices.payment_id` and `enrollments (user_id, course_id)` for active rows. Two clicks at the same moment must not spend twice.
3. **Number invoices and certificates from a database sequence**, not from a row count.
4. **Sign the join tokens**, and send the Meet redirect from the server.
5. **Validate every input with Zod.** TypeScript types don't exist at run time.
6. **Page the long lists** (users, ledger, emails, audit) in the database.
7. **Read course titles for link previews** from the database in `src/data/course-meta.ts`.

### The two sites

Every request carries `X-Area: site` or `X-Area: admin`. Keep a session cookie for each, with its own name. At login, check the password first and only then call `requireArea`, so a wrong password never reveals who is staff. On every request, treat a session as signed out if its account belongs to the other site.

### New data

- `Course`: `coverUrl`, `seoTitle`, `seoDescription`.
- `Feedback`: one row per learner and workshop. `Budget`: one row per workshop with its costs.
- `User.referralCode` (unique; give one to every existing account), `Coupon`, `Referral` (unique `friendId`), `Enrollment.couponId` and the wallet type `referral`.
- `enrollment.enroll` has to do its price check, the coupon's count, the coins and the referral reward in one transaction, with the coupon and referral rows locked. Otherwise two people can share the last use, or a reward can be paid twice.
- Pictures arrive as small WebP data URLs. Store them as files and save their address instead.
- `src/data/course-meta.ts` also lists the published workshops for the sitemap and `llms.txt`.

## Background jobs

`services/jobs.ts` has the logic for reminders, recording expiry and certificates. Run it every few minutes from a worker. Each job is safe to run twice.

## Not built yet

- Sending an update when a class time or Meet link changes
- Calendar file in the enrolment email, and adding learners to the calendar event
- Sending a published course back for approval when its price or schedule changes (they are locked for now)
- Uploading a logo and signature for certificates
- Syllabus PDF uploads
- Coin expiry (the spec's default is that coins never expire)
- PDF names in scripts such as Devanagari or Tamil. The PDFs use Helvetica, so add a font that covers them
- Telegram, Discord and WhatsApp (phases 2 and 3)
