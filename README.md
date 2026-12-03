# Nursing Studio — Clinical Education & Biomechanics Platform

An interactive nursing education platform for **B.Sc Nursing (4-Yr)**, **GNM (3-Yr Diploma)**, and **ANM (2-Yr Diploma)** students, featuring 3D biomechanical anatomy animations, clinical labs, patient case studies, exam banks, and a MongoDB Atlas-backed authentication & progress API.

---

## Architecture Overview

| Layer | Stack | Port | Dockerfile |
|---|---|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 4 (served via unprivileged Nginx) | `8080` | `Dockerfile.frontend` |
| **Backend** | Node.js 22, Express, TypeScript (`tsx`), Mongoose (MongoDB Atlas) | `4000` | `Dockerfile.backend` |

- **Frontend (`Dockerfile.frontend`)**: Multi-stage build compiles the Vite bundle and serves static assets + SPA routing (`docker/nginx.conf`) as non-root user `101`.
- **Backend (`Dockerfile.backend`)**: Multi-stage build installs production dependencies and runs `server/index.ts` as non-root user `node` with a `/api/health` healthcheck.
- **No local Docker required**: All Docker images are built and pushed entirely in the cloud by GitHub Actions using Docker Buildx + GHA layer caching.

---

## Local Development (Without Docker)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and set your MongoDB Atlas `MONGODB_URI`.
3. Start the backend API (`:4000`) and frontend dev server (`:3000`):
   ```bash
   npm run server
   npm run dev
   ```

---

## Automated Cloud Docker CI/CD (GitHub Actions + Docker Hub)

The workflow [`.github/workflows/docker-publish.yml`](.github/workflows/docker-publish.yml) automatically builds and pushes separate `frontend` and `backend` images on every push to `main` or manual `workflow_dispatch` trigger (never on pull requests).

### Required GitHub Repository Secrets

Go to **GitHub Repository → Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret Name | Description |
|---|---|
| `DOCKERHUB_USERNAME` | Your Docker Hub username (e.g. `dahire100`) |
| `DOCKERHUB_TOKEN` | A Docker Hub Personal Access Token with **Read & Write** permissions |

> You can reuse the same `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` across any number of GitHub repositories. The workflow automatically derives `<repo-slug>-frontend` and `<repo-slug>-backend` from `${{ github.event.repository.name }}` to prevent image-name collisions.

### Docker Hub Image Names & Tags

For this repository (`Nursing-studio`), the published images are:

- `<DOCKERHUB_USERNAME>/nursing-studio-frontend:latest` and `:<git-sha>`
- `<DOCKERHUB_USERNAME>/nursing-studio-backend:latest` and `:<git-sha>`

### Pull & Run Published Images

```bash
# Pull latest images
docker pull <DOCKERHUB_USERNAME>/nursing-studio-frontend:latest
docker pull <DOCKERHUB_USERNAME>/nursing-studio-backend:latest

# Run backend connected to MongoDB Atlas
docker run -d -p 4000:4000 \
  -e MONGODB_URI="your_mongodb_atlas_uri" \
  -e MONGODB_DB_NAME="nursing_studio" \
  <DOCKERHUB_USERNAME>/nursing-studio-backend:latest

# Run frontend
docker run -d -p 8080:8080 <DOCKERHUB_USERNAME>/nursing-studio-frontend:latest
```

---

## Troubleshooting

- **`unauthorized: incorrect username or password` in GitHub Actions**: Ensure `DOCKERHUB_TOKEN` is a valid Docker Hub Access Token (not your account password if 2FA is enabled) with **Read & Write** scope, and `DOCKERHUB_USERNAME` is all lowercase.
- **Image build fails on `COPY`**: Check `.dockerignore` and verify `src/`, `public/`, `server/`, `docker/nginx.conf`, `package.json`, `tsconfig.json`, and `vite.config.ts` are committed to `main`.
- **Backend container exits or `/api/health` shows `not_configured`**: Pass `MONGODB_URI` as an environment variable at runtime and whitelist `0.0.0.0/0` (or your host IP) in MongoDB Atlas Network Access.
- **Trigger manually**: Go to **GitHub → Actions → Build and Publish Docker Images → Run workflow**.
