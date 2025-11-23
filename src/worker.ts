import { PAGE_HTML } from "./ui";

interface Env {
  AI: Ai;
  SESSION_DO: DurableObjectNamespace;
  AI_MODEL?: string;
}

type AnalysisResult = {
  id: string;
  url: string;
  startedAt: string;
  status: number | null;
  bytes: number;
  scriptCount: number;
  imgCount: number;
  title?: string;
  htmlPreview?: string;
  aiSummary: string;
};

type PageSnapshot = {
  status: number | null;
  bytes: number;
  scriptCount: number;
  imgCount: number;
  title?: string;
  htmlPreview?: string;
};

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store"
};
const DEFAULT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/analyze" && request.method === "POST") {
      return handleAnalyze(request, env, ctx);
    }
    if (url.pathname === "/api/history" && request.method === "GET") {
      return handleHistory(url, env);
    }
    if (url.pathname === "/api/clear-history" && request.method === "POST") {
      return handleClearHistory(request, env);
    }
     if (url.pathname === "/api/followup" && request.method === "POST") {
      return handleFollowup(request, env);
    }

    return new Response(PAGE_HTML, {
      headers: { "content-type": "text/html; charset=utf-8" }
    });
  }
};

async function handleAnalyze(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const body = (await request.json().catch(() => null)) as { targetUrl?: string; clientId?: string } | null;
  const targetUrl = body?.targetUrl?.trim();
  const inboundClientId = body?.clientId;

  if (!targetUrl || !isValidHttpUrl(targetUrl)) {
    return jsonResponse({ error: "Provide a valid http(s) URL." }, 400);
  }

  const snapshot = await fetchPageSnapshot(targetUrl);
  const aiSummary = await analyzeWithAI(env, targetUrl, snapshot);

  const result: AnalysisResult = {
    id: crypto.randomUUID(),
    url: targetUrl,
    startedAt: new Date().toISOString(),
    status: snapshot.status,
    bytes: snapshot.bytes,
    scriptCount: snapshot.scriptCount,
    imgCount: snapshot.imgCount,
    title: snapshot.title,
    htmlPreview: snapshot.htmlPreview,
    aiSummary
  };

  const clientId = inboundClientId || crypto.randomUUID();
  const stub = env.SESSION_DO.get(env.SESSION_DO.idFromName(clientId));
  ctx.waitUntil(
    stub.fetch("https://session/save", {
      method: "POST",
      body: JSON.stringify(result),
      headers: JSON_HEADERS
    })
  );

  return jsonResponse({ clientId, result });
}

async function handleHistory(url: URL, env: Env): Promise<Response> {
  const clientId = url.searchParams.get("clientId");
  if (!clientId) {
    return jsonResponse({ results: [] });
  }

  const stub = env.SESSION_DO.get(env.SESSION_DO.idFromName(clientId));
  const res = await stub.fetch("https://session/history");
  const data = (await res.json().catch(() => ({ results: [] }))) as { results?: AnalysisResult[] };
  return jsonResponse({ results: data.results ?? [] });
}

async function handleClearHistory(request: Request, env: Env): Promise<Response> {
  // Step 1: Parse the request body to get clientId
  const body = (await request.json().catch(() => null)) as { clientId?: string } | null;
  const clientId = body?.clientId;
  
  // Step 2: Validate clientId exists
  if (!clientId) {
    return jsonResponse({ error: "Client ID required" }, 400);
  }

  // Step 3: Get the Durable Object stub for this client
  const stub = env.SESSION_DO.get(env.SESSION_DO.idFromName(clientId));
  
  // Step 4: Call the clear endpoint on the Durable Object
  const res = await stub.fetch("https://session/clear", { method: "POST" });
  
  // Step 5: Parse and return the JSON response
  const data = await res.json();
  return jsonResponse(data);
}

async function handleFollowup(request: Request, env: Env): Promise<Response> {
  const body = (await request.json().catch(() => null)) as
    | { clientId?: string; resultId?: string; question?: string }
    | null;
  const clientId = body?.clientId?.trim();
  const resultId = body?.resultId?.trim();
  const question = body?.question?.trim();

  if (!clientId || !resultId || !question) {
    return jsonResponse({ error: "clientId, resultId and question are required" }, 400);
  }

  const stub = env.SESSION_DO.get(env.SESSION_DO.idFromName(clientId));
  const res = await stub.fetch("https://session/history");
  const data = (await res.json().catch(() => ({ results: [] }))) as { results?: AnalysisResult[] };
  const base = (data.results ?? []).find((item) => item.id === resultId);

  if (!base) {
    return jsonResponse({ error: "Base analysis not found" }, 404);
  }

  const answer = await answerFollowupWithAI(env, base, question);
  return jsonResponse({ answer });
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

async function fetchPageSnapshot(targetUrl: string): Promise<PageSnapshot> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  let html = "";
  let status: number | null = null;
  try {
    const res = await fetch(targetUrl, { redirect: "follow", signal: controller.signal });
    status = res.status;
    html = await res.text();
  } catch (err) {
    clearTimeout(timeout);
    return {
      status,
      bytes: 0,
      scriptCount: 0,
      imgCount: 0,
      htmlPreview: "",
      title: undefined
    };
  }

  clearTimeout(timeout);

  const encoder = new TextEncoder();
  const bytes = encoder.encode(html).length;
  const scriptCount = (html.match(/<script[\s>]/gi) || []).length;
  const imgCount = (html.match(/<img[\s>]/gi) || []).length;
  const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : undefined;

  return {
    status,
    bytes,
    scriptCount,
    imgCount,
    title,
    htmlPreview: html.slice(0, 2000)
  };
}

async function analyzeWithAI(env: Env, url: string, snapshot: PageSnapshot): Promise<string> {
  const model = env.AI_MODEL || DEFAULT_MODEL;
  try {
    const aiResult = await env.AI.run(model, {
      messages: [
        {
          role: "system",
          content:
            "You are a senior web performance engineer at Cloudflare. Return concise, actionable recommendations. Highlight quick wins, caching/edge opportunities, and risky bottlenecks. Keep it under 12 bullet points."
        },
        {
          role: "user",
          content: `Analyze this page for performance and delivery.

URL: ${url}
Status: ${snapshot.status ?? "unknown"}
Bytes: ${snapshot.bytes}
Scripts: ${snapshot.scriptCount}
Images: ${snapshot.imgCount}
Title: ${snapshot.title ?? "n/a"}
HTML preview:
${snapshot.htmlPreview || "(no preview)"}`
        }
      ],
      max_tokens: 350
    });

    if (typeof aiResult === "string") return aiResult;
    if (aiResult && typeof aiResult === "object") {
      // Workers AI returns { response: string } for chat models.
      if ("response" in aiResult) {
        return (aiResult as { response: string }).response;
      }
      if ("result" in aiResult) {
        return (aiResult as { result: string }).result;
      }
    }
    return JSON.stringify(aiResult);
  } catch (err) {
    return `AI analysis unavailable: ${String(err)}`;
  }
}

async function answerFollowupWithAI(env: Env, base: AnalysisResult, question: string): Promise<string> {
  const model = env.AI_MODEL || DEFAULT_MODEL;
  try {
    const aiResult = await env.AI.run(model, {
      messages: [
        {
          role: "system",
          content:
            "You are a senior web performance engineer at Cloudflare. Answer follow-up questions concisely using the provided context. Focus on concrete, implementable steps. If something is unknown from the snapshot, clearly state the assumption."
        },
        {
          role: "user",
          content: `You previously analyzed this page and produced a high-level summary. Use that context to answer a follow-up question about performance or delivery.\n\nURL: ${base.url}\nStatus: ${
            base.status ?? "unknown"
          }\nBytes: ${base.bytes}\nScripts: ${base.scriptCount}\nImages: ${base.imgCount}\nTitle: ${
            base.title ?? "n/a"
          }\n\nPrevious AI summary:\n${base.aiSummary}\n\nFollow-up question from the user:\n${question}`
        }
      ],
      max_tokens: 280
    });

    if (typeof aiResult === "string") return aiResult;
    if (aiResult && typeof aiResult === "object") {
      if ("response" in aiResult) {
        return (aiResult as { response: string }).response;
      }
      if ("result" in aiResult) {
        return (aiResult as { result: string }).result;
      }
    }
    return JSON.stringify(aiResult);
  } catch (err) {
    return `AI follow-up unavailable: ${String(err)}`;
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body, null, 2), {
    status,
    headers: JSON_HEADERS
  });
}

export class SessionDO {
  constructor(private state: DurableObjectState) {}

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.endsWith("/save") && request.method === "POST") {
      const payload = (await request.json().catch(() => null)) as AnalysisResult | null;
      if (!payload) return jsonResponse({ error: "Bad payload" }, 400);

      const history = ((await this.state.storage.get<AnalysisResult[]>("history")) ?? []) as AnalysisResult[];
      history.unshift(payload);
      const trimmed = history.slice(0, 8);
      await this.state.storage.put("history", trimmed);
      return jsonResponse({ ok: true });
    }

    if (url.pathname.endsWith("/history")) {
      const history = ((await this.state.storage.get<AnalysisResult[]>("history")) ?? []) as AnalysisResult[];
      return jsonResponse({ results: history });
    }

    if (url.pathname.endsWith("/clear") && request.method === "POST") {
      await this.state.storage.put("history", []);
      return jsonResponse({ ok: true, message: "History cleared" });
    }

    return jsonResponse({ error: "Not found" }, 404);
  }
}
