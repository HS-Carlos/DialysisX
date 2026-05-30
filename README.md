# DialysisX — Virtual Ride

A distributed system that transforms hemodialysis sessions into a shared virtual cycling experience.

## Deployment

The project deploys automatically to [Fly.io](https://fly.io) on every push to `main`.
Two services are deployed in parallel: **web-app** and **backend** (API Gateway + game engine).

### First-time setup (run once)

```bash
# Authenticate with Fly.io
fly auth login

# Create the two apps
cd web-app  && fly apps create dialysisx-web
cd ../backend && fly apps create dialysisx-backend

# Set production secrets on the backend app
fly secrets set POSTGRES_CONNECTION_STRING="<your-supabase-connection-string>" -a dialysisx-backend
fly secrets set JWT_SECRET="<your-jwt-secret-key>" -a dialysisx-backend
```

### Add FLY_API_TOKEN to GitHub

1. Run `fly auth token` and copy the output.
2. Go to the GitHub repository → **Settings → Secrets and variables → Actions → New repository secret**.
3. Name: `FLY_API_TOKEN` — Value: the token from step 1.

After this, every push to `main` triggers an automatic deploy (docs-only changes are ignored).

### Manual deploy

```bash
cd web-app  && fly deploy
cd backend  && fly deploy
```

### Deployed URLs

| Service | URL |
|---|---|
| Web app | https://dialysisx-web.fly.dev |
| Backend / API Gateway | https://dialysisx-backend.fly.dev |
