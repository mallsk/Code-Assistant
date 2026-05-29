# FarmAssist Plus – Smart Agriculture Advisory System

An AI-powered agriculture advisory platform that helps farmers detect crop diseases, get weather forecasts, predict disease progression, and receive actionable recommendations.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/farm-assist run dev` — run the frontend (port 20461)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, TanStack Query, Recharts, Framer Motion, Tailwind CSS, shadcn/ui, Zustand
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- AI: Google Gemini 2.5 Flash (image analysis / disease detection)
- Weather: OpenWeatherMap API
- Auth: JWT (jsonwebtoken + bcryptjs)
- File uploads: multer
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/db/src/schema/` — Drizzle schema (users.ts, analyses.ts)
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/src/services/` — gemini.service.ts, weather.service.ts, prediction.service.ts
- `artifacts/api-server/src/middlewares/auth.ts` — JWT middleware
- `artifacts/farm-assist/src/` — React frontend
- `artifacts/farm-assist/src/hooks/use-auth.ts` — Zustand auth store (token in localStorage under "farmassist_token")

## Architecture decisions

- Image upload uses raw `fetch` + `FormData` (multipart endpoint excluded from OpenAPI/codegen to avoid File/Blob type issues)
- Weather is fetched server-side at analysis time and stored as a JSON snapshot in the analyses table
- Risk level engine is a pure rule-based function (no AI) for reliability and speed
- JWT stored in localStorage; custom-fetch in api-client-react reads it automatically for all generated hooks
- DB schema uses Drizzle enums for `user_role` and `risk_level`

## Product

- Landing page with feature highlights and CTA
- Register/Login with JWT auth
- Dashboard with stats, charts (severity distribution, monthly analyses, risk distribution), disease alerts, recent analyses
- New Analysis: drag-and-drop image upload → Gemini AI disease detection → weather snapshot → risk prediction → recommendations
- Analysis History: paginated list of past analyses
- Analysis Detail: full view with disease info, symptoms, causes, weather snapshot, risk prediction, recommendations
- Weather page: current conditions + 7-day forecast with charts
- Settings: user profile view

## User preferences

- No emojis in the UI
- Forest green + warm amber color palette (agriculture-inspired)

## Gotchas

- Run `pnpm run typecheck:libs` after adding new schema files before typechecking api-server
- The multipart upload endpoint (`POST /api/analysis/upload`) is NOT in the OpenAPI spec — use raw fetch on the frontend
- Uploaded images served at `/api/analysis/image/:filename` from `artifacts/api-server/uploads/`
- Always re-run codegen after changing `lib/api-spec/openapi.yaml`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
