# STOP THE BULLYING — MVP

A safety-first, cross-platform (iOS + Android) MVP starter for organizing harassment incidents, profiles, evidence records, and platform-report drafts.

## What works in this MVP

- Email/password registration and login (JWT access tokens).
- User-owned profile organizer (stores profile URLs and notes; no identity scraping).
- Incident log with status and timestamps.
- Evidence register (metadata and an optional reference to an externally stored file).
- Report-draft workflow (creates a draft for the user to review and submit themselves).
- Per-user data isolation, validation, rate limits, security headers, and parameterized SQL.

## Important limitations

This is a development starter, not a production-ready child-safety or evidence-management service.
- It does **not** connect to Facebook, Instagram, TikTok, Snapchat, or X yet. Use official platform APIs and permissions only.
- It does **not** automatically identify people, monitor accounts, contact alleged harassers, mass-report, or submit reports.
- Evidence file uploads are intentionally not enabled in this MVP. The app stores evidence metadata only. Before enabling uploads, add private object storage, malware scanning, strict size/type limits, encryption, retention controls, and signed download URLs.
- Do not use this app as an emergency service. If someone is in immediate danger, contact local emergency services.
- For minors, launch only after a privacy impact assessment, age-appropriate design review, parental/guardian policy review, and applicable legal review.

## Architecture

```text
Expo / React Native (iOS + Android)
          |
          | HTTPS + Bearer JWT
          v
Node.js + Express API
          |
          v
PostgreSQL
```

The app uses a single API origin configured in `mobile/src/config.ts`. The API never trusts a user ID supplied by the client; it derives the account ID from the verified JWT.

## Repository layout

```text
stop-the-bullying-mvp/
  mobile/                  Expo React Native app
  server/                  Express API
    src/
    sql/schema.sql
    .env.example
  SECURITY.md
  PRIVACY.md
  README.md
```

## Prerequisites

- Node.js 20 LTS or newer
- npm
- PostgreSQL 15+
- Expo Go for quick device testing, or Xcode / Android Studio for native builds

## 1. Start PostgreSQL

Create a database and user, for example:

```sql
CREATE USER stb_app WITH PASSWORD 'replace-with-a-long-random-password';
CREATE DATABASE stop_bullying OWNER stb_app;
```

Run the schema:

```bash
cd server
psql "$DATABASE_URL" -f sql/schema.sql
```

## 2. Start the API

```bash
cd server
cp .env.example .env
# Edit .env and set DATABASE_URL and a long random JWT_SECRET (32+ random bytes).
npm install
npm run dev
```

API health check: `GET http://localhost:4000/health`

For a phone on the same Wi-Fi, set `API_BASE_URL` in `mobile/src/config.ts` to your computer's LAN IP, e.g. `http://192.168.1.20:4000`. For physical-device testing, use HTTPS in any shared/staging environment. Do not expose the local development server directly to the public internet.

## 3. Start the mobile app

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go. Update `mobile/src/config.ts` before testing on a physical phone.

## 4. Test the API

Register:

```bash
curl -X POST http://localhost:4000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"correct-horse-battery-staple"}'
```

Login:

```bash
curl -X POST http://localhost:4000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"test@example.com","password":"correct-horse-battery-staple"}'
```

Use the returned `token` as `Authorization: Bearer TOKEN` for `/profiles`, `/incidents`, `/evidence`, and `/reports`.

## MVP API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Sign in |
| GET | `/me` | Current account |
| GET/POST | `/profiles` | List / add a saved profile |
| DELETE | `/profiles/:id` | Remove saved profile |
| GET/POST | `/incidents` | List / create incident |
| PATCH | `/incidents/:id` | Update incident status |
| GET/POST | `/evidence` | List / add evidence metadata |
| GET/POST | `/reports` | List / create report draft |
| PATCH | `/reports/:id` | Update draft status |

## Before public launch

Complete every item in `SECURITY.md` and `PRIVACY.md`, deploy the API behind HTTPS, use managed secrets, configure database backups and recovery tests, add monitoring, conduct an independent penetration test, and complete app-store privacy disclosures.
