/*
  netlify/functions/gemini.js
  -----------------------------
  Netlify Functions equivalent of api/gemini.js (Vercel). Same idea:
  the Gemini key lives only in this server-side environment variable.

  Setup: in Netlify -> Site configuration -> Environment variables, add
  GEMINI_API_KEY = <your key from aistudio.google.com>.

  netlify.toml redirects /api/gemini -> this function, so the frontend
  fetch("/api/gemini") call works unchanged on either platform.
*/

const MODEL = "gemini-3.5-flash";

exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server is missing GEMINI_API_KEY. Set it in your Netlify site's environment variables." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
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
    return { statusCode: geminiRes.status, body: JSON.stringify(data) };
  } catch (err) {
    return { statusCode: 500, body: JSON.stringify({ error: "Proxy request failed", detail: String(err && err.message || err) }) };
  }
};
