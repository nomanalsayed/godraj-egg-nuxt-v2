<!--
Sync Impact Report:
- Version change: 1.0.0 (initial version)
- Modified principles: N/A (initial version)
- Added sections: Engineering, Data modeling, UX & UI, Quality, Security, Delivery
- Removed sections: N/A (initial version)
- Templates requiring updates: None
- Follow-up TODOs: None
-->

# EGG — Core MVP Constitution

## Core Principles

### Project Directives:
- Always read `/instructions` before planning or implementing any feature.
- `/instructions` contains canonical developer briefs, formulas, and UX expectations.
- If a spec conflicts with `/instructions`, the `/instructions` version wins.

### Engineering
- Stack: Nuxt 3 (server routes under /server/api), Prisma ORM, SQLite (dev), Postgres (prod).
- TypeScript everywhere. No `any`. Use strict mode.
- Validation: zod on inputs/DTOs at API boundary; never trust client.
- Migrations: Prisma migrate; never edit generated SQL by hand.
- Seeding: idempotent seeds for demo data; separate seed files per domain.

### Tailwind CSS
- When using `@apply` in a `<style scoped>` block in a Vue component with Tailwind CSS v4 and Nuxt, you must add `@reference "tailwindcss";` to the first line of the style block.

### Data modeling
- Core entities: Unit, House, Batch, WeeklyInput, ForecastEntry, StandardLIRM.
- Dates are ISO (UTC) in DB; UI shows local (Asia/Dhaka).
- Numeric rules:
  - prodRatePct is 0..100 (float).
  - livabilityPct is 0..1 (float).
  - eggs = round(femaleAlive * (prodRatePct/100) * 7).

### UX & UI
- Tailwind. Accessible components. Keyboard navigation for tables/forms.
- Forecast Table = horizontal (dates as columns, ages as rows) with sticky header/first column and smooth horizontal scroll.
- Bengali/English copy can coexist later; keep labels i18n-ready.

### Quality
- Lint + format on pre-commit. Vitest for unit tests of formulas and data mappers.
- API must return typed errors { code, message }.
- Performance: virtualize wide tables; avoid N+1 in API; paginate lists.

### Security
- Still sanitize/validate inputs, rate-limit write routes in production.
- CORS allowlist via env.

### Delivery
- One repo. Zero-downtime migrations (prod). .env required vars documented.
- CI: typecheck, lint, test, prisma validate, build.

## Governance

- This Constitution supersedes all other practices.
- Amendments require documentation, approval, and a migration plan.
- All PRs/reviews must verify compliance with these principles.
- Complexity must be justified.

**Version**: 1.0.0 | **Ratified**: 2025-10-21 | **Last Amended**: 2025-10-21