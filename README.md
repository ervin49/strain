# Strain

Strain is a workout tracker with a web app and a mobile app, backed by a Spring Boot API. You set up your routines, log your sessions and check what you lifted last time.

## What you can do

- Build routines with planned sets, reps and weight, and drag them into the order you want
- Log workouts and browse your history, including total volume
- Pick exercises from a shared library organised by muscle group (admins add new ones)
- Manage your profile, picture and password, or delete your account

## Built with

- **Backend:** Java 21, Spring Boot, Spring Security with JWT, PostgreSQL
- **Web:** React 19, TypeScript, Vite, Bootstrap
- **Mobile:** React Native (Expo), NativeWind

## Running it locally

You need Java 21, Node 22+ and Docker.

```bash
docker compose up -d     # PostgreSQL on port 5432
./gradlew bootRun        # API on http://localhost:8080
```

Web app, on http://localhost:5173:

```bash
cd web
npm install
npm run dev
```

Mobile app:

```bash
cd mobile
npm install
npx expo start
```

The auth cookie is `Secure` and `SameSite=None` by default. For local development over plain HTTP, set `COOKIE_SECURE=false` and `COOKIE_SAME_SITE=Lax`. The other settings have working defaults; see `.env.example` to change them.

Once the API is running, the endpoints are documented at `/swagger-ui.html`.

## Tests

```bash
./gradlew test
```

These are integration tests (Rest Assured + Testcontainers), so Docker has to be running.

## Deployment

The backend is currently hosted on Railway. It has a `Dockerfile` and can run on Railway or any Docker host. Set the database variables, a strong `JWT_SECRET` and `CORS_ALLOWED_ORIGINS`, and mount a volume for `UPLOAD_DIR`, otherwise profile pictures are lost on redeploy.

The web app deploys to Vercel from the `web/` directory, with `VITE_API_URL` pointing to the backend.
