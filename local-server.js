/*
  local-server.js
  -----------------
  A plain Node.js dev server -- no Vercel/Netlify CLI, no npm installs
  needed. Serves the app's static files AND proxies /api/gemini the
  same way api/gemini.js does, so the AI chat works locally too.

  Run with:  node local-server.js
  Then open: http://localhost:8080

  Reads GEMINI_API_KEY from .env in this same folder (copy
  .env.example to .env first and paste your real key in).
*/

const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- tiny .env loader (no dependency needed) ----
function loadEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const value = trimmed.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}
loadEnv();

const PORT = 8080;
const MODEL = "gemini-2.5-flash";

const MIME = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
  ".svg": "image/svg+xml", ".ico": "image/x-icon"
};

function serveStatic(req, res) {
  let filePath = req.url === "/" ? "/index.html" : req.url.split("?")[0];
  filePath = path.join(__dirname, decodeURIComponent(filePath));

  // Basic safety: stay inside the project folder
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found: " + req.url);
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    res.end(content);
  });
}

async function handleGeminiProxy(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Missing GEMINI_API_KEY. Copy .env.example to .env and paste your key in." }));
    return;
  }

  let body = "";
  req.on("data", (chunk) => (body += chunk));
  req.on("end", async () => {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;
      const geminiRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body
      });
      const data = await geminiRes.text();
      res.writeHead(geminiRes.status, { "Content-Type": "application/json" });
      res.end(data);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Proxy request failed", detail: String(err) }));
    }
  });
}

const server = http.createServer((req, res) => {
  if (req.url.startsWith("/api/gemini") && req.method === "POST") {
    handleGeminiProxy(req, res);
  } else {
    serveStatic(req, res);
  }
});

server.listen(PORT, () => {
  console.log(`\nRunning at http://localhost:${PORT}\n`);
  if (!process.env.GEMINI_API_KEY) {
    console.log("NOTE: no GEMINI_API_KEY found -- copy .env.example to .env and add your key for the AI chat to work.\n");
  }
});
