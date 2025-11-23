export const PAGE_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cloudflare AI Website Performance Assistant</title>
  <style>
    * { box-sizing: border-box; }
    :root {
      font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
    }
    body {
      margin: 0;
      min-height: 100vh;
      background-color: #ffffff;
    }
    .card {
      width: 100%;
      max-width: 1400px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    h1 { margin: 0 0 8px; font-size: 28px; font-weight: 700; }
    h2 { font-size: 16px; font-weight: 400; margin: 8px 0 12px; color: #64748b; }
    p.lead { margin: 0 0 20px; color: #475569; font-size: 15px; line-height: 1.6; }
    form { display: flex; gap: 12px; flex-wrap: wrap; margin: 24px 0; }
    input[type="url"] {
      flex: 1;
      min-width: 300px;
      padding: 14px 18px;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      font-size: 16px;
      transition: all 0.2s;
    }
    input[type="url"]:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.1);
    }
    button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 14px 32px;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 600;
      font-size: 16px;
      transition: all 0.3s;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    button:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(102, 126, 234, 0.6); }
    button:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 24px; margin-top: 32px; }
    @media (min-width: 900px) {
      .grid { grid-template-columns: 1.1fr 0.9fr; }
      .col-left { order: 1; }
      .col-right { order: 2; }
    }
    .section-title {
      font-size: 20px;
      font-weight: 700;
      margin: 0 0 16px;
      color: #1e293b;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .result-card, .history-card {
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 16px;
      padding: 24px;
      min-height: 200px;
      overflow: auto;
    }
    .result-card {
      max-height: 600px;
    }
    .history-card {
      max-height: 600px;
    }
    .metric-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 12px;
      margin: 20px 0;
    }
    .metric-item {
      background: white;
      border: 2px solid #e2e8f0;
      padding: 16px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }
    .metric-item strong {
      display: block;
      color: #64748b;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      margin-bottom: 8px;
    }
    .metric-item span {
      display: block;
      color: #0f172a;
      font-size: 20px;
      font-weight: 700;
    }
    .ai-section {
      margin-top: 24px;
      padding: 20px;
      background: white;
      border-radius: 12px;
      border: 2px solid #e2e8f0;
    }
    .ai-section h4 {
      margin: 0 0 16px;
      color: #667eea;
      font-size: 18px;
      font-weight: 700;
    }
    .ai-content {
      color: #334155;
      line-height: 1.8;
      font-size: 15px;
    }
    .ai-content strong {
      color: #667eea;
      font-weight: 600;
    }
    .pill {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      font-weight: 600;
      font-size: 12px;
      margin-bottom: 16px;
    }
    .history-item {
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 12px;
      background: white;
      cursor: pointer;
      transition: all 0.2s;
    }
    .history-item:hover {
      border-color: #667eea;
      box-shadow: 0 4px 16px rgba(102, 126, 234, 0.2);
      transform: translateY(-2px);
    }
    .history-item strong {
      font-size: 14px;
      color: #0f172a;
      font-weight: 600;
    }
    .history-meta {
      display: flex;
      gap: 12px;
      margin-top: 8px;
      font-size: 12px;
      color: #64748b;
    }
    .history-preview {
      margin-top: 12px;
      padding: 12px;
      background: #f8fafc;
      border-radius: 8px;
      font-size: 13px;
      color: #475569;
      line-height: 1.6;
      max-height: 100px;
      overflow: hidden;
    }
    small { color: #64748b; font-size: 12px; }
    .empty-state {
      text-align: center;
      padding: 40px 20px;
      color: #94a3b8;
    }
    .followup-card {
      background: #f8fafc;
      border: 2px solid #e2e8f0;
      border-radius: 18px;
      padding: 20px;
      height: 100%;
      display: flex;
      flex-direction: column;
      gap: 12px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.08);
    }
    .followup-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 4px;
    }
    .followup-log {
      flex: 1;
      overflow-y: auto;
      padding: 14px;
      border-radius: 16px;
      background: #eef2ff;
      border: 1px solid #d4dcff;
    }
    .followup-bubble {
      padding: 12px 14px;
      border-radius: 14px;
      margin-bottom: 12px;
      font-size: 14px;
      line-height: 1.6;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
      word-break: break-word;
      max-width: 90%;
    }
    .followup-bubble.user {
      margin-left: auto;
      background: #3b82f6;
      color: white;
    }
    .followup-bubble.assistant {
      margin-right: auto;
      background: white;
      border: 1px solid #e2e8f0;
      color: #0f172a;
    }
    .followup-bubble ul,
    .followup-bubble ol {
      margin: 8px 0;
      padding-left: 20px;
    }
    .followup-bubble li {
      margin-bottom: 4px;
    }
    .followup-bubble p {
      margin: 0 0 8px;
    }
    .followup-bubble code {
      background: #f1f5f9;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 13px;
    }
    .followup-form {
      display: flex;
      gap: 8px;
      margin-top: 6px;
    }
    .followup-input {
      flex: 1;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      font-size: 14px;
    }
    .followup-button {
      padding: 10px 14px;
      border-radius: 10px;
      border: none;
      background: #0f6cf3;
      color: white;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
      min-width: 80px;
    }
    .followup-button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    /* Modal styles */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 10;
    }
    .modal {
      background: white;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
      max-width: 360px;
      width: 90vw;
      border: 1px solid #e2e8f0;
      text-align: center;
      animation: pop 0.2s ease-out;
    }
    .modal h4 { margin: 0 0 10px; font-size: 18px; color: #0f172a; }
    .modal p { margin: 0 0 16px; color: #475569; line-height: 1.5; }
    .modal-actions { display: flex; gap: 10px; justify-content: center; }
    .btn-secondary {
      background: #e2e8f0;
      color: #0f172a;
      padding: 10px 16px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 10px 16px;
      border-radius: 10px;
      border: none;
      cursor: pointer;
      font-weight: 700;
    }
    @keyframes pop {
      from { transform: scale(0.95); opacity: 0; }
      to { transform: scale(1); opacity: 1; }
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="pill">Workers + Durable Objects + Workers AI</div>
    <h1>🚀 AI Website Performance Assistant</h1>
    <h2>AI-Powered Website Performance Analysis Tool</h2>
    <p class="lead">Enter any website URL and get instant AI-powered performance insights and optimization recommendations powered by Llama 3.3</p>
    <form id="analyze-form">
      <input id="url-input" type="url" placeholder="https://example.com" required />
      <button type="submit" id="submit-btn">Analyze Performance</button>
    </form>
    <div class="grid">
      <div class="col-left">
        <h3 class="section-title">📊 Analysis Results</h3>
        <div class="result-card" id="output-container">
          <div class="empty-state">
            <p style="font-size: 18px; margin-bottom: 12px;">👆 Enter a URL above to start analysis</p>
            <p style="font-size: 14px;">Try these examples:</p>
            <p style="font-size: 14px; margin-top: 8px;">
              • https://www.cloudflare.com
            </p>
          </div>
        </div>
        <div style="margin-top: 20px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
            <h3 class="section-title" style="margin: 0;">🕐 Recent History</h3>
            <button id="clear-history-btn" style="padding: 8px 16px; font-size: 13px; background: #94a3b8; box-shadow: none;">Clear All</button>
          </div>
          <div class="history-card">
            <div id="history"></div>
          </div>
        </div>
      </div>
      <div class="col-right">
        <div class="followup-card">
          <div class="followup-title">💬 Ask follow-up questions</div>
          <div id="followup-log" class="followup-log">
            <div class="followup-bubble assistant">
              Analyze a URL first, then ask questions like “How to cache this?” or “What to do about JS size?”.
            </div>
          </div>
          <form id="followup-form" class="followup-form">
            <input id="followup-input" class="followup-input" type="text" placeholder="Ask about scripts, images, caching, or other details…" />
            <button id="followup-button" class="followup-button" type="submit">Ask</button>
          </form>
        </div>
      </div>
    </div>
  </div>
  <div class="modal-overlay" id="modal-overlay">
    <div class="modal">
      <h4 id="modal-title">Confirm</h4>
      <p id="modal-message">Are you sure?</p>
      <div class="modal-actions">
        <button class="btn-secondary" id="modal-cancel">Cancel</button>
        <button class="btn-primary" id="modal-confirm">Yes, clear</button>
      </div>
    </div>
  </div>
  <script>
    try {
      const form = document.getElementById("analyze-form");
      const input = document.getElementById("url-input");
    const historyBox = document.getElementById("history");
    const button = document.getElementById("submit-btn");
      const clearHistoryBtn = document.getElementById("clear-history-btn");
      const modalOverlay = document.getElementById("modal-overlay");
      const modalTitle = document.getElementById("modal-title");
      const modalMessage = document.getElementById("modal-message");
      const modalCancel = document.getElementById("modal-cancel");
      const modalConfirm = document.getElementById("modal-confirm");
      const followupLogEl = document.getElementById("followup-log");
      const followupFormEl = document.getElementById("followup-form");
      const followupInputEl = document.getElementById("followup-input");
      const followupButtonEl = document.getElementById("followup-button");
      let clientId = safeStorageGet("cf-ai-client-id") || safeUUID();
      safeStorageSet("cf-ai-client-id", clientId);

      const outputContainer = document.getElementById("output-container");
      let currentResultId = null;

      if (!form || !input || !button || !outputContainer) {
        console.error("Init failed: missing form/input/button/outputContainer", {
          form, input, button, outputContainer
        });
        showFatal("App init failed: missing required elements. Please refresh.");
      } else {
        form.addEventListener("submit", async (event) => {
          event.preventDefault();
          const targetUrl = input.value.trim();
          if (!targetUrl) return;
          button.disabled = true;
          outputContainer.innerHTML = '<div class="empty-state"><p style="font-size: 18px;">⚡ Analyzing at the edge...</p></div>';
          try {
            const response = await fetch("/api/analyze", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ targetUrl, clientId })
            });
            const data = await response.json();
            if (data.clientId && data.clientId !== clientId) {
              clientId = data.clientId;
              safeStorageSet("cf-ai-client-id", clientId);
            }
            if (data.error) {
              outputContainer.innerHTML = '<div class="empty-state"><p style="color: #ef4444;">❌ Error: ' + data.error + '</p></div>';
              return;
            }
            renderResult(data.result);
            await loadHistory();
          } catch (err) {
            outputContainer.innerHTML = '<div class="empty-state"><p style="color: #ef4444;">❌ Failed to analyze: ' + err + '</p></div>';
          } finally {
            button.disabled = false;
          }
        });
      }

    function renderResult(result) {
      currentResultId = result.id;

      const container = document.createElement("div");
      
      const urlHeader = document.createElement("div");
      urlHeader.style.marginBottom = "20px";
      urlHeader.innerHTML = \`
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
          <strong style="font-size: 16px; color: #0f172a;">🔗 \${escapeHtml(result.url)}</strong>
        </div>
        <small style="color: #64748b;">Analyzed at: \${result.startedAt}</small>
      \`;
      container.appendChild(urlHeader);
      
      const metrics = document.createElement("div");
      metrics.className = "metric-row";
      metrics.innerHTML = \`
        <div class="metric-item">
          <strong>Status Code</strong>
          <span>\${result.status ?? "unknown"}</span>
        </div>
        <div class="metric-item">
          <strong>Page Size</strong>
          <span>\${(result.bytes / 1024).toFixed(1)} KB</span>
        </div>
        <div class="metric-item">
          <strong>Scripts</strong>
          <span>\${result.scriptCount}</span>
        </div>
        <div class="metric-item">
          <strong>Images</strong>
          <span>\${result.imgCount}</span>
        </div>
      \`;
      if (result.title) {
        metrics.innerHTML += \`
          <div class="metric-item" style="grid-column: 1 / -1;">
            <strong>Page Title</strong>
            <span style="font-size: 16px;">\${escapeHtml(result.title)}</span>
          </div>
        \`;
      }
      container.appendChild(metrics);

      const aiSection = document.createElement("div");
      aiSection.className = "ai-section";
      aiSection.innerHTML = \`<h4>🤖 AI Performance Recommendations</h4>\`;
      
      const summary = document.createElement("div");
      summary.className = "ai-content";
      let html = escapeHtml(result.aiSummary || "No AI summary available.");
      
      html = html.replace(/\\*\\*(.*?)\\*\\*/g, "<strong>$1</strong>");
      html = html.replace(/^\\* /gm, "<span style='color: #667eea;'>▸</span> ");
      html = html.replace(/\\n/g, "<br>");
      
      summary.innerHTML = html;
      aiSection.appendChild(summary);
      container.appendChild(aiSection);
      outputContainer.innerHTML = "";
      outputContainer.appendChild(container);

      resetFollowupUI();
    }

    function escapeHtml(str) {
      if (!str) return "";
      return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    function formatRichText(text) {
      if (!text) return "";
      const escaped = escapeHtml(text);
      let formatted = escaped
        .replace(/\\*\\*(.*?)\\*\\*/g, "<strong>$1</strong>")
        .replace(/\`([^\`]+)\`/g, "<code>$1</code>");

      const lines = formatted.split(/\\n/);
      let html = "";
      let currentList = "";

      const closeList = () => {
        if (currentList) {
          html += "</" + currentList + ">";
          currentList = "";
        }
      };

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) {
          closeList();
          html += "<div style='height:8px'></div>";
          continue;
        }

        const orderedMatch = trimmed.match(/^(\\d+)\\.\\s+(.*)/);
        if (orderedMatch) {
          if (currentList !== "ol") {
            closeList();
            currentList = "ol";
            html += "<ol>";
          }
          html += "<li>" + orderedMatch[2] + "</li>";
          continue;
        }

        const bulletMatch = trimmed.match(/^[-*]\\s+(.*)/);
        if (bulletMatch) {
          if (currentList !== "ul") {
            closeList();
            currentList = "ul";
            html += "<ul>";
          }
          html += "<li>" + bulletMatch[1] + "</li>";
          continue;
        }

        closeList();
        html += "<p>" + trimmed + "</p>";
      }

      closeList();
      return html || escaped;
    }

    async function loadHistory() {
      try {
        const res = await fetch(
          "/api/history?clientId=" + encodeURIComponent(clientId) + "&ts=" + Date.now(),
          { cache: "no-store" }
        );
        const data = await res.json();
        historyBox.innerHTML = "";
        
        if (!data.results || data.results.length === 0) {
          historyBox.innerHTML = '<div class="empty-state"><p>No analysis history yet</p></div>';
          return;
        }
        
        (data.results || []).forEach((item) => {
          const div = document.createElement("div");
          div.className = "history-item";
          div.onclick = () => {
            renderResult(item);
            document.querySelector('.section-title').scrollIntoView({ behavior: 'smooth' });
          };
          
          const urlText = document.createElement("strong");
          urlText.textContent = item.url;
          div.appendChild(urlText);
          
          const meta = document.createElement("div");
          meta.className = "history-meta";
          meta.innerHTML = \`
            <span>📅 \${new Date(item.startedAt).toLocaleString()}</span>
            <span>📊 \${item.status ?? "?"}</span>
            <span>📦 \${(item.bytes / 1024).toFixed(1)}KB</span>
            <span>📜 \${item.scriptCount} scripts</span>
            <span>🖼️ \${item.imgCount} images</span>
          \`;
          div.appendChild(meta);
          
          const preview = document.createElement("div");
          preview.className = "history-preview";
          
          let raw = item.aiSummary || "No summary available";
          let clean = raw
            .replace(/\\*\\*/g, "")
            .replace(new RegExp(String.fromCharCode(96), "g"), "")
            .replace(/\\[(.*?)\\]\\(.*?\\)/g, "$1")
            .replace(/(^|\\n)\\s*[\\-\\*]\\s+/g, "$1 • ")
            .replace(/\\*/g, "");
            
          let previewText = clean.slice(0, 200);
          if (clean.length > 200) previewText += "...";
          
          preview.textContent = previewText;
          div.appendChild(preview);
          
          historyBox.appendChild(div);
        });
      } catch (err) {
        historyBox.innerHTML = '<div class="empty-state"><p style="color: #ef4444;">Could not load history</p></div>';
      }
    }

    if (clearHistoryBtn) {
      clearHistoryBtn.addEventListener("click", async () => {
        const confirmed = await showConfirmModal(
          "Clear history",
          "Clear all analysis history? This cannot be undone."
        );
        if (!confirmed) return;

        clearHistoryBtn.disabled = true;
        clearHistoryBtn.textContent = "Clearing...";
        
        try {
          const res = await fetch("/api/clear-history", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ clientId })
          });
          
          const data = await res.json();
          
          if (res.ok) {
            historyBox.innerHTML = '<div class="empty-state"><p style="color: #10b981;">✓ History cleared successfully</p></div>';
            await loadHistory();
          } else {
            alert("Failed to clear history: " + (data.error || "Unknown error"));
          }
        } catch (err) {
          alert("Error: " + err);
        } finally {
          clearHistoryBtn.disabled = false;
          clearHistoryBtn.textContent = "Clear All";
        }
      });
    }

      loadHistory();

    if (followupFormEl) {
      followupFormEl.addEventListener("submit", handleFollowupSubmit);
    }

    async function handleFollowupSubmit(event) {
      event.preventDefault();
      if (!followupInputEl || !followupLogEl || !followupButtonEl || !currentResultId) return;

      const question = followupInputEl.value.trim();
      if (!question) return;

      appendFollowupBubble("user", question);
      followupInputEl.value = "";
      setFollowupSending(true);

      try {
        const res = await fetch("/api/followup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ clientId, resultId: currentResultId, question })
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          appendFollowupBubble("assistant", "Error: " + (data.error || "Failed to get answer."));
        } else {
          appendFollowupBubble("assistant", data.answer || "No answer returned.");
        }
      } catch (err) {
        appendFollowupBubble("assistant", "Error: " + err);
      } finally {
        setFollowupSending(false);
      }
    }

    function appendFollowupBubble(kind, text) {
      if (!followupLogEl) return;
      const bubble = document.createElement("div");
      bubble.className = "followup-bubble " + kind;
      bubble.innerHTML = formatRichText(text);
      followupLogEl.appendChild(bubble);
      followupLogEl.scrollTop = followupLogEl.scrollHeight;
    }

    function setFollowupSending(isSending) {
      if (!followupButtonEl || !followupInputEl) return;
      followupButtonEl.disabled = isSending;
      followupInputEl.disabled = isSending;
      followupButtonEl.textContent = isSending ? "Asking..." : "Ask";
    }

      function resetFollowupUI() {
        if (!followupLogEl || !followupInputEl || !followupButtonEl) return;
        followupLogEl.innerHTML = "";
        const intro = document.createElement("div");
        intro.className = "followup-bubble assistant";
        intro.textContent =
          "Ask about this analysis: caching, JS size, images, or delivery tweaks.";
        followupLogEl.appendChild(intro);
        followupInputEl.disabled = false;
        followupButtonEl.disabled = false;
        followupButtonEl.textContent = "Ask";
      }

    function safeUUID() {
      if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
      const rnd = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
      return "cid-" + rnd() + rnd() + "-" + rnd();
    }

      function showConfirmModal(title, message) {
        return new Promise((resolve) => {
          if (!modalTitle || !modalMessage || !modalOverlay || !modalConfirm || !modalCancel) {
            console.error("Modal elements missing");
            resolve(false);
            return;
          }
          modalTitle.textContent = title;
          modalMessage.textContent = message;
          modalOverlay.style.display = "flex";

          const cleanup = () => {
            modalOverlay.style.display = "none";
            modalConfirm.onclick = null;
            modalCancel.onclick = null;
          };

          modalConfirm.onclick = () => {
            cleanup();
            resolve(true);
          };
          modalCancel.onclick = () => {
            cleanup();
            resolve(false);
          };
        });
      }

      console.log("UI initialized");

      // Sync right column height with left column on desktop
      const colLeft = document.querySelector('.col-left');
      const followupCard = document.querySelector('.followup-card');
      
      if (colLeft && followupCard) {
        const updateHeight = () => {
          if (window.innerWidth >= 900) {
            followupCard.style.maxHeight = colLeft.offsetHeight + 'px';
          } else {
            followupCard.style.maxHeight = 'none';
          }
        };

        const resizeObserver = new ResizeObserver(() => updateHeight());
        resizeObserver.observe(colLeft);
        window.addEventListener('resize', updateHeight);
        // Initial check
        updateHeight();
      }

    } catch (err) {
      console.error("Fatal init error", err);
      showFatal("App failed to start: " + err);
    }

    function showFatal(message) {
      const target = document.getElementById("output-container");
      if (target) {
        target.innerHTML = '<div class="empty-state"><p style="color:#ef4444;">' + escapeHtml(String(message)) + '</p></div>';
      } else {
        alert(message);
      }
    }

    function safeStorageGet(key) {
      try {
        return localStorage.getItem(key);
      } catch (err) {
        console.warn("localStorage get failed", err);
        return null;
      }
    }

    function safeStorageSet(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch (err) {
        console.warn("localStorage set failed", err);
      }
    }

    window.onerror = function (msg, src, line, col, err) {
      console.error("Global error", msg, src, line, col, err);
      showFatal(msg || "Unexpected error. Please refresh.");
    };
  </script>
</body>
</html>`;
