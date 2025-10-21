# Tasks: EGG — Core MVP

**Input**: Design documents from `/specs/001-egg-production-forecast/`

## Phase 1: Setup (Shared Infrastructure)

- [ ] T001 [P] Initialize Nuxt 3 project and install dependencies (`tailwindcss`, `prettier`, `vitest`, `@prisma/client`).
- [ ] T002 [P] Configure ESLint and Prettier for code quality in `eslint.config.mjs` and `.prettierrc`.
- [ ] T003 [P] Configure Tailwind CSS in `tailwind.config.js`.
- [ ] T004 [P] Configure Vitest for unit testing in `vitest.config.ts`.
- [ ] T005 Create `.env.example` file with `DATABASE_URL` placeholder.
- [ ] T006 Set up CI job in `.github/workflows/ci.yml` to run typecheck, lint, test, prisma validate, and build.

## Phase 2: Foundational (Blocking Prerequisites)

- [ ] T007 Define Prisma schema with all models (Unit, House, Batch, etc.) in `prisma/schema.prisma`.
- [ ] T008 Generate initial Prisma migration with `npx prisma migrate dev --name init`.
- [ ] T009 Create seed script in `prisma/seed.ts` with demo data for Unit, House, Batch, and StandardLIRM.
- [ ] T010 Add `db:seed` script to `package.json` to run the seed script.

## Phase 3: User Story 1 - Manage Units and Houses (Priority: P1) 🎯 MVP

**Goal**: Allow users to create and manage Units and Houses.
**Independent Test**: A user can create a Unit, add a House to it, and see it listed.

- [ ] T011 [US1] Create API endpoint `GET /api/units` to fetch all units in `server/api/units.get.ts`.
- [ ] T012 [US1] Create API endpoint `POST /api/units` to create a new unit in `server/api/units.post.ts`.
- [ ] T013 [US1] Create API endpoint `POST /api/houses` to create a new house in `server/api/houses.post.ts`.
- [ ] T014 [US1] Create zod validation schemas for Unit and House creation in `server/api/validators.ts`.
- [ ] T015 [US1] Create UI page `/pages/units.vue` to list units and create new ones.
- [ ] T016 [US1] Create UI page `/pages/houses.vue` to list houses and create new ones.

## Phase 4: User Story 2 - Manage Parent Stock (Batches) (Priority: P1)

**Goal**: Allow users to create and manage Batches.
**Independent Test**: A user can create a Batch and see it listed with its KPIs.

- [ ] T017 [US2] Create API endpoint `GET /api/batches` to fetch batches with filters in `server/api/batches.get.ts`.
- [ ] T018 [US2] Create API endpoint `POST /api/batches` to create a new batch in `server/api/batches.post.ts`.
- [ ] T019 [US2] Create API endpoint `GET /api/batches/:id` to fetch a single batch in `server/api/batches/[id].get.ts`.
- [ ] T020 [US2] Create zod validation schema for Batch creation in `server/api/validators.ts`.
- [ ] T021 [US2] Create UI page `/pages/batches/index.vue` to list batches.
- [ ] T022 [US2] Create UI page `/pages/batches/new.vue` to create a new batch.
- [ ] T023 [US2] Create UI component `/components/DataTable.vue` as a wrapper for `@tanstack/vue-table`.

## Phase 5: User Story 3 - Record Weekly Production Data (Priority: P1)

**Goal**: Allow users to record weekly production data for a batch.
**Independent Test**: A user can add or edit a weekly input for a batch.

- [ ] T024 [US3] Create API endpoint `GET /api/batches/:id/weekly` to fetch weekly inputs in `server/api/batches/[id]/weekly.get.ts`.
- [ ] T025 [US3] Create API endpoint `POST /api/batches/:id/weekly` to create/update weekly inputs in `server/api/batches/[id]/weekly.post.ts`.
- [ ] T026 [US3] Create zod validation schema for WeeklyInput in `server/api/validators.ts`.
- [ ] T027 [US3] Create UI page `/pages/batches/[id]/weekly.vue` for weekly data entry.

## Phase 6: User Story 4 - Generate and View Production Forecast (Priority: P2)

**Goal**: Allow users to generate and view a production forecast.
**Independent Test**: A user can generate a forecast and see it displayed in a table.

- [ ] T028 [US4] Create API endpoint `POST /api/batches/:id/forecast/generate` to generate the forecast in `server/api/batches/[id]/forecast/generate.post.ts`.
- [ ] T029 [US4] Create API endpoint `GET /api/batches/:id/forecast` to fetch the forecast in `server/api/batches/[id]/forecast.get.ts`.
- [ ] T030 [US4] Create UI page `/pages/batches/[id]/forecast.vue` to display the forecast.
- [ ] T031 [US4] Create UI component `/components/ForecastTable.vue` for the horizontal, virtualized table.
- [ ] T031a [US4] Implement "Export CSV" functionality in `/components/ForecastTable.vue`.

## Phase 7: User Story 5 - View Batch Summary (Priority: P2)

**Goal**: Allow users to view a summary of a batch's performance.
**Independent Test**: A user can see the summary cards on the batch detail page.

- [ ] T032 [US5] Create API endpoint `GET /api/batches/:id/summary` to fetch batch summary data in `server/api/batches/[id]/summary.get.ts`.
- [ ] T033 [US5] Create UI component `/components/SummaryCards.vue` to display KPIs.
- [ ] T034 [US5] Integrate `SummaryCards` into the `/pages/batches/[id]/index.vue` page.

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T035 [P] Implement form components in `/components/forms/*.vue` using zod and vee-validate.
- [ ] T036 [P] Write Vitest unit test for the forecast egg calculation formula in `tests/forecast.spec.ts`.
- [ ] T037 [P] Write Vitest unit tests for API route schema validation in `tests/api-validators.spec.ts`.
- [ ] T038 [P] Write simple component mount test for `ForecastTable.vue` in `tests/forecastTable.spec.ts`.
- [ ] T039 Review and ensure all pages handle empty and error states gracefully.

## Dependencies & Execution Order

- **Phase 1 & 2** must be completed before any other phase.
- **Phase 3, 4, 5, 6, and 7** can be worked on in parallel after Phase 2 is complete, but it is recommended to follow the priority order.
- **Phase 8** can be worked on at any time after the relevant components have been created.

## Implementation Strategy

### MVP First (User Story 1)

1.  Complete Phase 1 & 2.
2.  Complete Phase 3.
3.  Deploy/demo the ability to manage Units and Houses.

### Incremental Delivery

1.  Deliver Phase 3 (Units & Houses).
2.  Deliver Phase 4 (Batches).
3.  Deliver Phase 5 (Weekly Input).
4.  Deliver Phase 6 & 7 (Forecast & Summary).
