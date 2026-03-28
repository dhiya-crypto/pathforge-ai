# PathForge AI

PathForge AI is a full-stack personal life operating system built with React, Vite, Express, and the OpenAI SDK. It combines a launch-style landing page with a daily dashboard, main AI assistant, notes simplifier, career testing, emotional support, skill builder, settings, privacy controls, and community sharing.

## Product Areas

- Premium landing page with dark and light themes
- Daily dashboard with goals, reminders, task tracking, and AI missions
- Multi-mode AI chat for coding, study, career, support, and productivity
- Notes simplifier with summary, easy explanation, and key takeaways
- Career Lab with personality, skills, and interests tests
- Emotional support and crashout mode
- Skill builder with learning paths and challenge tracking
- Private mode, memory-aware mode, voice features, and account login

## Stack

- React 19
- Vite 7
- Framer Motion
- Express 4
- OpenAI SDK
- Local JSON storage for users, sessions, progress, and community data

## Environment Setup

1. Copy `.env.example` to `.env`
2. Add `OPENAI_API_KEY` for live OpenAI responses
3. Keep `VITE_API_BASE_URL` empty for same-origin production
4. Set `PATHFORGE_STORE_PATH` to a persistent volume path in production
5. Change `PORT` or `VITE_API_PROXY_TARGET` only if those ports conflict on your machine

Example local defaults:

```bash
PORT=8791
HOST=0.0.0.0
PATHFORGE_STORE_PATH=./server/data/pathforge-store.json
OPENAI_MODEL_FREE=gpt-5.4-mini
OPENAI_MODEL_PREMIUM=gpt-5.4
VITE_PORT=5173
VITE_PREVIEW_PORT=4173
VITE_API_PROXY_TARGET=http://127.0.0.1:8791
VITE_API_BASE_URL=
```

## Local Development

Install dependencies:

```bash
npm install
```

Start the client and API together:

```bash
npm run dev
```

Default local URLs:

- Frontend: `http://127.0.0.1:5173`
- Backend API: `http://127.0.0.1:8791`

## Production-Like Launch

Build the client:

```bash
npm run build
```

Start the Express server:

```bash
npm run start
```

Or build and start in one command:

```bash
npm run launch
```

When `dist/` exists, the Express server serves the built React app and all API routes from the same origin.

## Deploying

### Render

The repo now includes [render.yaml](/Users/saishaarav/Documents/New project/render.yaml) for a Render web service with:

- `npm ci && npm run build`
- `npm run start`
- `/api/health` health check
- a persistent disk mounted at `/var/data`
- `PATHFORGE_STORE_PATH=/var/data/pathforge-store.json`

Before first deploy, set `OPENAI_API_KEY` in Render.

### Railway or Any Docker Host

The repo now includes [Dockerfile](/Users/saishaarav/Documents/New project/Dockerfile) and [.dockerignore](/Users/saishaarav/Documents/New project/.dockerignore).

Recommended production environment variables:

```bash
NODE_ENV=production
HOST=0.0.0.0
PORT=8791
PATHFORGE_STORE_PATH=/data/pathforge-store.json
OPENAI_API_KEY=your_real_key
OPENAI_MODEL_FREE=gpt-5.4-mini
OPENAI_MODEL_PREMIUM=gpt-5.4
```

If you deploy on Railway, attach a persistent volume and point `PATHFORGE_STORE_PATH` into that volume, such as `/data/pathforge-store.json`.

## API Routes

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/preferences`
- `POST /api/chat`
- `POST /api/notes`
- `POST /api/career`
- `POST /api/support`
- `POST /api/dashboard/missions`
- `POST /api/dashboard/state`
- `POST /api/skills/plan`
- `POST /api/skills/state`
- `GET /api/community/posts`
- `POST /api/community/posts`

## Launch Notes

- If `OPENAI_API_KEY` is not set, PathForge still works in demo mode using local fallback intelligence.
- If `PATHFORGE_STORE_PATH` points to ephemeral storage, user accounts, chat history, and progress can disappear after a redeploy.
- Service worker caching skips `/api` routes so production API responses stay live.
- User data is stored in [server/data/pathforge-store.json](/Users/saishaarav/Documents/New project/server/data/pathforge-store.json).
