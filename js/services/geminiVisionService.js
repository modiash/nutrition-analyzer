/*
  geminiVisionService.js
  ------------------------
  Sends a thali photo to Gemini (via the same /api/gemini proxy used by
  chat) and asks for ONLY a compact JSON array of matched food-database
  ids -- not a prose description. This keeps output tokens tiny (a few
  dozen tokens instead of a paragraph) and means the result plugs
  straight into the existing "Add to thali" flow with zero string
  parsing of free text.

  Contract with the model: respond with JSON only, ids must come from
  the provided list, unknown items are omitted rather than invented.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function buildPrompt(foodDatabase) {
    // Compact "id|name" list so the id vocabulary is unambiguous but
    // cheap in tokens -- full nutrition fields aren't needed for ID.
    const menu = foodDatabase.map((f) => `${f.id}|${f.name}`).join("\n");
    return `You are looking at a photo of an Indian hostel/mess student's thali (plate).
Identify which items from this menu list are visibly present. Menu (id|name):
${menu}

Respond with ONLY a JSON array, no prose, no markdown fences, no explanation. Each element:
{"id": "<menu id>", "qty": <integer count you can see, default 1>, "confidence": <0-100 integer>}

Rules:
- Only use ids from the menu list above, exactly as written.
- Omit anything you're not reasonably confident about instead of guessing.
- If nothing on the plate matches the menu, respond with [].
- Do not include any text before or after the JSON array.`;
  }

  function stripFences(text) {
    return text.replace(/```json/gi, "").replace(/```/g, "").trim();
  }

  function parseMatches(rawText, foodDatabase) {
    let parsed;
    try {
      parsed = JSON.parse(stripFences(rawText));
    } catch (err) {
      return [];
    }
    if (!Array.isArray(parsed)) return [];

    const byId = new Map(foodDatabase.map((f) => [f.id, f]));
    return parsed
      .filter((item) => item && byId.has(item.id))
      .map((item) => ({
        food: byId.get(item.id),
        qty: Number.isFinite(item.qty) && item.qty > 0 ? Math.round(item.qty) : 1,
        confidence: Number.isFinite(item.confidence) ? Math.max(0, Math.min(100, Math.round(item.confidence))) : null
      }));
  }

  // base64Data: raw base64 (no "data:image/..;base64," prefix), mimeType e.g. "image/jpeg"
  async function identifyThali(base64Data, mimeType, foodDatabase) {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [
              { text: buildPrompt(foodDatabase) },
              { inline_data: { mime_type: mimeType, data: base64Data } }
            ]
          }
        ],
        generationConfig: {
          maxOutputTokens: 800,
          thinkingConfig: { thinkingLevel: "minimal" }
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      let friendly = `HTTP ${response.status}`;
      try {
        const errJson = JSON.parse(errText);
        friendly = (errJson.error && (errJson.error.message || errJson.error)) || friendly;
      } catch (parseErr) {
        // Not JSON -- likely a platform-level failure (e.g. Netlify's
        // function payload limit rejecting an oversized request)
        // rather than a Gemini API error response.
        friendly = errText.slice(0, 150) || friendly;
      }
      throw new Error(friendly);
    }

    const data = await response.json();
    const candidate = data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map((p) => p.text || "").join("")
      : "[]";

    return parseMatches(text, foodDatabase);
  }

  window.NutriApp.geminiVisionService = { identifyThali };
})();
