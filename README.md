# 3D Directory City

A single-player web game where folders on your computer become a 3D city. Each **subfolder** of your chosen root directory is a **building** on a road map. Drive a car with **arrow keys**, stop near a building (or click it), and manage **floors** (subfolders) and **rooms** (files) in a stacked popup UI.

## Requirements

- **Chrome or Edge** on desktop (File System Access API with read/write)
- Node.js 18+

## Quick start

```bash
npm install
npm run dev
```

Open the URL shown (usually `http://localhost:5173`), click **Choose city folder**, and pick a directory that contains one or more subfolders (each subfolder = one building).

## Controls

| Input | Action |
|-------|--------|
| Arrow keys | Drive (Up/Down forward/back, Left/Right steer) |
| W/A/S/D | Alternative drive keys |
| Click building | Open building popup |
| Stop near building | Auto-open popup (proximity) |

## How it maps to your filesystem

| Game | Disk |
|------|------|
| City root | Folder you pick at startup |
| Building | Immediate subfolder of the root |
| Basement | The building folder itself (UI only) |
| Floor | Subfolder inside a building |
| Room | File inside a floor folder |

Use **Add Floor** in the popup to create a new subfolder. Use **Upload** on a floor to copy files into that folder.

## Tech stack

- [Vite](https://vitejs.dev/) + [React](https://react.dev/) + TypeScript
- [Three.js](https://threejs.org/) via [@react-three/fiber](https://docs.pmnd.rs/react-three-fiber) and [@react-three/drei](https://github.com/pmndrs/drei)
- [Tailwind CSS](https://tailwindcss.com/)
- [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API)
- [idb-keyval](https://github.com/jakearchibald/idb-keyval) — persists the root folder handle between visits

## Limitations

- **Browser:** Firefox and Safari do not support full folder read/write via this API.
- **Security:** The app only accesses the folder you explicitly select; nothing is uploaded to a server.
- **Permissions:** If access is revoked, use **Change folder** or re-grant when prompted.
- **Large folders:** Room lists show up to 50 files per floor.

## Optional 3D assets

Placeholder primitives are used by default. You can add CC0 models under `public/models/` (e.g. from [Kenney](https://kenney.nl/)) and load them with `useGLTF` in the game components.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

## License

MIT — project code. Third-party libraries retain their respective licenses.
