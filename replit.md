# InternTrack - Weekly Internship Meeting Tracker

## Overview

InternTrack is a web application for tracking weekly internship meetings with a supervisor. Each week has two meetings: a "Week Start" (Monday/Tuesday) and a "Week End" (Thursday/Friday). The app provides a dashboard with week overviews, meeting editors with structured forms (status/progress, Q&A items, tasks, and end-of-week evaluations), data persistence in PostgreSQL, export functionality (clipboard/download), and search across all meetings.

The app is written in Dutch for the end user but the codebase is in English. It's an MVP designed for a 20-week internship period.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Overall Structure
The project follows a monorepo structure with three main directories:
- `client/` — React frontend (SPA)
- `server/` — Express backend (API server)
- `shared/` — Shared types, schemas, and route definitions used by both client and server

### Frontend
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight client-side router)
- **State/Data Fetching**: TanStack React Query for server state management
- **Forms**: React Hook Form with Zod resolvers for validation
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Fonts**: Inter (body) and Outfit (display) via Google Fonts
- **Animations**: Framer Motion for page transitions
- **Icons**: Lucide React
- **Build Tool**: Vite with React plugin

Key pages:
- `Dashboard` (`/`) — Week overview with cards for each week showing Start/End meetings
- `MeetingEditor` (`/meetings/:id`) — Full meeting editor with sections for status, Q&A items, tasks, and evaluation fields

### Backend
- **Framework**: Express 5 (Node.js)
- **Language**: TypeScript, run with `tsx` in development
- **API Pattern**: RESTful JSON API under `/api/` prefix
- **Route Definition**: Shared route contracts in `shared/routes.ts` define paths, input schemas, and response schemas — used by both server handlers and client hooks
- **Build**: esbuild for production server bundle, Vite for client bundle

### Database
- **Database**: PostgreSQL (required via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with `drizzle-zod` for schema-to-validation integration
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with `drizzle-kit push` for schema sync
- **Session Store**: connect-pg-simple (PostgreSQL-backed sessions)

### Data Model
Four main tables:
1. **weeks** — `id`, `weekNumber` (unique), `startDate`, `isCompleted`
2. **meetings** — `id`, `weekId`, `type` (START/END), `date`, `status`, `weeklyPlanSummary`, `reviewSuccess`, `reviewObstacles`, `nextWeekActions`
3. **qaItems** — `id`, `meetingId`, `type` (SUPERVISOR/ME), `question`, `answer`
4. **tasks** — `id`, `meetingId`, `title`, `priority` (low/medium/high), `done`

Relations: Weeks have many Meetings. Meetings have many QA Items and Tasks.

### API Structure
All routes are defined in `shared/routes.ts` with Zod schemas. The server implements them in `server/routes.ts`. Key endpoints:
- `GET/POST /api/weeks` — List and create weeks
- `PUT/DELETE /api/weeks/:id` — Update and delete weeks
- `GET/POST /api/meetings` — Get and create meetings
- `PUT/DELETE /api/meetings/:id` — Update and delete meetings
- `POST /api/qa-items` — Create Q&A items
- `PUT/DELETE /api/qa-items/:id` — Update and delete Q&A items
- `POST /api/tasks` — Create tasks
- `PUT/DELETE /api/tasks/:id` — Update and delete tasks
- `GET /api/search?q=...` — Full-text search across meetings

### Development vs Production
- **Development**: Vite dev server with HMR proxied through Express, uses `@replit/vite-plugin-cartographer` and dev banner
- **Production**: Client built to `dist/public/`, server bundled to `dist/index.cjs` via esbuild, Express serves static files

### Key Design Decisions
1. **Shared route contracts** — Route paths, input schemas, and response types are defined once in `shared/routes.ts` and reused on both client and server, ensuring type safety across the stack.
2. **Drizzle + Zod integration** — `drizzle-zod` generates insert schemas from table definitions, reducing duplication between database schema and validation logic.
3. **Storage interface pattern** — `server/storage.ts` defines an `IStorage` interface with a `DatabaseStorage` implementation, making it possible to swap storage backends.
4. **Component library** — Full shadcn/ui component set is pre-installed for rapid UI development.

## External Dependencies

### Required Services
- **PostgreSQL Database** — Required. Must be provisioned and `DATABASE_URL` environment variable set. Used for all data persistence.

### Key NPM Packages
- `drizzle-orm` + `drizzle-kit` — ORM and migration tooling
- `express` v5 — HTTP server
- `@tanstack/react-query` — Client-side data fetching/caching
- `react-hook-form` + `@hookform/resolvers` — Form handling
- `zod` + `drizzle-zod` — Schema validation
- `date-fns` — Date formatting
- `framer-motion` — Animations
- `wouter` — Client-side routing
- `lucide-react` — Icons
- Full suite of `@radix-ui` primitives for shadcn/ui components

### Replit-Specific Plugins
- `@replit/vite-plugin-runtime-error-modal` — Runtime error overlay
- `@replit/vite-plugin-cartographer` — Dev tooling (dev only)
- `@replit/vite-plugin-dev-banner` — Dev banner (dev only)