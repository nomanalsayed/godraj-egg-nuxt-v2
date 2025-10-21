# Feature Specification: EGG — Core MVP (Operations, Forecast, and Reporting)

**Feature Branch**: `001-egg-production-forecast`
**Created**: 2025-10-21
**Status**: Draft
**Input**: User description: "Title: EGG — Core MVP (Operations, Forecast, and Reporting) Goal: Track houses/batches, input weekly production, and render a horizontal forecast table to plan output. No login/auth for MVP. Users: Internal staff (single role). Key Objects & Definitions: - Unit: a production unit that contains many Houses. - House: physical house with capacity. Has many Batches over time. - Batch: flock instance placed in a House with placementDate, initialFemale, initialMale, code (unique). - WeeklyInput: per-batch, per-week record: weekNo (0..), date (week start), femaleAlive, maleAlive, mortalities, remarks. - StandardLIRM: lookup by ageWeeks that provides livabilityPct (0..1) and prodRatePct (0..100) standards. - ForecastEntry: per-batch, per-ageWeeks, per-date store of derived results. Core Formulae: - eggs (per week) = round(femaleAlive * (prodRatePct / 100) * 7). - If no WeeklyInput exists for an ageWeeks, approximate femaleAlive = round(initialFemale * livabilityPct). MVP Features: 1) Units & Houses — CRUD pages - Create Unit, create House (with capacity), list Units with nested Houses. 2) Parent Stock Placement (Batches) — CRUD - Create Batch under a House with placementDate, initialFemale, initialMale, code (unique). - List Batches w/ house info and key KPIs. 3) Weekly Production Input — CRUD - Add/edit WeeklyInput for a Batch. - Sort by weekNo; guard duplicates per (batchId, weekNo). 4) Forecast Generator & Table (Horizontal) - Endpoint to (re)generate forecast entries for a batch for N weeks from placementDate using StandardLIRM + WeeklyInput. - Horizontal table: dates → columns, ageWeeks → rows, cells show eggs. - Sticky column/row headers, smooth horizontal scroll, export CSV. 5) Batch Summary - Computed KPIs: total eggs to date, current age, current prodRatePct, femaleAlive last reported vs projected. - Small cards at top of batch detail. 6) Historical Batch Performance List - Paginated table of past/active batches with key KPIs, quick filter by Unit/House/status (active = has future dates). Non-Goals (MVP): - No auth/roles, no payments, no external integrations. Acceptance: - All CRUD works without reloads. - Forecast matches formulae; 9000-female scenario produces consistent weekly eggs. - Table remains smooth with 52+ columns (virtualized). - Errors are human-readable; empty states documented."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Manage Units and Houses (Priority: P1)

As an internal staff member, I need to create, view, and manage production units and their associated houses to set up the basic infrastructure of our poultry operations.

**Why this priority**: This is the foundational step; no other operations can be tracked without defining where they happen.

**Independent Test**: Can be fully tested by creating a new unit, adding a house to it, and verifying it appears correctly in the list view.

**Acceptance Scenarios**:

1.  **Given** I am on the Units page, **When** I click "Create Unit" and fill in the details, **Then** the new unit appears in the list of units.
2.  **Given** I am viewing a Unit, **When** I click "Add House" and provide a capacity, **Then** the new house is listed under that unit.

---

### User Story 2 - Manage Parent Stock (Batches) (Priority: P1)

As an internal staff member, I need to place new batches (flocks) into houses and view key batch information to track our livestock.

**Why this priority**: Batches are the core subject of all production data. This is a critical prerequisite for tracking.

**Independent Test**: Can be tested by creating a new batch within a house and ensuring it's listed with the correct initial data and KPIs.

**Acceptance Scenarios**:

1.  **Given** a House exists, **When** I create a new Batch with a unique code, placement date, and initial bird count, **Then** the batch is listed under the correct house.
2.  **Given** a list of batches, **When** I view the list, **Then** I can see the house info and key KPIs for each batch.

---

### User Story 3 - Record Weekly Production Data (Priority: P1)

As an internal staff member, I need to input and edit weekly data for each batch, such as mortalities and live bird counts.

**Why this priority**: This provides the actual production data that powers forecasts and performance analysis.

**Independent Test**: Can be tested by selecting a batch, adding a new weekly input for a specific week, and verifying the data is saved and displayed correctly.

**Acceptance Scenarios**:

1.  **Given** a Batch exists, **When** I add a `WeeklyInput` for week 5, **Then** the data is saved and displayed in a list sorted by week number.
2.  **Given** a `WeeklyInput` for week 5 already exists, **When** I try to add another entry for week 5 for the same batch, **Then** the system prevents the duplicate entry.

---

### User Story 4 - Generate and View Production Forecast (Priority: P2)

As an internal staff member, I need to generate and view a horizontal forecast table showing projected egg production for a batch over time.

**Why this priority**: The forecast is the primary planning tool and a key output of the system.

**Independent Test**: Can be tested by triggering the forecast generation for a batch and verifying that the horizontal table displays the calculated egg numbers for future weeks.

**Acceptance Scenarios**:

1.  **Given** a batch with some weekly data, **When** I trigger the forecast generation, **Then** a horizontal table is displayed with dates as columns and age-weeks as rows.
2.  **Given** the forecast table is displayed, **When** I scroll horizontally, **Then** the first column (age-weeks) and the header row (dates) remain fixed.
3.  **Given** the forecast table is displayed, **When** I click the "Export CSV" button, **Then** a CSV file of the forecast data is downloaded.

---

## Clarifications

### Session 2025-10-21

- Q: How should the system handle a `StandardLIRM` lookup for an age that is out of bounds? → A: Fail the forecast generation with an error.
- Q: What should be displayed in the forecast table for weeks where there is no `WeeklyInput` and no `StandardLIRM` data? → A: Display "N/A" or a similar indicator.
- Q: How far in the future should a user be allowed to create a `WeeklyInput`? → A: 1 week from current date.

---

### Edge Cases

-   The system MUST prevent the creation of `WeeklyInput` records for a week that is more than 1 week in the future from the current date.
-   The system MUST fail the forecast generation with an error if a `StandardLIRM` lookup is attempted for an age that is out of bounds.
-   The forecast table MUST display "N/A" or a similar indicator for weeks where there is no `WeeklyInput` and no `StandardLIRM` data.
-   How are empty states handled for lists (Units, Houses, Batches)?

## Requirements *(mandatory)*

### Functional Requirements

-   **FR-001**: The system MUST allow users to perform Create, Read, Update, and Delete (CRUD) operations on Units and Houses.
-   **FR-002**: The system MUST allow users to perform CRUD operations on Batches, associating them with a specific House.
-   **FR-003**: Each Batch MUST have a unique `code`.
-   **FR-004**: The system MUST allow users to add and edit `WeeklyInput` records for each Batch.
-   **FR-005**: The system MUST prevent the creation of duplicate `WeeklyInput` records for the same `batchId` and `weekNo`.
-   **FR-006**: The system MUST generate `ForecastEntry` records for a given batch and a specified number of weeks.
-   **FR-007**: The forecast calculation MUST use the formula `eggs = round(femaleAlive * (prodRatePct / 100) * 7)`.
-   **FR-008**: If a `WeeklyInput` record for a specific week does not exist, the forecast MUST approximate `femaleAlive` using the formula `round(initialFemale * livabilityPct)` from the `StandardLIRM` table.
-   **FR-009**: The forecast MUST be displayed in a horizontal table with a sticky header and first column.
-   **FR-010**: The system MUST provide an option to export the forecast table to a CSV file.
-   **FR-011**: The system MUST display computed KPIs for each batch, including total eggs to date, current age, and current production rate.
-   **FR-012**: The system MUST provide a paginated list of all batches with filtering options.
-   **FR-013**: All CRUD operations MUST complete without requiring a full page reload.
-   **FR-014**: The system MUST display human-readable error messages.
-   **FR-015**: The system MUST fail the forecast generation with an error if a `StandardLIRM` lookup is attempted for an age that is out of bounds.
-   **FR-016**: The forecast table MUST display "N/A" or a similar indicator for weeks where there is no `WeeklyInput` and no `StandardLIRM` data.
-   **FR-017**: The system MUST prevent the creation of `WeeklyInput` records for a week that is more than 1 week in the future from the current date.

### Key Entities *(include if feature involves data)*

-   **Unit**: A production unit that contains many Houses.
-   **House**: A physical house with a defined capacity. It has many Batches over time.
-   **Batch**: A flock instance placed in a House. Key attributes: `placementDate`, `initialFemale`, `initialMale`, `code` (unique).
-   **WeeklyInput**: A per-batch, per-week record. Key attributes: `weekNo`, `date` (week start), `femaleAlive`, `maleAlive`, `mortalities`, `remarks`.
-   **StandardLIRM**: A lookup table, indexed by `ageWeeks`, that provides standard `livabilityPct` (0..1) and `prodRatePct` (0..100).
-   **ForecastEntry**: A per-batch, per-age, per-date record storing derived forecast results.

## Success Criteria *(mandatory)*

### Measurable Outcomes

-   **SC-001**: All CRUD operations for Units, Houses, Batches, and Weekly Inputs are completed and reflected in the UI in under 1 second.
-   **SC-002**: The forecast generation for a 104-week period completes in under 5 seconds.
-   **SC-003**: A forecast table with 52 columns and 104 rows maintains a smooth scrolling experience (60 FPS) on a standard desktop browser.
-   **SC-004**: The egg forecast calculation for a 9000-female scenario produces results that are 100% consistent with the specified formula.
-   **SC-005**: 95% of users can successfully create a batch, add a weekly input, and generate a forecast without assistance.
-   **SC-006**: The system correctly handles empty states for all lists and provides clear instructions to the user.