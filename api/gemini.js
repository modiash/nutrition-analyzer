/*
  api/gemini.js
  --------------
  Vercel serverless function. This is the ONLY place the Gemini API key
  ever exists -- read from a server-side environment variable, never
  sent to the browser. The frontend calls this endpoint instead of
  Google directly, so opening DevTools on the client only ever shows
  requests to your own /api/gemini route, never the real key.

  Setup: in your Vercel project settings -> Environment Variables, add
  GEMINI_API_KEY = <your key from aistudio.google.com>. Locally, put
  the same in a .env file (see .env.example) and run with `vercel dev`.
*/

const MODEL = "gemini-3.5-flash";

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "Server is missing GEMINI_API_KEY. Set it in your deployment's environment variables." });
    return;
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

    const geminiRes = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify(body)
    });

    const data = await geminiRes.json();
    res.status(geminiRes.status).json(data);
  } catch (err) {
    res.status(500).json({ error: "Proxy request failed", detail: String(err && err.message || err) });
  }
};
