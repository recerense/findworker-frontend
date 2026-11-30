# FindWorker frontend — backend API coverage

This frontend was aligned against the uploaded FastAPI backend archive (`findworker-backend(5).zip`).

## Integrated API routes

The frontend API base URL is `VITE_API_BASE_URL` (default: `http://127.0.0.1:8000/api/v1`).

| Feature | Backend routes | Frontend use |
|---|---|---|
| Authentication | `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all` | Registration, login, current account, session handling |
| OTP | `POST /auth/otp/request`, `POST /auth/otp/verify` | API methods available; delivery depends on backend configuration |
| Service catalog | `GET /catalog/categories` | Home and services directory |
| Worker profile | `POST/GET/PUT/DELETE /worker/profile` | Worker onboarding and dashboard |
| Worker categories | `GET/PUT /worker/categories` | Worker dashboard |
| Worker skills | `GET/PUT /worker/skills` | Worker dashboard |
| Worker availability | `GET/PUT /worker/availability`, `PATCH /worker/availability/status` | Worker dashboard |
| Worker pricing | `GET/PUT /worker/pricing` | Worker dashboard |
| Worker job requests | `GET /worker/requests`, `GET /worker/requests/{id}`, `POST /worker/requests/{id}/apply`, `/accept`, `/reject` | Nearby work and applications |

All routes above are relative to `/api/v1`, except auth is also relative to that same prefix.

## Screens included

The application includes 25 named page components across public, authentication, customer, and worker journeys. Additional route aliases are retained for backward compatibility. It is responsive and keeps the existing Capacitor Android/iOS project configuration.

## Customer API limitations

The uploaded backend currently registers no customer router. It does **not** implement customer endpoints for public worker search, public worker profiles, customer job creation, customer request history, customer addresses, bookings, payments, chat, or reviews.

The corresponding customer screens are intentionally presented as unavailable/informational states. They do not submit fake requests or display fabricated workers. Those features require backend endpoints, authorization rules, request/response schemas, and tests before activation.

## Configuration

Create `.env` from `.env.example` and set:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

For a physical device or Capacitor build, replace `127.0.0.1` with the reachable host/IP of the machine running FastAPI.

## Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Capacitor:

```bash
npm run cap:sync
npm run cap:android
# or
npm run cap:ios
```
