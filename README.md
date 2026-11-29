# SesByte — React + Express Platform

Dynamic application library powered by **React (Vite)** + **Express**, automatically discovering your **public and private** GitHub repositories via `sesbyte.config.json` (or `sesbyte.config`).

## Setup

1. **Add your GitHub Personal Access Token** (with `repo` scope so Express can read private repos):
   Edit `server/.env`:
   ```env
   GITHUB_TOKEN=ghp_your_token_here
   GITHUB_USERNAME=MeerAzmaanAli
   PORT=5000
   ```
2. **Add `sesbyte.config.json` (or `sesbyte.config`)** to the root of any GitHub repository you want listed (see `sesbyte.config.example.json`).
   - For private repos, set `"showSource": false` (default for private repos) so your GitHub repo URL stays hidden while Launch/Download links and the README still render.
3. **Run locally**:
   - Development (2 terminals): `npm run dev:server` and `npm run dev:client`
   - Production (single server): `npm run build` then `npm start` → opens on `http://localhost:5000`.
