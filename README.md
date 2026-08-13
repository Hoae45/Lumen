# Lumen registration server

A small Express API that handles student registration, ID lookup (re-entry), and session history — the backend for the Lumen tutor's ID card system. Data is stored in `data/students.json` (created automatically).

## Run it locally

```bash
npm install
npm start
```

Server starts on `http://localhost:3001` (or `PORT` env var).

## Endpoints

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/register` | `{ name, subject, language }` | new student profile with unique `id` |
| GET | `/api/students/:id` | — | student profile (for resume/re-entry) |
| POST | `/api/students/:id/sessions` | `{ subject, topic, language, score, total }` | updated session list |
| GET | `/api/students/:id/sessions` | — | full session history |
| GET | `/api/health` | — | `{ ok: true }` |

## Example

```bash
curl -X POST http://localhost:3001/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Amara","subject":"Chemistry","language":"English"}'
```

## Deploying so the web app can reach it

This sandbox has no outbound network access, so the server can't be hosted from here — you'll need to deploy it yourself. Any of these work with zero code changes:

- **Render** (free tier): New → Web Service → point at this folder → build `npm install`, start `npm start`
- **Railway**: New Project → Deploy from local folder or GitHub repo
- **Fly.io**: `fly launch` in this folder

Once deployed, you'll get a public URL like `https://lumen-server.onrender.com`. Send that to me and I'll wire the Lumen artifact's registration screen to call it instead of local storage.

## Note on data persistence

`students.json` lives on the server's disk. Most free hosting tiers wipe disk on redeploy/restart — fine for testing, but for anything real you'd eventually want a proper database (Postgres, etc.). I can upgrade this to that once you're ready to go beyond prototyping.
