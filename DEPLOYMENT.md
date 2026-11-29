# SesByte Deployment Guide

SesByte is a full-stack platform consisting of:
- **Express Backend** (`server/`): Live-syncs public and private GitHub repositories using your GitHub Personal Access Token (PAT) by reading `sesbyte.config.json` or `sesbyte.config`.
- **React Frontend** (`client/`): Cyber-constructivist poster-style UI built with Vite and React Router.

In production, Express serves the compiled React client (`client/dist`) as static assets alongside the `/api/` endpoints on a single port.

---

## 1. Prerequisites: Environment Variables

Before deploying, ensure you have your GitHub credentials ready:
- `GITHUB_USERNAME`: Your GitHub username (e.g. `MeerAzmaanAli`).
- `GITHUB_TOKEN`: A GitHub Personal Access Token (classic with `repo` scope, or fine-grained with **Read-only Repository Contents and Metadata**).
- `PORT`: Automatically set by hosting providers (defaults to `5000` locally).

> ⚠️ **Important Security Rule**: Never commit `.env` or `server/.env` to GitHub. The `.gitignore` file already excludes all `.env` files. You will input `GITHUB_TOKEN` directly into the hosting platform's Environment Variables dashboard.

---

## 2. Option A: Deploy to Render (Recommended — Free & Easiest)

Render is ideal for full-stack Node.js + React apps because it runs both the Express API and frontend together smoothly.

1. **Push your code to GitHub**:
   ```bash
   cd "d:\Meer Games\SesByte\sesbyte-app"
   git init
   git add .
   git commit -m "Initial SesByte full-stack release"
   git remote add origin https://github.com/MeerAzmaanAli/sesbyte-web.git
   git push -u origin main
   ```

2. **Create a New Web Service on Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com/) and click **New + > Web Service**.
   - Connect your GitHub repository (`sesbyte-web`).
   - Configure the service settings:
     - **Name**: `sesbyte`
     - **Region**: Choose closest to you (e.g. Frankfurt / Singapore / Oregon)
     - **Branch**: `main`
     - **Root Directory**: (Leave blank if repo root is `sesbyte-app`, or set to `sesbyte-app` if you pushed the parent folder)
     - **Runtime**: `Node`
     - **Build Command**:
       ```bash
       npm run install:all && npm run build
       ```
     - **Start Command**:
       ```bash
       npm start
       ```
     - **Instance Type**: `Free`

3. **Set Environment Variables**:
   Under the **Environment** tab, add:
   - `GITHUB_USERNAME` = `MeerAzmaanAli`
   - `GITHUB_TOKEN` = `ghp_yourActualGitHubTokenHere`
   - `NODE_ENV` = `production`

4. Click **Deploy Web Service**.
   - Render will install dependencies, compile the React frontend into `client/dist`, start Express on its allocated port, and give you a live URL (e.g. `https://sesbyte.onrender.com`).

---

## 3. Option B: Deploy to Railway

Railway offers one-click Node.js deployment with zero configuration:

1. Push your repository to GitHub.
2. Go to [railway.app](https://railway.app/) and click **New Project > Deploy from GitHub repo**.
3. Select your repository.
4. Go to **Variables** and add:
   - `GITHUB_USERNAME` = `MeerAzmaanAli`
   - `GITHUB_TOKEN` = `ghp_yourActualGitHubTokenHere`
   - `NODE_ENV` = `production`
5. Under **Settings > Build**:
   - **Build Command**: `npm run install:all && npm run build`
   - **Start Command**: `npm start`
6. Under **Settings > Networking**, click **Generate Domain**. Railway will provide a live HTTPS URL.

---

## 4. Option C: Deploy to Vercel (Multi-Service Project)

SesByte is configured for **Vercel Multi-Service Deployment** (`services` in `vercel.json`):
- `client`: Vite React SPA service (`root: "client"`) serving the web frontend.
- `server`: Express Node.js backend service (`root: "server"`) serving `/api/*` endpoints.

### Steps to Deploy:
1. Import the repository on [vercel.com](https://vercel.com/):
   - If deploying from the root workspace, ensure **Root Directory** is set to `sesbyte-app`.
2. Configure Environment Variables in the Vercel Dashboard:
   - `GITHUB_USERNAME` = `MeerAzmaanAli`
   - `GITHUB_TOKEN` = `ghp_yourActualGitHubTokenHere`
3. Click **Deploy**. Vercel will build both services independently and route requests via top-level rewrites:
   - `/api/(.*)` → `server`
   - `/(.*)` → `client`

### Local Multi-Service Testing:
You can run both services together locally using the Vercel CLI:
```bash
npx vercel dev
```

---

## 5. Adding New Apps After Deployment

You **do not need to redeploy or restart the website** when you publish or update apps!

1. In any repository (public or private) under `MeerAzmaanAli`:
2. Add `sesbyte.config.json` (or `sesbyte.config`) to the root of that repository.
3. Once pushed, SesByte will automatically discover it on the next visit or cache expiration.
4. To force an immediate refresh in production, visit:
   `https://your-domain.com/api/apps?refresh=1`
