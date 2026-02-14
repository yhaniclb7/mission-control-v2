# Mission Control v2

Comprehensive Mission Control dashboard for OpenClaw AI agents built with Next.js 15, TypeScript, Tailwind CSS, shadcn-style UI components, JSON storage, and WebSocket live activity streaming.

## Features

- Dashboard Overview
  - Active agents count
  - Running sessions count
  - Recent activity feed
  - System health panel
- Agent Management
  - List agents with online/offline/busy status
  - Create/edit status/delete agents
  - Capabilities display
- Task Management (Kanban)
  - Todo / In Progress / Done columns
  - Task assignment to agents
  - Priority levels
  - Due dates and reminders
- Session Monitoring
  - Live session list with status
  - Session log viewer
  - Kill/restart actions
  - Session history from persisted records
- Cron Job Management
  - List cron jobs
  - Enable/disable jobs
  - Manual run and run history
  - Create jobs
- Activity Feed
  - Real-time updates through WebSocket
  - Agent/task/session/cron/system events
- Orchestration
  - Multi-agent squad visibility panel

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- shadcn-compatible component patterns
- WebSocket (`ws`)
- JSON file storage (`data/*.json`)

## Project Structure

- `src/app/` - pages and API routes
- `src/components/` - dashboard + UI components
- `src/lib/` - config, storage, services, websocket server
- `src/types/` - shared TypeScript models
- `data/` - JSON data store
- `openclaw.config.json` - OpenClaw integration config

## Setup

1. Install dependencies

```bash
npm install
```

2. Start Next.js app + WebSocket server in parallel

```bash
npm run dev:all
```

Or run separately:

```bash
npm run dev
npm run dev:ws
```

3. Open the dashboard

- http://localhost:3000

## API Endpoints

- `GET /api/overview`
- `GET/POST/PATCH/DELETE /api/agents`
- `GET/POST/PATCH/DELETE /api/tasks`
- `GET/POST/PATCH /api/sessions`
- `GET/POST/PATCH /api/cron-jobs`
- `GET /api/activity`
- `GET/PATCH /api/system-health`
- `GET /api/ws/events` (WS usage hint)

## Real-Time Notes

- WebSocket server runs on `ws://localhost:8790`
- API mutations broadcast activity events to the WS server via `POST /broadcast`

## OpenClaw Integration

Configuration is in `openclaw.config.json`:

- API base URL
- WebSocket base URL
- Data source file paths for agents, sessions, tasks, and cron jobs

## Build

```bash
npm run typecheck
npm run build
```
