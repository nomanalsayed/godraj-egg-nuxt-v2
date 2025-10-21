# Research: EGG — Core MVP

**Date**: 2025-10-21

## Summary

This document records the technology and architectural decisions for the EGG — Core MVP. The choices were provided directly by the user, so this research phase serves to confirm and elaborate on them.

## Decisions

### Frontend & Backend Framework

-   **Decision**: Nuxt 3
-   **Rationale**: The user specified Nuxt 3 for its integrated server (Nitro) and client capabilities, which is ideal for this project. Server routes will be located under `/server/api/`.
-   **Alternatives Considered**: None, as this was a direct requirement.

### Database and ORM

-   **Decision**: Prisma with SQLite for development and PostgreSQL for production.
-   **Rationale**: Prisma provides a modern, type-safe ORM that works well with TypeScript. The choice of SQLite for development simplifies setup, while PostgreSQL offers a robust production database.
-   **Alternatives Considered**: None.

### UI Library

-   **Decision**: Tailwind CSS with Headless UI.
-   **Rationale**: Tailwind CSS is a utility-first CSS framework that allows for rapid UI development. Headless UI provides unstyled, accessible UI components that can be easily styled with Tailwind.
-   **Alternatives Considered**: None.

### Data Table and Virtualization

-   **Decision**: `@tanstack/vue-table` for tables and `vue-virtual-scroller` for virtualization.
-   **Rationale**: `@tanstack/vue-table` is a powerful headless table library. `vue-virtual-scroller` is necessary to meet the performance requirement of a smooth-scrolling horizontal forecast table with many columns.
-   **Alternatives Considered**: None.

### Validation

-   **Decision**: `zod` for data validation and `@vee-validate/zod` for forms.
-   **Rationale**: `zod` is a TypeScript-first schema declaration and validation library. The `@vee-validate/zod` adapter integrates it seamlessly with the VeeValidate form library for Vue.
-   **Alternatives Considered**: None.
