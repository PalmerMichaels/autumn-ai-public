# Autumn AI Public Implementation Plan

## Target Prompt

Build an original web app demonstrating stalk your prospects at scale.: onboarding, workspace/project setup, core workflow screens, sample/synthetic data, role-aware task/status management, mock external integrations where needed, and clear clean-room/non-regulated disclaimers. Include seed data, tests, and documentation.

## Clean-Room Boundaries

- Use original UI, copy, code, and data.
- Use synthetic accounts, people, signals, statuses, and integration events.
- Do not use proprietary source, private datasets, real prospect data, brand assets, logos, credentials, or live third-party integrations.
- Treat all integrations as local mocks and clearly label them as such.
- Reject non-public source requests in the demo workflow instead of ingesting them.

## Implementation Scope

- Create a Vite TypeScript app with no backend dependency.
- Model onboarding and workspace setup for ICP, public signal sources, team roles, and routing rules.
- Render a synthetic real-time signal intelligence console with accounts, feed, score reasons, and status changes.
- Add role-aware task/status management for RevOps admin, Account Executive, SDR, and Sales Engineer users.
- Add mock integrations and audit logs for public web, public code, job board, CRM, and webhook workflows.
- Add deterministic tests for scoring, private-source filtering, role routing, task permissions, and summary metrics.
- Document setup, validation, and clean-room disclaimers.

## Validation

- `npm run typecheck`
- `npm test`
- `npm run build`
