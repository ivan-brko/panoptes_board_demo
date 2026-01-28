# Kanban Board

A full-stack Kanban Board application for managing tasks with drag-and-drop functionality.

## Tech Stack

**Frontend:** React 18, Vite, TypeScript, Tailwind CSS, dnd-kit
**Backend:** Hono, Drizzle ORM, better-sqlite3
**Package Manager:** pnpm (workspace monorepo)

## Project Structure

```
packages/
  client/     # React frontend (@kanban/client)
  server/     # Hono API backend (@kanban/server)
  shared/     # Shared TypeScript types (@kanban/shared)
data/         # SQLite database storage
```

## Development Commands

```bash
pnpm install        # Install dependencies
pnpm run dev        # Start both client and server
pnpm run db:generate # Generate Drizzle migrations
pnpm run db:migrate  # Run migrations
pnpm run db:seed     # Seed database with sample data
```

## Development URLs

- Client: http://localhost:5173
- Server: http://localhost:3001

## Key Files

- `packages/client/src/main.tsx` - Client entry point
- `packages/server/src/index.ts` - Server entry point
- `packages/server/src/db/schema.ts` - Database schema (boards, columns, tickets)
- `packages/server/src/routes/` - API route handlers
- `packages/shared/src/types.ts` - Shared TypeScript types
- `packages/client/src/api/client.ts` - API client wrapper

## Database Schema

Three main tables: `boards`, `columns`, and `tickets`. Columns belong to boards, tickets belong to columns. Both use position-based ordering for drag-and-drop.

## Conventions

- TypeScript strict mode enabled
- Shared types between client/server via `@kanban/shared` workspace package
- API client wrapper in `packages/client/src/api/client.ts` for fetch calls
- Node.js >= 20.0.0 required
