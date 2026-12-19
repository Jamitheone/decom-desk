# Decom Desk

A small, calm phone app for office decommissioning crews: a daily call list of prospects, simple stages, square-foot estimates, and one-tap call and text. Built with Expo and expo-router, it runs offline on mock data out of the box and can point at any read-only backend for live data.

**Try it now (no install):** the free-tier web version is live at **https://jamitheone.github.io/decom-desk/** — open it on a phone or desktop and "Add to Home Screen" / "Install" to use it offline as an app. It reuses the app's own pure logic (see [`web/`](web/)) so the daily list, stages and estimates behave exactly like the native app.

## What it does
- Today: the short list of who to call now, ranked by trigger and freshness
- Prospects: the full pipeline with stages (new, contacted, walkthrough, quoted), search, and per-prospect notes
- Jobs: scheduled decommission jobs with square footage and a simple done checklist
- Estimate helper: rough square-foot based ranges (placeholder ratios, never shown as final quotes)
- One tap to call or text a contact; large-font and Spanish support

## Run it
```
npm install
npm start
```
It starts in mock mode with invented companies and the reserved 555-01xx phone range. No account, no network.

## Live mode (optional)
Set `EXPO_PUBLIC_API_BASE` to a backend that implements the contract in [`specs/api.md`](specs/api.md): a tiny read-only API that signs a session token from a one-time invite code and returns a company's open opportunities. The app never holds a CRM key; the backend owns it. No reference backend is included here, the spec is enough to build your own (for example a few serverless functions over any CRM).

## Logic is tested without a simulator
The pure modules under `src/lib` each have a `*.selfcheck.ts` oracle:
```
npm run selfcheck
```
This runs the list, estimate, follow-up-freshness, plan and links logic with asserts, no Metro, no device.

## Layout
- `src/app/` expo-router screens (tabs: today, prospects, jobs; detail routes; sign-in)
- `src/lib/` the pure logic (dailyList, estimate, fresh, plan, writes, links, i18n) with selfchecks, plus store, mock data and UI primitives
- `specs/api.md` the backend contract for live mode

MIT licensed. Decom Desk is an independent tool and uses no third-party logos or brand marks.
