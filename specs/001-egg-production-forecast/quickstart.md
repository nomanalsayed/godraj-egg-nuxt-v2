# Quickstart: EGG — Core MVP

**Date**: 2025-10-21

This guide provides instructions to set up and run the EGG — Core MVP project locally.

## Prerequisites

-   Node.js (v18 or later)
-   npm or yarn
-   Docker (for running a PostgreSQL database)

## Setup

1.  **Clone the repository**:

    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Set up environment variables**:

    Create a `.env` file in the root of the project and add the following, replacing the placeholder with your actual database connection string:

    ```
    DATABASE_URL="postgresql://user:password@localhost:5432/egg-mvp"
    ```

4.  **Start the database**:

    You can use Docker to easily run a PostgreSQL database:

    ```bash
    docker run --name egg-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_USER=user -e POSTGRES_DB=egg-mvp -p 5432:5432 -d postgres
    ```

5.  **Run database migrations**:

    ```bash
    npx prisma migrate dev
    ```

6.  **Seed the database**:

    ```bash
    npx prisma db seed
    ```

## Running the Application

-   **Start the development server**:

    ```bash
    npm run dev
    # or
    yarn dev
    ```

    The application will be available at `http://localhost:3000`.

## Running Tests

-   **Run unit tests**:

    ```bash
    npm run test
    # or
    yarn test
    ```
