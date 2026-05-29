# Project Technical Overview

## Purpose

This project is a multiplayer 3D city game built on a local filesystem metaphor: a selected folder becomes the city root, immediate subfolders become buildings, nested subfolders become floors, and files become rooms. Players sign in with a name, join or create rooms, and drive cars together in real time while interacting with building/floor management UI.

## High-Level Architecture

- Frontend: Vite + React + TypeScript + Tailwind CSS
- 3D rendering: Three.js via `@react-three/fiber` and `@react-three/drei`
- Backend: Express + Socket.IO for multiplayer state and session handling
- Storage: browser File System Access API for local folder contents + Supabase/PostgreSQL support for user/session persistence and admin workflows
- Deployment: client served by Vite in development, backend via Node/Express with environment-based CORS and API base URL

## Key Features

- Session-based login with auto-generated user ID and car color
- Create or join multiplayer rooms via 6-character room codes
- Realtime car movement sync across players
- Local folder structure appears as a city of buildings/floors/rooms
- Proximity-based UI interactions for buildings and player names
- Role-based permissions: `public`, `admin`, `superadmin`
- Admin request workflow for building assignment, building creation, and floor management
- Backend API endpoints for session, rooms, buildings, floors, and admin requests

## Folder Structure

- `src/`
  - `api/` — client-side API fetch helpers
  - `auth/` — authentication session management context and types
  - `context/` — app context for root folder and error management
  - `game/` — 3D scene, car logic, camera, world layout, and game canvas
  - `multiplayer/` — Socket.IO client provider and multiplayer state
  - `ui/` — React UI screens and modals
  - `fs/` — local filesystem helpers using File System Access API

- `server/`
  - `index.ts` — Express server, API routes, Socket.IO integration
  - `RoomManager.ts` — in-memory room and player state management
  - `session.ts` — session creation, retrieval, rate limiting, and DB support
  - `admin.ts` — admin-related helpers and request handling
  - `db.ts` — Supabase client helper and database guard
  - `types.ts` — shared server type definitions

- `public/` — static assets and 3D models
- `dist-server/` — compiled server output for production builds

## Important Files

- `README.md` — user-facing project description and quick start
- `PROJECT_OVERVIEW.md` — this file
- `package.json` — dependencies and scripts
- `tsconfig.json`, `tsconfig.server.json`, `tsconfig.app.json` — TypeScript configuration
- `vite.config.ts` — frontend build config
- `server/index.ts` — API routing and socket server
- `src/App.tsx` — application root and UI composition

## Backend API Overview

### Session
- `POST /api/session` — create a new session
- `GET /api/me` — return current session data

### Room management
- `POST /api/rooms` — create a room code
- `POST /api/rooms/join` — join an existing room

### Building management
- `GET /api/buildings` — list buildings and admin assignments
- `POST /api/buildings` — create a building (`superadmin` only)
- `POST /api/buildings/:id/assign` — assign an admin to a building (`superadmin` only)
- `POST /api/buildings/:id/floors` — create a floor inside a building
- `DELETE /api/floors/:id` — delete a floor by ID

### Admin requests
- `GET /api/admin-requests` — list admin requests for current user or `superadmin`
- `POST /api/admin-requests` — submit a new admin request
- `PATCH /api/admin-requests/:id` — resolve a request (`superadmin` only)

## Frontend Flow

- `src/auth/AuthContext.tsx` manages session storage and user login state
- `src/ui/LoginScreen.tsx` shows the sign-in view
- `src/ui/RootPicker.tsx` manages local folder selection and city root handling
- `src/game/GameCanvas.tsx` renders the 3D world and enforces play state
- `src/ui/BuildingModal.tsx` displays building/floor controls
- `src/ui/RequestDialog.tsx` provides admin request submission and review UI

## Roles and Permissions

- `public` — default role for normal players
- `admin` — can manage assigned building floors and local building workflows
- `superadmin` — can create buildings, assign admins, and resolve admin requests

## Deployment Notes

- Local development uses `npm run dev`
- Production build uses `npm run build`
- Server-only build uses `npm run build:server`
- `npm start` runs the server via `tsx server/index.ts`
- Environment variables are read from `.env`
  - `PORT`
  - `CORS_ORIGIN`
  - `VITE_API_URL`
  - `VITE_WS_URL`
  - Supabase variables if using DB persistence

## Dependencies

- Frontend: `react`, `react-dom`, `@react-three/fiber`, `@react-three/drei`, `three`, `lucide-react`
- Backend: `express`, `socket.io`, `cors`, `dotenv`, `@supabase/supabase-js`
- Dev tooling: `typescript`, `vite`, `tsx`, `eslint`, `tailwindcss`, `concurrently`

## Maintenance Guidance

- Keep backend API and frontend API helper methods in sync
- Update `src/auth/types.ts` and `src/api/client.ts` when session fields change
- When adding database-backed features, extend `server/admin.ts` and update routes in `server/index.ts`
- Use the `RequestDialog` component as the central UI for admin workflow interactions

## Notes for Future Agents

- This repository uses a hybrid architecture: local filesystem state is stored in the browser, while multiplayer presence and role-based workflow state is managed by the server
- The server supports a Supabase-backed persistence layer, but the UI still relies on local filesystem access for actual building/floor content
- `PROJECT_OVERVIEW.md` should be the starting point for understanding the current structure, supported APIs, and major workflows without reading every source file
