# Stan.com reporting
Run npm ci in tracker. From the project-linked v6 directory run
`vercel env run --environment production --scope stanwith -- node ../tracker/report.cjs`.
Open http://127.0.0.1:4397. Keep access local. No browser-readable storage credentials.
Run node tracker/test.cjs from repo root. tracker/check.cjs uses workspace Playwright to intercept traffic.
Before each prebuilt release, stage the site static files and run sh tracker/build.sh to include the visit function.
Use a private Vercel Blob store linked only to production.

The collector accepts only predefined categories and random IDs, no form contents or raw URLs.
Browser identifier expires after 30 days of inactivity. The dashboard shows up to 30 days.
Storage is separate from dashboard lookback. Monitor storage volume and set retention according to team policy.
Counts are approximate because blockers, dropped beacons, browser settings and automated traffic affect them.

## Registration source
Stan Store's useRegistrationAnalytics emits signup on success. Filter props.utmSource = stan.com and
props.utmMedium = referral. Deduplicate successful registrations by account before grouping by Eastern calendar day.
For an aggregate export place signups.csv beside report.cjs with headers date,signups and one YYYY-MM-DD,number
row per day including zero days. Do not include personal information. Refresh after the next cache cycle.
A range with missing days shows a dash. This is a registration-date total, not a click-cohort count.

## PostHog
v6/measure.js sends pageviews, clicks and scroll depth to the "Stan.com" PostHog project. It skips visitors who send
Do Not Track or Global Privacy Control, and any host other than stan.com.
