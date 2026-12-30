# CodeEasy — One Idea. Any Language. Simple Code.

> AI-powered, full-stack multi-language code generation for beginners and developers.

[![React](https://img.shields.io/badge/Frontend-React_18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/API-Express-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/Database-MongoDB-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vite](https://img.shields.io/badge/Build-Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/24691a05n8/code-easy)
[![License](https://img.shields.io/badge/license-not_yet_selected-lightgrey)](#license)

CodeEasy turns a natural-language programming problem into beginner-friendly source code in one of 14 languages. It combines a responsive React interface, a secure Express API, MongoDB persistence, and configurable AI providers. Signed-in users can save and reopen generation history; administrators can monitor usage and manage accounts.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Problem, Vision, and Objectives](#problem-vision-and-objectives)
3. [Key Features and Target Users](#key-features-and-target-users)
4. [Use Cases and Business Value](#use-cases-and-business-value)
5. [System Architecture](#system-architecture)
6. [Application Workflow](#application-workflow)
7. [Technology Stack](#technology-stack)
8. [Project Structure](#project-structure)
9. [Frontend Architecture](#frontend-architecture)
10. [Backend Architecture](#backend-architecture)
11. [Database Architecture](#database-architecture)
12. [API Overview](#api-overview)
13. [Authentication and Authorization](#authentication-and-authorization)
14. [State, Storage, and Integrations](#state-storage-and-integrations)
15. [AI and Automation](#ai-and-automation)
16. [Development Setup](#development-setup)
17. [Environment Variables](#environment-variables)
18. [Running, Building, and Deployment](#running-building-and-deployment)
19. [Testing and Quality](#testing-and-quality)
20. [Operations and Security](#operations-and-security)
21. [Coding Standards and Collaboration](#coding-standards-and-collaboration)
22. [Versioning, Branching, and Releases](#versioning-branching-and-releases)
23. [Known Limitations and Roadmap](#known-limitations-and-roadmap)
24. [FAQ and Troubleshooting](#faq-and-troubleshooting)
25. [Changelog](#changelog)
26. [License, Credits, and Contact](#license-credits-and-contact)
27. [Final Project Summary](#final-project-summary)

---

## Project Overview

CodeEasy is a full-stack AI code-generation application. A user describes a program in plain language, selects a target language, and receives structured output containing:

- a short title;
- complete source code;
- a beginner-friendly explanation;
- optional sample input;
- optional sample output;
- a filename and exact file extension.

The application supports anonymous generation and authenticated generation. Authenticated generation is saved to private history. The system also asks a clarification question when the request is ambiguous instead of guessing missing requirements.

### Implemented, Partial, and Planned

| Status | Capability |
| --- | --- |
| Implemented | 14-language generation, clarification responses, CodeMirror output, copy/download/regenerate, language switching, account registration/login/logout, password reset, profile/history, admin dashboard, account management, MongoDB persistence, AI provider selection, rate limits, validation, tests |
| Partially implemented | SMTP delivery is optional; when SMTP is absent, development reset links are printed to the backend console. Embedded MongoDB is development-only fallback behavior. |
| Not implemented in this repository | GitHub Actions CI/CD, automated production migrations, container/Docker deployment, background jobs, email templates beyond password reset, billing/subscriptions, collaborative workspaces, model evaluation framework |
| Planned | CI workflow, stronger observability, end-to-end tests, multi-provider failover, organization/team accounts, saved prompts/templates |

## Problem, Vision, and Objectives

### Problem Statement

Beginners often know what a program should do but struggle to translate the idea into valid syntax. Developers also repeatedly create small starter programs in unfamiliar languages. Generic chat tools can produce inconsistent formats, unsupported languages, or code that is difficult to copy and run.

### Vision

Make natural-language-to-code generation predictable, educational, and language-aware, with an interface designed around the complete learning and developer workflow rather than a raw chat transcript.

### Objectives

- Generate simple, runnable code in a selected language.
- Keep output structured and consistent.
- Ask for clarification when requirements are missing.
- Help users learn through explanations and sample I/O.
- Preserve private history for signed-in users.
- Provide administrators with usage and account controls.
- Keep AI secrets on the backend.
- Support local development and split frontend/backend production deployment.

## Key Features and Target Users

### Key Features

- **14 target languages:** C, C++, Java, Python, JavaScript, C#, PHP, Go, Kotlin, Ruby, Swift, TypeScript, Rust, and SQL.
- **Structured generation:** title, category, code, explanation, sample input/output, filename, and extension.
- **Clarification flow:** ambiguous requests receive a concise question.
- **Editor experience:** syntax-highlighted CodeMirror output, copy, download, regenerate, and inline language switching.
- **Authentication:** registration, login, logout, signed HTTP-only session cookie, password reset, account deletion.
- **Private history:** search/filter/reopen/delete individual generations, clear history, and profile management.
- **Admin dashboard:** KPIs, 14-day trends, popular languages/categories, user search, details, enable/disable, delete.
- **Responsive UI:** dark/light themes, motion with reduced-motion support, mobile layouts, error boundary.
- **Security:** bcrypt cost 12, JWT session revocation, token-version checks, Helmet, CORS allowlist, validation, rate limits.
- **Provider flexibility:** Gemini, OpenAI, Anthropic, OpenAI-compatible endpoints, and automatic provider detection.

### Target Users

| User | Primary Need |
| --- | --- |
| Beginner programmers | Understand syntax and see a simple working example |
| Students | Generate study examples and compare language implementations |
| Self-taught developers | Quickly scaffold small programs in a new language |
| Instructors | Produce examples and explain logic |
| Product/engineering teams | Evaluate an AI code-generation product architecture |
| Open-source contributors | Extend languages, providers, UI, tests, or documentation |
| Administrators | Monitor activity and manage user accounts |

### Use Cases

- Create a C++ sorting example from a plain-language request.
- Generate a Python script, copy it, and download it with `.py`.
- Ask for a “calculator” without specifying operations; receive a clarification question.
- Sign in, generate code, and reopen it from private history.
- Reset a forgotten password through an emailed link.
- Administer disabled accounts and inspect generation analytics.

### Business Value

CodeEasy can reduce the time needed to create simple starter programs, improve learning through explanations, and provide a foundation for a commercial developer-product platform. The repository demonstrates an end-to-end SaaS-style architecture suitable for product validation, internal developer tooling, education, or open-source extension.

## System Architecture

### High-Level Architecture

```mermaid
flowchart LR
  U[Browser User] --> F[React + Vite Frontend]
  F -->|HTTPS / JSON / credentials include| A[Express API]
  A -->|Mongoose| D[(MongoDB)]
  A -->|Provider API| AI[Gemini / OpenAI / Anthropic / Compatible]
  A -->|SMTP| E[Email Provider]
  A -->|Signed HTTP-only cookie| F
  subgraph Frontend Hosting
    F
  end
  subgraph Backend Hosting
    A
  end
```

The frontend is a single-page application. It communicates with `/api` through a shared API client. In local development, Vite proxies `/api` to `http://127.0.0.1:5000`. In production, `VITE_API_URL` points to the deployed backend including `/api`.

The Express backend owns authentication, validation, rate limiting, AI-provider resolution, MongoDB access, password reset delivery, history, and admin operations. The frontend never receives AI API keys.

### Application Workflow

```mermaid
sequenceDiagram
  participant User
  participant UI
  participant API
  participant AI
  participant DB
  User->>UI: Enter problem + select language
  UI->>API: POST /api/generate
  API->>API: Validate input, apply rate limit
  API->>AI: Structured generation request
  AI-->>API: JSON generated or clarification
  API->>API: Validate language/category/code
  alt Authenticated user
    API->>DB: Save generation and increment counter
  end
  API-->>UI: Structured generation response
  UI-->>User: Render editor, explanation, I/O
```

### End-to-End User Flow

1. Visit the home page or generator.
2. Enter a natural-language problem and choose a language.
3. Submit; the API validates and applies rate limits.
4. The AI provider returns structured JSON.
5. The backend validates the response and strict language match.
6. Anonymous runs return immediately; authenticated runs are saved.
7. The UI renders code, explanation, sample I/O, and actions.
8. Copy/download/regenerate/switch language may be used.
9. Signed-in users can reopen saved output from Profile history.

## Technology Stack

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Frontend | React 18, TypeScript, Vite 6 | SPA, routing, components, forms |
| Styling/UI | Tailwind CSS 4, Framer Motion, Lucide | Responsive theme and animations |
| Editor | CodeMirror 6, @uiw/react-codemirror | Syntax-highlighted output |
| Charts | Recharts | Admin analytics |
| Backend | Node.js, Express 4, TypeScript | REST API, middleware, business logic |
| Database | MongoDB, Mongoose 8 | Persistence and schemas |
| Auth | bcryptjs, JSON Web Tokens, cookies | Password hashing and session revocation |
| Validation | Zod | Request and AI response schemas |
| Security | Helmet, CORS, express-rate-limit | Headers, origin control, abuse protection |
| AI | Gemini/OpenAI/Anthropic/OpenAI-compatible HTTP APIs | Code generation |
| Email | Nodemailer | Password reset delivery |
| Tests | Vitest, Testing Library, Supertest, mongodb-memory-server | Unit/integration/API/UI tests |
| Deployment | Render Blueprint, Vercel configuration | Split backend/frontend hosting |

## Project Structure

```text
code easy/
├── README.md                 # Single source of truth
├── package.json              # Root convenience scripts
├── .env.example              # Environment template
├── .gitignore                # Secrets/build/dependency exclusions
├── render.yaml               # Render backend blueprint
├── backend/
│   ├── package.json          # Backend dependencies/scripts
│   ├── tsconfig.json         # TypeScript build settings
│   ├── vitest.config.ts      # Test configuration
│   ├── eslint.config.js      # Backend lint rules
│   ├── src/
│   │   ├── app.ts            # Express middleware/routes
│   │   ├── server.ts         # Bootstrap and graceful shutdown
│   │   ├── config/           # Environment, database, languages
│   │   ├── controllers/      # HTTP request logic
│   │   ├── middleware/       # Auth, errors, rate limits
│   │   ├── models/           # User and CodeGeneration schemas
│   │   ├── routes/           # REST route definitions
│   │   ├── scripts/          # Admin seed script
│   │   ├── services/         # AI and email integrations
│   │   └── utils/            # Errors, tokens, validation
│   └── tests/                # Backend unit/API/security tests
├── frontend/
│   ├── package.json          # Frontend dependencies/scripts
│   ├── vite.config.ts        # Vite proxy/build/test
│   ├── vercel.json           # SPA rewrites/security headers
│   ├── index.html            # HTML entry
│   └── src/
│       ├── App.tsx           # Router/providers
│       ├── components/       # Reusable UI/editor/navigation
│       ├── context/          # Auth and theme state
│       ├── lib/              # API client/language metadata
│       ├── pages/            # Route-level screens
│       ├── test/             # Vitest/Testing Library setup
│       └── types/            # Shared frontend interfaces
└── database/
    └── README.md             # MongoDB schema/index documentation
```

### Major Folder Responsibilities

| Path | Responsibility |
| --- | --- |
| `backend/src/config` | Environment parsing, database connection/fallback, supported languages/categories |
| `backend/src/controllers` | Auth, user, generation, and admin business endpoints |
| `backend/src/middleware` | Session auth, authorization, errors, rate limits |
| `backend/src/models` | MongoDB collections and indexes |
| `backend/src/routes` | Route-to-controller mapping |
| `backend/src/services` | AI provider resolution/calls and Nodemailer |
| `backend/src/utils` | Validation, JWT/reset tokens, error helpers |
| `frontend/src/components` | Reusable UI and generator/editor components |
| `frontend/src/context` | Authentication and theme providers |
| `frontend/src/lib` | API client and language/editor metadata |
| `frontend/src/pages` | Route-level views |
| `frontend/src/test` | Frontend test setup/cases |
| `database` | Database schema documentation |

### Important Files

| File | Purpose |
| --- | --- |
| `package.json` | Root scripts for development, build, lint, typecheck, test, and admin seeding |
| `render.yaml` | Render web service configuration for backend |
| `frontend/vercel.json` | Vercel SPA rewrite and security headers |
| `backend/src/app.ts` | Helmet, CORS, parsers, limiter, health, routes, error handling |
| `backend/src/server.ts` | Database bootstrap, HTTP listen, graceful shutdown |
| `backend/src/config/env.ts` | Typed environment values and production JWT validation |
| `backend/src/config/database.ts` | Atlas/local/embedded MongoDB connection behavior |
| `backend/src/services/aiService.ts` | Provider resolution, prompts, API calls, parsing/retry |
| `frontend/src/lib/api.ts` | Shared fetch client, credentials, errors |
| `frontend/src/context/AuthContext.tsx` | Session refresh/login/register/logout state |
| `frontend/src/App.tsx` | Providers, routing, animated route transitions |
| `frontend/src/components/CodeGeneratorWidget.tsx` | Main generation workflow |
| `frontend/src/components/CodeEditorPanel.tsx` | Editor/output actions |
| `frontend/src/pages/AdminDashboardPage.tsx` | Analytics/user administration |
| `frontend/src/pages/ProfilePage.tsx` | Profile/history management |

## Frontend Architecture

The frontend is a React 18 SPA built with Vite. `App.tsx` installs error boundary, reduced-motion configuration, theme, auth, browser router, navigation, animated route outlet, and footer. Routes include home, generator, languages, about, privacy, login, register, forgot/reset password, protected profile, protected admin dashboard, and not-found.

`AuthContext` refreshes `/auth/me` on startup and exposes login/register/logout/refresh/set user. `ProtectedRoute` redirects unauthenticated users and blocks non-admin users from `/admin`. `ThemeContext` manages light/dark preference.

The generator widget owns prompt/language/request state and calls `/api/generate`. The editor panel renders CodeMirror extensions selected by language and provides copy, download, regenerate, language switching, and clarification UI. `lib/api.ts` centralizes JSON parsing and friendly network/API errors. `lib/languages.ts` contains language metadata, examples, extensions, and editor mappings.

## Backend Architecture

The backend is Express 4 with TypeScript ESM. `server.ts` connects MongoDB, creates the app, listens, and handles SIGINT/SIGTERM. `app.ts` installs Helmet, CORS, JSON/urlencoded parsers, cookie parsing, global rate limit, health endpoint, route mounts, not-found, and error handling.

Controllers implement HTTP behavior. Routes map endpoints to middleware/controllers. Middleware verifies cookies or Bearer tokens, checks account status/token version, and enforces admin role. Services own AI and email integration. Models define MongoDB schemas. Utilities own validation, tokens, and errors.

### Backend Request Layers

```mermaid
flowchart TD
  R[HTTP Request] --> M[Helmet / CORS / Parsers / Cookies]
  M --> L[Rate Limiter]
  L --> A[Auth / Admin Middleware]
  A --> V[Zod Validation]
  V --> C[Controller]
  C --> S[Service / Model]
  S --> X[JSON Response]
  C --> E[Central Error Handler]
```

## Database Architecture

MongoDB is the persistence layer. Mongoose schemas are in `backend/src/models`.

### `users`

Stores full name, lowercase unique email, bcrypt hash, role, status, generation count, last login, token version, reset token hash/expires, and timestamps. Password/reset fields are excluded from normal selection and JSON.

### `codegenerations`

Stores `userId` or `null`, original prompt, language, title, category, code, explanation, sample I/O, provider, and timestamps. Authenticated generations are linked to users. Anonymous generations are still saved with `userId: null` if MongoDB is connected, but they are not exposed through private history.

Indexes support unique email, user history ordering, language/category analytics, and recent records. `database/README.md` contains detailed schema documentation.

### Connection Behavior

- `MONGODB_URI` explicit: connect to that URI.
- No URI: attempt local MongoDB at `127.0.0.1:27017`.
- Local unavailable: development may start an embedded persistent MongoDB server under the local app data/temp directory.
- Tests use `mongodb-memory-server` or isolated test setup.
- Production should use MongoDB Atlas or another managed MongoDB deployment.

## API Overview

All API routes are under `/api`.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | Database/AI configuration health |
| POST | `/api/auth/register` | Public | Create account and set session cookie |
| POST | `/api/auth/login` | Public | Authenticate and set cookie |
| POST | `/api/auth/logout` | Optional | Revoke current token version and clear cookie |
| GET | `/api/auth/me` | Required | Current user |
| POST | `/api/auth/forgot-password` | Public | Request reset link |
| POST | `/api/auth/reset-password` | Public | Reset password using token |
| GET | `/api/generate/meta` | Public | AI configured + supported languages |
| POST | `/api/generate` | Optional | Generate code or clarification |
| GET | `/api/users/profile` | Required | Profile |
| PATCH | `/api/users/profile` | Required | Update profile |
| POST | `/api/users/change-password` | Required | Change password/revoke sessions |
| DELETE | `/api/users/account` | Required | Permanently delete account/history |
| GET | `/api/users/history` | Required | Paginated private history |
| GET | `/api/users/history/:id` | Required | One history item |
| DELETE | `/api/users/history/:id` | Required | Delete one history item |
| DELETE | `/api/users/history` | Required | Clear history |
| GET | `/api/admin/stats` | Admin | KPI/trends/popular analytics |
| GET | `/api/admin/users` | Admin | Search/paginate users |
| GET | `/api/admin/users/:id` | Admin | User details/activity |
| PATCH | `/api/admin/users/:id/status` | Admin | Enable/disable account |
| DELETE | `/api/admin/users/:id` | Admin | Delete user/history |

The API uses JSON responses and centralized error shape: `error`, `code`, optional `details`. Validation failures are HTTP 400. Authentication failures are 401/403. Rate limits return 429.

## Authentication and Authorization

Passwords are hashed with bcryptjs cost 12. Registration never accepts an admin role. The seed script is the supported way to create/update the first admin.

Login/register issue a signed JWT stored in an HTTP-only cookie. The middleware accepts that cookie or a Bearer token. JWT payload contains user ID, role, and token version. Every authenticated request loads the current user and verifies status and token version.

Logout increments token version and clears the cookie. Password reset/change increments token version, revoking old sessions. Admin disable also increments token version. Reset tokens are random, SHA-256 hashed in MongoDB, and expire after one hour.

Frontend route protection is UX; backend middleware is the real authorization boundary. Admin endpoints require `requireAuth` plus `requireAdmin`.

## State, Storage, and Integrations

### State Management

Frontend state is intentionally local: React context handles auth/theme, component state handles forms/generator/editor, and browser routing handles navigation. There is no Redux/Zustand store. Server state is fetched through `apiRequest`.

### Storage Strategy

- MongoDB: users, generations, reset hashes, counters.
- Browser cookie: HTTP-only signed session.
- Browser local/session storage: not used for authentication.
- Frontend build: static files on Vercel or another static host.
- Generated code: returned by API and optionally saved to MongoDB.

### Third-Party Services

- MongoDB Atlas/local MongoDB.
- Gemini, OpenAI, Anthropic, or OpenAI-compatible endpoint.
- SMTP provider for password reset.
- Render for backend.
- Vercel for frontend.

## AI and Automation

`aiService.ts` resolves provider configuration:

- explicit `AI_PROVIDER=gemini|openai|openai_compatible|anthropic`;
- `AI_PROVIDER=auto` detects configured keys;
- generic `AI_API_KEY` plus `AI_BASE_URL` supports compatible endpoints;
- generic key without base URL falls back to Gemini.

The system prompt requires a single JSON object. Generated responses must contain a strict language match and a valid category. Wrong-language responses trigger one retry. Invalid JSON/upstream errors map to explicit API errors. Clarification responses ask for missing details.

AI provider keys remain backend-only. The frontend receives only generated output and configuration metadata.

## Development Setup

### Prerequisites

- Node.js 20+ (Node 22 tested in the existing README)
- npm
- MongoDB Atlas/local MongoDB, or development embedded MongoDB fallback
- AI key for Gemini, OpenAI, Anthropic, or compatible endpoint
- Optional SMTP account

### Installation

```bash
git clone https://github.com/24691a05n8/code-easy.git
cd code-easy
npm install --prefix backend
npm install --prefix frontend
```

Copy the environment template:

```bash
copy .env.example backend\.env
copy .env.example frontend\.env
```

On macOS/Linux use `cp` instead of `copy`. Fill backend values. Frontend `.env` only needs `VITE_API_URL=` for local proxy use.

### Seed Admin

Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env`, then:

```bash
npm run seed:admin
```

The script creates or updates the account as `role: admin`; public registration cannot create admins.

## Environment Variables

The backend loads `backend/.env` and root `.env` behavior through `dotenv`. `.env.example` is the authoritative template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `test`, or `production` |
| `PORT` | No | Backend port; default 5000 |
| `CORS_ORIGIN` | Production | Comma-separated allowed frontend origins |
| `TRUST_PROXY` | Production | Proxy hop count; default 1 |
| `MONGODB_URI` | Production | MongoDB connection string |
| `JWT_SECRET` | Production | 32+ character signing secret |
| `JWT_EXPIRES_IN` | No | JWT lifetime; default 7d |
| `COOKIE_NAME` | No | Session cookie name |
| `COOKIE_SECURE` | Production | HTTPS-only cookie |
| `COOKIE_SAMESITE` | Production | `lax`, `strict`, or `none` |
| `AI_PROVIDER` | No | `auto`, `gemini`, `openai`, `anthropic`, `openai_compatible` |
| `AI_API_KEY` | Conditional | Generic provider key |
| `GEMINI_API_KEY` | Conditional | Gemini key |
| `OPENAI_API_KEY` | Conditional | OpenAI/compatible key |
| `ANTHROPIC_API_KEY` | Conditional | Anthropic key |
| `AI_MODEL` | No | Provider model override |
| `AI_BASE_URL` | Compatible | OpenAI-compatible endpoint/base URL |
| `AI_TIMEOUT_MS` | No | AI request timeout; default 30000 |
| `SMTP_HOST/PORT/SECURE/USER/PASS/FROM` | No | Password reset email delivery |
| `APP_URL` | Production | Frontend reset-link base URL |
| `RATE_LIMIT_WINDOW_MS` | No | Limiter window; default 15 minutes |
| `RATE_LIMIT_MAX_REQUESTS` | No | Global API limit; default 150 |
| `AUTH_RATE_LIMIT_MAX` | No | Auth endpoint limit; default 20 |
| `GENERATE_RATE_LIMIT_MAX` | No | Generation limit; default 30 |
| `ADMIN_NAME/EMAIL/PASSWORD` | Seed only | Initial admin seed |
| `VITE_API_URL` | Production | Backend URL including `/api`; empty uses Vite proxy |

Never commit real secrets. `.gitignore` excludes `.env`, frontend/backend env files, node_modules, dist, coverage, logs, and local database data.

## Running, Building, and Deployment

### Development

In two terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: `http://localhost:5173`. Backend: `http://localhost:5000`. Vite proxies `/api`.

### Production Build

```bash
npm run build
```

This builds backend TypeScript to `backend/dist` and frontend TypeScript/Vite assets to `frontend/dist`.

### Render Backend

`render.yaml` defines a free Node web service with `rootDir: backend`, `npm ci && npm run build`, `npm start`, and `/api/health`. Set MongoDB, JWT, CORS, APP_URL, AI provider/key, SMTP, and cookie variables in Render.

### Vercel Frontend

Set Root Directory to `frontend`, Framework Preset Vite, Build `npm run build`, Output `dist`. Set `VITE_API_URL=https://<render-service>.onrender.com/api`. `vercel.json` rewrites SPA routes and adds security headers.

### Post-Deployment Check

1. Open `/api/health`; database should be `connected`.
2. Confirm `aiConfigured` is true.
3. Register/login.
4. Generate code in multiple languages.
5. Test copy/download/history.
6. Test forgot-password reset.
7. Sign in as admin and verify dashboard.

## Testing and Quality

### Test Strategy

- Backend unit tests: AI payload parsing/provider calls/error mapping.
- Backend security/validation: language aliases, filenames, strong passwords, token behavior, route protection, malformed JSON, headers.
- Frontend tests: homepage, examples, 14 languages, login/register validation, clarification, generated panel, backend error handling.
- API tests: Supertest against Express.
- Database tests: mongodb-memory-server where configured.

Run:

```bash
npm run test
npm run typecheck
npm run lint
npm run build
```

Targeted tests:

```bash
npm run test:backend
npm run test:frontend
```

No GitHub Actions workflow currently exists in the repository. CI/CD is a roadmap item. Production deployment should add a workflow that runs install/typecheck/lint/test/build before Render/Vercel deployment.

## Operations and Security

### Logging and Monitoring

Current logging is console-based: startup, database connection, AI errors, seed status, and shutdown. Production should add structured logs, request IDs, error reporting, uptime checks, and alerting. `/api/health` reports database and AI configuration status.

### Security Considerations

- Keep AI/JWT/SMTP/MongoDB secrets backend-only.
- Use strong production `JWT_SECRET`.
- Set `COOKIE_SECURE=true` and `COOKIE_SAMESITE=none` for cross-site Vercel/Render cookies.
- Restrict `CORS_ORIGIN` to exact production origins.
- Use MongoDB network restrictions and least-privilege database users.
- Keep public registration role fixed to `user`.
- Seed/update admins through a controlled script.
- Validate all requests and AI payloads.
- Apply rate limits and consider Redis/shared limiter for multi-instance deployments.
- Review generated code before execution; AI output may be incorrect or unsafe.
- Use HTTPS and security headers.
- Rotate provider/API credentials if exposed.

### Performance

Frontend build uses manual chunks for React, motion, charts, and editor. Vite builds static assets. Backend uses MongoDB indexes and Promise.all for admin aggregates. AI calls may dominate latency; timeout is configurable. For scale, add caching, provider failover, queue/background processing, CDN, and shared rate-limit storage.

### Debugging Tips

- Check `/api/health`.
- Confirm `VITE_API_URL` and Vite proxy.
- Confirm backend `.env` location and variable spelling.
- Use browser Network tab for credentials/CORS.
- For cross-site cookies, verify Secure/SameSite and HTTPS.
- For AI errors, verify provider key/model/base URL.
- For MongoDB errors, verify URI/network allowlist/database user.
- For reset email, SMTP absence intentionally prints a development reset link.

## Coding Standards and Collaboration

- TypeScript strictness is enforced by project tsconfigs.
- Backend uses ESM `.js` imports in source for compiled Node ESM.
- Frontend uses React function components and hooks.
- Components/pages use descriptive PascalCase names.
- API errors use `AppError`/central error handling.
- Zod schemas validate request payloads.
- Keep AI keys server-only.
- Keep public role assignment fixed to `user`.
- Use existing lint/typecheck/test commands.
- Avoid committing `.env`, node_modules, dist, coverage, logs, or local database data.

### Contribution Guidelines

1. Fork the repository and create a focused branch.
2. Keep changes surgical and document behavior changes.
3. Run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build`.
4. Add tests for new behavior or bug fixes.
5. Open a pull request with problem, solution, test evidence, and screenshots for UI changes.
6. Do not commit secrets or generated dependencies/build outputs.

### Branching Strategy

The repository currently has no documented branch policy. Recommended:

- `main`: production-ready.
- `develop`: optional integration branch.
- `feature/<topic>`, `fix/<topic>`, `docs/<topic>`: short-lived work branches.
- Pull requests to `main` require CI and review.

### Versioning and Releases

The package version is `1.0.0`. Recommended semantic versioning:

- MAJOR: incompatible API/behavior changes.
- MINOR: backward-compatible features.
- PATCH: backward-compatible fixes.

Release process: update changelog/version, run full validation, tag `vX.Y.Z`, create GitHub Release, deploy backend/frontend, smoke-test, and record rollback.

## Known Limitations and Roadmap

### Known Limitations

- AI output correctness is not guaranteed and generated code should be reviewed.
- Provider/API availability and quotas affect generation.
- Anonymous generation is persisted with `userId: null` only when MongoDB is connected, but anonymous history is not available.
- Rate limiting is in-memory; multi-instance deployments need shared storage.
- SMTP is optional; production reset email requires SMTP configuration.
- Embedded MongoDB fallback is development convenience, not production storage.
- No GitHub Actions workflow is present.
- No LICENSE file is present.
- No container/Docker configuration is present.
- No automated browser/E2E suite is present.
- Admin analytics are database aggregates, not a dedicated analytics warehouse.

### Future Roadmap

- Add GitHub Actions CI and deployment checks.
- Add end-to-end Playwright tests.
- Add structured logging/APM and alerts.
- Add provider failover and response quality evaluation.
- Add prompt templates, saved snippets, and language comparison.
- Add organization/team accounts and role-based permissions.
- Add Docker/devcontainer setup.
- Add OpenAPI specification and generated SDK.
- Add optional background generation queue.
- Add a clear open-source license.

## FAQ and Troubleshooting

### FAQ

**Does CodeEasy execute generated code?**  
No. It generates, displays, copies, and downloads source code. Execution is the user's responsibility.

**Can anonymous users generate code?**  
Yes. Anonymous generations may be saved as `userId: null` when MongoDB is connected, but private history requires authentication.

**Can I use a local AI model?**  
Use `AI_PROVIDER=openai_compatible`, `AI_API_KEY`, `AI_BASE_URL`, and `AI_MODEL` if the local endpoint implements an OpenAI-compatible API.

**Why is reset email not delivered?**  
SMTP variables are absent or incomplete. Development prints the reset link to console; production should configure SMTP.

**Can public registration create an admin?**  
No. The backend forces `role: user`. Use the seed script with controlled environment variables.

### Troubleshooting

| Symptom | Check |
| --- | --- |
| Frontend cannot reach backend | `VITE_API_URL`, Vite proxy, backend port/process |
| CORS error | Exact frontend origin in `CORS_ORIGIN` |
| Cookie missing after login | HTTPS, Secure/SameSite, credentials include, CORS |
| `/api/health` database disconnected | `MONGODB_URI`, network allowlist, credentials |
| AI not configured | Provider key, `AI_PROVIDER`, generic key/base URL |
| Wrong-language response | Provider model behavior; backend retries once |
| Reset link absent | SMTP variables; development console |
| TypeScript build fails | Run targeted typecheck and inspect source/import paths |
| Admin denied | Account role must be `admin`; use seed script |

## Changelog

### Template

```markdown
## [X.Y.Z] - YYYY-MM-DD
### Added
- ...
### Changed
- ...
### Fixed
- ...
### Security
- ...
```

Current repository version: `1.0.0`. No historical changelog file exists; this README documents the current implementation.

## License, Credits, and Contact

### License

No `LICENSE` file or explicit license has been selected in this repository. Until one is added, the default copyright position is that all rights are reserved by the repository owner. Contributors should not assume an open-source license grants reuse rights.

### Credits and Acknowledgements

- React, Vite, TypeScript, Tailwind CSS, Framer Motion, CodeMirror, Recharts, Lucide.
- Node.js, Express, Mongoose, MongoDB, Zod, bcryptjs, JSON Web Tokens, Helmet, CORS, express-rate-limit, Nodemailer.
- Gemini, OpenAI, Anthropic, and OpenAI-compatible providers.
- Vitest, Testing Library, Supertest, mongodb-memory-server.

### Contact

- GitHub repository: https://github.com/24691a05n8/code-easy
- GitHub account: https://github.com/24691a05n8
- Support/questions: open a GitHub Issue on the repository.
- No public email address is currently documented.

## Final Project Summary

CodeEasy is a production-oriented full-stack AI code-generation platform. It combines a React/Vite interface, Express/TypeScript API, MongoDB persistence, secure cookie authentication, configurable AI providers, private history, password reset, and an admin dashboard. The repository is suitable for local development and split Render/Vercel deployment, but production release should first add an explicit license, GitHub Actions CI, production secrets/monitoring, and a documented rollback/incident process.
