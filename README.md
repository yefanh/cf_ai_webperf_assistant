## Cloudflare AI Website Performance Assistant

An AI-powered Worker that inspects a URL at the edge, calls Workers AI for Cloudflare-flavored performance guidance, and stores recent analyses in a Durable Object. Frontend is a tiny single-page UI served by the Worker.

### What it does
- Fetches a target URL from the Worker, grabs a quick snapshot (status, bytes, script/image counts, title, small HTML preview).
- Sends the snapshot to Llama 3.3 (Workers AI) for concise performance suggestions and edge optimization ideas.
- **Interactive Chat**: Allows users to ask follow-up questions about the specific analysis (e.g., "How do I fix the cache headers?").
- Persists recent analyses per user in a Durable Object; UI replays the last few runs.
- Runs entirely on Cloudflare: Workers + Durable Objects + Workers AI.

### Architecture
- `src/worker.ts`: HTTP router, fetches the target page, calls AI, and proxies state calls to a Durable Object.
- `SessionDO`: Durable Object storing per-client history (latest 8 runs).
- `src/ui.ts`: Inline HTML/JS for the minimal chat-like UI. Client ID persists in `localStorage`.
- `wrangler.toml`: Binds `AI` (Workers AI) and `SESSION_DO` (Durable Object) and sets the default model.

Request flow:
1. User enters a URL and clicks **Analyze**.
2. Worker fetches the page snapshot (with an 8s timeout).
3. Worker calls Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast` by default) for recommendations.
4. Result is saved to the Durable Object and returned to the client.
5. Client reloads history from the Durable Object.

### Quick start
Prereqs: Node 18+, `npm`, `wrangler` login to your Cloudflare account with Workers AI enabled.

```bash
cd cf_ai_webperf_assistant
npm install

# Deploy to Cloudflare Workers
npm run deploy
# OR: wrangler deploy

# Local dev (uses your Cloudflare account bindings)
wrangler dev --remote
```

Notes:
- `wrangler.toml` already declares the AI binding (`AI`) and the Durable Object (`SESSION_DO`). Adjust `AI_MODEL` if you want a different model.
- First deploy applies the Durable Object migration (`SessionDO`).

### API
- `POST /api/analyze` body: `{"targetUrl": "https://example.com", "clientId": "<optional>"}`  
  Returns `{ clientId, result }` where `result` includes status, bytes, counts, title, preview, and `aiSummary`.
- `GET /api/history?clientId=...` returns `{ results: [...] }` (latest 8 runs for that client).

### Local curl smoke test
```bash
curl -X POST http://127.0.0.1:8787/api/analyze \
  -H "content-type: application/json" \
  -d '{"targetUrl":"https://example.com"}'
```

### Next ideas if you want to extend
- Add Lighthouse-like scoring and surface CWV hints (LCP/TTFB heuristics) in the prompt.
- Persist results to Vectorize for semantic search of past analyses.
- Add WebSocket streaming for live AI responses using `useAgent` from the Agents SDK.
- Enrich with security headers check (HSTS, CSP) and cache-control recommendations backed by AI Gateway fallback.
