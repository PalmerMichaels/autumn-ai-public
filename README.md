# Autumn AI Public Clean-Room Demo

This repository contains an original TypeScript web app for the `autumn-ai-public` scope: a real-time signal intelligence workspace for GTM teams that monitor public prospect signals at scale. It demonstrates onboarding, workspace setup, ICP definition, synthetic signal feeds, intent routing, role-aware task/status management, and mocked integrations.

## Clean-Room Disclaimer

This is non-regulated demo software built from scratch for a public implementation initiative. It uses only synthetic sample data and local mocked integrations. It does not scrape, contact, enrich, or sync with real prospects, CRMs, social networks, code hosts, email systems, private customer data, proprietary datasets, access-controlled sources, trademarks, logos, or private assets.

## Features

- Guided workspace setup with ICP focus, public source rules, team roles, and routing policy.
- Real-time-style public signal feed using synthetic posts, commits, blogs, job changes, and announcements.
- Deterministic intent scoring that ranks prospect signals by fit, recency, source, confidence, and consent posture.
- Role-aware task queues for RevOps admins, account executives, SDRs, and sales engineers.
- Mock integration health and audit events for CRM, public web monitoring, public code monitoring, and routing webhooks.
- Responsive original UI implemented with plain TypeScript and CSS.
- Vitest coverage for scoring, feed filtering, role routing, task permissions, and workspace metrics.

## Setup

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Run validation:

```bash
npm run validate
```

Or run individual checks:

```bash
npm run typecheck
npm test
npm run build
```

## Project Structure

- `PLAN.md`: target prompt, clean-room boundaries, implementation notes, and validation plan.
- `src/data/seed.ts`: synthetic workspace, accounts, signals, and mocked integration records.
- `src/domain/signalEngine.ts`: scoring, routing, task status, permissions, and workspace summaries.
- `src/domain/mockIntegrations.ts`: local-only mock integration/audit event generation.
- `src/domain/signalEngine.test.ts`: deterministic tests for the core workflow.
- `src/main.ts`: browser UI rendering and local interactions.
- `src/styles.css`: responsive original visual system.

## Notes

All buttons modify local in-memory demo state only. No external API calls are made.
