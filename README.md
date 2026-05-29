# 3D Directory City

A multiplayer web game where folders on your computer become a 3D city. Each **subfolder** of your chosen root directory is a **building** on a road map. Sign in with your name, share a **room code** with friends, and drive unique cars together while managing **floors** (subfolders) and **rooms** (files) locally.

## Requirements

- **Chrome or Edge** on desktop (File System Access API with read/write)
- Node.js 18+

## Quick start

```bash
npm install
npm run dev
```

This starts both the Vite client (`http://localhost:5173`) and the multiplayer server (`http://localhost:3001`).

### Multiplayer flow

1. **Sign in** — enter your full name (no password). You receive an auto-generated user ID and car color.
2. **Create or join a city**
   - **Create:** pick a local folder → receive a 6-character **room code** to share.
   - **Join:** enter a friend's room code → pick your local folder.
3. **Drive** — arrow keys move **your car only**. Other players' cars appear in real time.
4. **Meet up** — when cars are close, each player's **name and user ID** appear above the car.

## Controls

| Input | Action |
|-------|--------|
| Arrow keys | Drive your car (Up/Down forward/back, Left/Right steer) |
| W/A/S/D | Alternative drive keys |
| Click building | Open building popup |
| Stop near building | Auto-open popup (proximity) |
| Stop near another car | Show player names |

## How it maps to your filesystem

| Game | Disk |
|------|------|
| City root | Folder you pick at startup |
| Building | Immediate subfolder of the root |
| Basement | The building folder itself (UI only) |
| Floor | Subfolder inside a building |
| Room | File inside a floor folder |

Use **Add Floor** in the popup to create a new subfolder. Use **Upload** on a floor to copy files into that folder.

## Multiplayer limitations

- **Room codes** sync car positions and player presence only — files stay on each user's machine via the File System Access API.
- All players in a room should use the **same folder structure** locally for buildings to match.
- Anyone with the room code can join and see player names (no password).
- Each browser tab gets its own session and user ID.

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) and [@react-three/drei](https://github.com/pmndrs/drei)
- [Express](https://expressjs.com/) + [Socket.IO](https://socket.io/) — multiplayer server
- [Tailwind CSS](https://tailwindcss.com/)
- [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)

## Environment variables

Copy [`.env.example`](.env.example) to `.env` for local overrides:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | Multiplayer server port |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed client origin |
| `SUPABASE_URL` | _(empty)_ | Supabase project URL for DB-backed persistence |
| `SUPABASE_SERVICE_ROLE_KEY` | _(empty)_ | Supabase service role key for server database access |
| `VITE_API_URL` | _(empty — uses proxy)_ | API base URL in production |
| `VITE_WS_URL` | _(empty — same origin)_ | WebSocket URL in production |

## Deploy

**Production (single host serving API + static client):**

```bash
npm run build
npm run build:server   # optional compile
npm start              # runs server on PORT
```

Serve the `dist/` folder from Express or a reverse proxy. Set `CORS_ORIGIN` to your public URL. Set `VITE_API_URL` and `VITE_WS_URL` at build time if the API is on a different host.

**Split deploy (e.g. Render + static host):**

- Deploy `server/` as a Node service with `PORT` and `CORS_ORIGIN`.
- Build the client with `VITE_API_URL` and `VITE_WS_URL` pointing to the server.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Client + multiplayer server (development) |
| `npm run dev:client` | Vite only |
| `npm run dev:server` | Socket.IO server only |
| `npm run build` | Production client build |
| `npm run build:server` | Compile server TypeScript |
| `npm start` | Run multiplayer server |
| `npm run preview` | Preview production client |

## License

MIT — project code. Third-party libraries retain their respective licenses.
