/*
  geminiChatService.js
  ----------------------
  Calls Google's Gemini API through this app's own backend proxy
  (/api/gemini) instead of calling generativelanguage.googleapis.com
  directly from the browser. The Gemini API key lives only as a
  server-side environment variable (see /api/gemini.js) -- it is never
  sent to, or readable from, the browser. There is no key entry UI
  anymore; it just works for every visitor.

  Falls back to chatbotService (rule-based) automatically if the proxy
  request fails for any reason, so the chatbot always answers.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function buildSystemPrompt(state) {
    const { scoringService } = window.NutriApp;
    const targets = state.targets;
    const totals = scoringService.computeDailyTotals(state.loggedItems);
    const { overallScore, perNutrient } = scoringService.computeScore(totals, targets);
    const loggedList = state.loggedItems.map((i) => `${i.food.name} x${i.qty}`).join(", ") || "nothing logged yet";

    return `You are a friendly, practical nutrition assistant for an Indian hostel/college student using a mess-food nutrition tracker called Thali Score.
Their personalized daily targets (calculated from their own age/weight/height/activity via Mifflin-St Jeor BMR): ${JSON.stringify(targets)}.
What they've logged today: ${loggedList}.
Current totals: ${JSON.stringify(totals)}. Overall score: ${overallScore}/100. Per-nutrient status: ${JSON.stringify(perNutrient)}.
Give short, specific, affordable advice using real Indian mess/hostel food (dal, curd, egg, sprouts, seasonal fruit, paneer, chana) -- never expensive supplements or niche health-food-store items. Keep answers under 80 words unless asked for detail. Be warm but direct, not preachy.
Respond in plain text only -- no markdown, no asterisks or underscores for emphasis, no headers, no bullet symbols. Use plain sentences or simple dashes for lists.`;
  }

  async function askGeminiViaProxy(userText, state, history) {
    const contents = [
      ...history.map((h) => ({ role: h.role === "assistant" ? "model" : "user", parts: [{ text: h.content }] })),
      { role: "user", parts: [{ text: userText }] }
    ];

    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: buildSystemPrompt(state) }] },
        contents,
        generationConfig: {
          maxOutputTokens: 1024,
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
        friendly = errText.slice(0, 150) || friendly;
      }
      throw new Error(friendly);
    }

    const data = await response.json();
    const candidate = data.candidates && data.candidates[0];
    const text = candidate && candidate.content && candidate.content.parts
      ? candidate.content.parts.map((p) => p.text).join("")
      : null;
    return stripMarkdown(text) || "No response text returned.";
  }

  function stripMarkdown(text) {
    if (!text) return text;
    return text.replace(/\*\*(.*?)\*\*/g, "$1").replace(/\*(.*?)\*/g, "$1").replace(/^#+\s*/gm, "").replace(/^[-*]\s+/gm, "- ");
  }

  async function answer(userText, state, history) {
    try {
      return await askGeminiViaProxy(userText, state, history || []);
    } catch (err) {
      // Backend proxy not reachable (e.g. running index.html as a plain
      // local file with no server, or the deploy has no key configured
      // yet) -- fall back to the built-in rule-based assistant so the
      // chat never just breaks. Log AND surface the real reason so
      // this failure mode is diagnosable from the chat itself, not
      // just invisible.
      console.error("Gemini call failed, using rule-based fallback:", err);
      const fallback = window.NutriApp.chatbotService.answer(userText, legacyState(state));
      return `${fallback}\n\n(AI unavailable: ${err.message || "unknown error"} -- using basic mode)`;
    }
  }

  function legacyState(state) {
    return {
      foodDatabase: state.foodDatabase,
      rda: { male: state.targets, female: state.targets },
      loggedItems: state.loggedItems,
      sex: "male"
    };
  }

  window.NutriApp.geminiChatService = { answer };
})();
