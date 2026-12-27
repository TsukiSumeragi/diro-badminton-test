# AGENTS.md

## Project snapshot
- **App:** DIRO Badminton Court Booking (court reservation demo with mock payment confirmation)
- **Stack:** 
  - Frontend: Next.js 16 (App Router), React 19, Tailwind CSS v4, lucide-react
  - Backend: Go 1.25, Fiber v2 (simple REST API for slots + booking)
- **Package manager:** npm in `frontend/` (`package-lock.json` present)

## Structure
- `frontend/src/app/` — Next.js app router (`layout.js`, `page.js`, `globals.css`)
- `frontend/public/` — static court images/assets
- `backend/` — Go Fiber API (`main.go`, `go.mod`)
- `vercel.json` — deployment/routing config

## Working rules
- **Do not break core behavior:** slot loading (`/api/slots`), booking submission (`/api/book`), date/time/court selection flow, and success confirmation state must keep working.
- **Do not remove working features.** Refactor conservatively.
- **No new dependencies** unless absolutely required; prefer existing packages/utilities.
- Keep frontend as JS (existing style) unless a change clearly requires TS; follow existing Next/React patterns.
- Preserve API contract and env-based `NEXT_PUBLIC_API_URL` behavior.
- Keep changes focused: UI polish/copy/responsiveness over logic changes.

## Validation
- Frontend lint: `cd frontend && npm run lint`
- Frontend build: `cd frontend && npm run build`
- Backend (optional sanity): `cd backend && go vet ./...` (only if Go toolchain available)
