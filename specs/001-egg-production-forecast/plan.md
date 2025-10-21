# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

This document outlines the implementation plan for the EGG — Core MVP. The goal is to build a system to track poultry production operations, including managing units, houses, batches, and weekly inputs, and to generate a production forecast. The application will be built using Nuxt 3, Prisma, and Tailwind CSS.

## Technical Context

**Language/Version**: TypeScript (strict mode)
**Primary Dependencies**: Nuxt 3, Prisma, Tailwind CSS, Headless UI, @tanstack/vue-table, vue-virtual-scroller, zod, @vee-validate/zod, date-fns
**Storage**: SQLite (development), PostgreSQL (production)
**Testing**: Vitest
**Target Platform**: Web
**Project Type**: Web application
**Performance Goals**: Virtualize wide tables; avoid N+1 queries; paginate lists.
**Constraints**: Single repository; zero-downtime migrations; CORS allowlist via env.
**Scale/Scope**: MVP for internal staff.

## Constitution Check

*   **Engineering**: The chosen stack (Nuxt 3, Prisma, TypeScript, zod) aligns with the constitution.
*   **Data modeling**: The data model and numeric rules are consistent with the constitution.
*   **UX & UI**: The plan for a horizontal forecast table with a sticky header and the use of Tailwind CSS meets the constitutional requirements.
*   **Quality**: The plan includes linting, formatting, and unit tests with Vitest, as required by the constitution.
*   **Security**: The plan acknowledges the need for input sanitization and CORS, in line with the constitution.
*   **Delivery**: The plan for a single repo, zero-downtime migrations, and documented environment variables follows the constitution.

## Project Structure

### Documentation (this feature)

```
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```
# [REMOVE IF UNUSED] Option 1: Single project (DEFAULT)
src/
├── models/
├── services/
├── cli/
└── lib/

tests/
├── contract/
├── integration/
└── unit/

# [REMOVE IF UNUSED] Option 2: Web application (when "frontend" + "backend" detected)
backend/
├── src/
│   ├── models/
│   ├── services/
│   └── api/
└── tests/

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   └── services/
└── tests/

# [REMOVE IF UNUSED] Option 3: Mobile + API (when "iOS/Android" detected)
api/
└── [same as backend above]

ios/ or android/
└── [platform-specific structure: feature modules, UI flows, platform tests]
```

**Structure Decision**: [Document the selected structure and reference the real
directories captured above]

## Complexity Tracking

*Fill ONLY if Constitution Check has violations that must be justified*

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |

