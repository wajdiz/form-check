# Form check AI relay

A tiny server that lets Form check users get AI feedback from Claude without the API key ever reaching the browser.

The app sends the workout's numbers (no video, no name) and the user's Atlas sign-in token. The relay:

- checks the token with the Atlas account server, so only signed-in users can use it
- allows only requests from the Form check website
- limits each person to 20 reviews a day, and everyone together to 300 a day (both adjustable)
- builds the prompt itself, so the key cannot be used for anything except workout reviews
- adds the API key and calls Claude

No dependencies. Node 20 or later. Tests: `npm test`.

## Deploy in Coolify

1. New resource, Public or Private Repository: `wajdiz/form-check`, branch `main`.
2. Build pack: Dockerfile. Base directory: `/server/ai-relay`. Port: `8080`.
3. Give it a domain, for example `https://formcheck-ai.wajdizaghouani.com`.
4. Environment variables:
   - `ANTHROPIC_API_KEY`: your key (paste it yourself; mark it as a secret)
   - optional: `DAILY_LIMIT` (default 20), `GLOBAL_DAILY_LIMIT` (default 300), `ALLOWED_ORIGINS` (default `https://wajdiz.github.io`), `PB_URL` (default `https://atlas-api.wajdizaghouani.com`)
5. Deploy, then open `https://<domain>/health`. It should say `"configured":true`.
6. In `js/app.js`, set `AI_RELAY` to `https://<domain>/feedback`.

Limits are counted in memory, so they reset if the service restarts. Set a monthly spend limit in the Anthropic console as well.
