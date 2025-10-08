# JustPolis (Vercel + Supabase)

This is a deployable MVP for ethical & accountable policing training. It includes a scenario player, AI coach stub, rubric, and Supabase-backed content.

## Deploy
1. **Create a Supabase project** → get `SUPABASE_URL` and `SERVICE_ROLE`.
2. In Supabase → SQL → paste `supabase/seed.sql` and run.
3. **Push repo to GitHub**.
4. **Import repo in Vercel**, add env vars from `.env.example`.
5. Open your new URL and train.

## Local Dev
```bash
npm i
npm run dev
```

## Roadmap
- Swap AI stub for LLM with policy retrieval (RAG)
- Auth & roles (officer/supervisor/admin)
- Supervisor analytics & exportable AAR PDFs
- Scenario editor & media (audio/video)
