# Strain

Strain is a workout tracking application for managing fitness routines and logging training sessions. It consists of a Spring Boot REST API, a React web client, and a React Native (Expo) mobile client, all backed by PostgreSQL.

## Features

- **User authentication** — cookie-based JWT authentication with Spring Security. Registering or logging in sets an `HttpOnly` `token` cookie; a `Bearer` header is also accepted for API clients.
- **User registration and login** — account creation with password validation, plus logout that clears the auth cookie.
- **User profiles** — view and update first name, last name, date of birth, and profile picture (JPEG, PNG, or WebP up to 10 MB). Uploaded avatars are stored on disk and served from `/user-images/**`.
- **Password management** — change password from the web/mobile settings.
- **Exercise library** — exercises with equipment, a primary muscle group, and secondary muscle groups. Muscles and exercises are shared reference data.
- **Routine builder** — create, edit, delete, and reorder workout routines. Each routine has a name and an ordered list of exercises with planned sets (reps and weight).
- **Workout tracking** — log workouts with duration, exercises, sets, and total volume; browse workout history.
- **Dashboard** — overview of the user's latest workouts and profile summary.
- **Admin role** — admin-only endpoints for creating exercises/muscles and deleting muscles; `/admin` is restricted to users with the `ADMIN` role.
- **Account deletion** — users can delete their own account (profile pictures are removed from disk).
- **API documentation** — interactive OpenAPI/Swagger UI at `/swagger-ui.html` and `/v3/api-docs`.
- **Email support** — Spring Mail is configured through environment variables, though sending is currently disabled.
- **Automated tests** — backend integration tests using Rest Assured and Testcontainers with PostgreSQL.

## Tech Stack

### Backend

- Java 21
- Spring Boot (Spring MVC, Spring Data JPA, Spring Security)
- JWT (`jjwt`)
- MapStruct / ModelMapper for DTO mapping
- Lombok
- springdoc-openapi (Swagger)
- Gradle (Kotlin DSL)
- PostgreSQL
- Rest Assured + Testcontainers for integration tests

### Web frontend (`web/`)

- React 19 + TypeScript
- Vite
- React Router
- Axios
- Bootstrap 5
- React Calendar
- `@dnd-kit` for drag-and-drop routine ordering

### Mobile frontend (`mobile/`)

- React Native + Expo
- TypeScript
- Axios
- NativeWind

### Infrastructure

- PostgreSQL 16
- Docker and Docker Compose
- GitHub Actions CI (backend and frontend builds, Vercel deployment)

## Project Structure

```
.
├── src/                 Spring Boot backend
│   ├── main/java/com/fitnesslab/strain/
│   │   ├── config/      CORS, MVC resource handler, mail, logging filter
│   │   ├── controller/  REST controllers (users, workouts, routines, exercises, muscles, admin)
│   │   ├── exception/   Global error handling
│   │   ├── model/       JPA entities, request/response DTOs, mappers
│   │   ├── repository/  Spring Data repositories
│   │   ├── security/    Security config, JWT utils, auth token filter
│   │   └── service/     Business logic
│   └── test/            Integration tests
├── web/                 React web client
├── mobile/              Expo mobile client
├── Dockerfile           Multi-stage backend image
├── docker-compose.yml   Local PostgreSQL
└── build.gradle.kts
```

## API Overview

All endpoints below require authentication via the `token` cookie (or `Authorization: Bearer <token>`) unless marked public.

| Method | Path | Description |
| ------ | ---- | ----------- |
| POST | `/register` | Create an account and log in (public) |
| POST | `/login` | Log in and receive the auth cookie (public) |
| POST | `/logout` | Clear the auth cookie |
| GET | `/me` | Current session check |
| DELETE | `/me` | Delete the current user's account |
| GET | `/my-details` | Current user's full profile (workouts, routines) |
| POST | `/update-profile` | Update profile fields and/or profile picture |
| DELETE | `/profile-picture` | Remove the profile picture |
| POST | `/change-password` | Change the current user's password |
| GET | `/routines` | List the user's routines |
| POST | `/routines` | Create a routine |
| GET | `/routines/{routineId}` | Get a routine |
| PUT | `/routines/{routineId}` | Update a routine |
| DELETE | `/routines/{routineId}` | Delete a routine |
| PUT | `/routines` | Reorder routines |
| POST | `/workouts` | Log a workout |
| GET | `/workouts/{workoutId}` | Get a workout |
| DELETE | `/workouts/{workoutId}` | Delete a workout |
| GET | `/exercises` | List exercises |
| POST | `/exercises` | Create an exercise (admin) |
| POST | `/exercises-by-names` | Look up exercises by name |
| GET | `/muscles` | List muscle groups |
| POST | `/muscles` | Create a muscle group (admin) |
| DELETE | `/muscles/{id}` | Delete a muscle group (admin) |
| GET | `/admin` | Admin-only test endpoint |
| GET | `/user-images/**` | Serve uploaded profile pictures (public) |

Interactive API docs: `/swagger-ui.html`.

## Authentication

- On successful `/login` or `/register`, the backend sets an `HttpOnly` cookie named `token` containing a signed JWT (default lifetime 3 days, configurable via `jwt.expiration`).
- The cookie is `Secure` and `SameSite=None` by default so the frontend can call the backend cross-site over HTTPS (e.g. Vercel → Railway). For local HTTP development, set `COOKIE_SECURE=false` and `COOKIE_SAME_SITE=Lax`.
- `AuthTokenFilter` accepts either the cookie or an `Authorization: Bearer <token>` header.

## Local Development

### Prerequisites

- Java 21
- Node.js 22+ (for web/mobile)
- PostgreSQL 16 (or Docker)

### 1. Start PostgreSQL

```bash
docker compose up -d
```

This starts PostgreSQL on `localhost:5432` with user/password/database `postgres`.

### 2. Run the backend

```bash
./gradlew bootRun
```

The API starts on `http://localhost:8080`. Hibernate creates/updates the schema on startup (`ddl-auto=update`).

### 3. Run the web app

```bash
cd web
npm install
npm run dev
```

The web app runs on `http://localhost:5173` by default. The API base URL defaults to `http://localhost:8080` and can be overridden with `VITE_API_URL`.

### 4. Run the mobile app

```bash
cd mobile
npm install
npx expo start
```

### Local configuration

Defaults work out of the box with the Docker Compose database. To override them, copy `.env.example` and set environment variables (see below).

## Configuration

All configuration is read from environment variables with development-friendly defaults.

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `JDBC_DATABASE_URL` | `jdbc:postgresql://localhost:5432/postgres` | PostgreSQL JDBC URL |
| `DB_USERNAME` | `postgres` | Database user |
| `DB_PASSWORD` | `postgres` | Database password |
| `JWT_SECRET` | development default | JWT signing secret (set a strong random value in production) |
| `JWT_EXPIRATION` | `259200000` | Token lifetime in milliseconds |
| `PORT` | `8080` | HTTP port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins |
| `COOKIE_SECURE` | `true` | Whether the auth cookie has the `Secure` flag |
| `COOKIE_SAME_SITE` | `None` | `SameSite` policy for the auth cookie |
| `UPLOAD_DIR` | `user-images` | Directory where profile pictures are stored |
| `MAIL_HOST` / `MAIL_PORT` / `MAIL_USERNAME` / `MAIL_PASSWORD` | — | SMTP settings (currently unused) |
| `DDL_AUTO` | `update` | Hibernate schema mode |

For the web app:

| Variable | Default | Description |
| -------- | ------- | ----------- |
| `VITE_API_URL` | `http://localhost:8080` | Backend base URL baked in at build time |

## Testing

```bash
./gradlew test
```

Backend tests use Rest Assured against the running Spring context and Testcontainers for PostgreSQL, so Docker must be available.

## Deployment

The backend is containerized and deployed separately from the static web frontend.

### Backend (Railway or any Docker host)

The repository includes a multi-stage `Dockerfile`:

```bash
docker build -t strain-backend .
docker run -p 8080:8080 --env-file .env strain-backend
```

On Railway:

1. Create a project from the GitHub repository (Railway detects the `Dockerfile`).
2. Add a PostgreSQL database service.
3. Set backend variables:
   - `JDBC_DATABASE_URL=jdbc:postgresql://${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}`
   - `DB_USERNAME=${{Postgres.PGUSER}}`
   - `DB_PASSWORD=${{Postgres.PGPASSWORD}}`
   - `JWT_SECRET=<random secret>`
   - `CORS_ALLOWED_ORIGINS=https://<your-frontend-domain>`
   - `UPLOAD_DIR=/data/user-images`
4. Attach a volume mounted at `/data` so uploaded profile pictures persist across redeploys.
5. Generate a public domain under **Settings → Networking**.

### Web frontend (Vercel)

The repository includes `vercel.json` (at the root and in `web/`) with an SPA rewrite so client-side routes work on direct visits and refresh.

1. Import the repository into Vercel.
2. Set the Root Directory to `web` (or configure the build command at the repository root).
3. Set `VITE_API_URL` to the deployed backend URL for the Production environment.
4. Deploy. The GitHub Actions workflow `.github/workflows/ci-cd.yml` builds the backend and frontend on every push and can deploy to Vercel via the Vercel CLI when the `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` secrets are configured.

Make sure `CORS_ALLOWED_ORIGINS` on the backend matches the exact Vercel origin (including any preview domains you want to allow, e.g. `https://*.vercel.app`).

## Notes

- Uploaded profile images are stored on the local filesystem (`UPLOAD_DIR`). In containers, mount a persistent volume at that path or replace `ImageService` with object storage (S3/Cloudinary).
- The database schema is managed by Hibernate `ddl-auto`; for production workloads consider replacing it with explicit migrations.
- `spring-boot-devtools` is enabled for local development and is excluded from production behavior by Spring Boot.
