/*
  chatbotService.js
  -------------------
  A deterministic, rule-based assistant — not a live LLM call, by design.
  It answers using the exact same scoring engine and dataset the
  dashboard uses, so its advice is always consistent with what the user
  sees on screen (a real LLM integration point is noted in main.js for
  anyone extending this).
*/

window.NutriApp = window.NutriApp || {};

(function () {
  const { scoringService } = window.NutriApp;

  function findFoodMentions(text, foodDatabase) {
    const lower = text.toLowerCase();
    return foodDatabase.filter((f) => lower.includes(f.name.split(" (")[0].toLowerCase()));
  }

  function answer(userText, state) {
    const { foodDatabase, rda, loggedItems, sex } = state;
    const text = userText.toLowerCase().trim();
    const rdaProfile = rda[sex] || rda.male;
    const totals = scoringService.computeDailyTotals(loggedItems);
    const { perNutrient, overallScore } = scoringService.computeScore(totals, rdaProfile);

    if (/protein/.test(text) && /(how much|need|require|target)/.test(text)) {
      return `You need about ${rdaProfile.protein}g of protein a day. You've logged ${perNutrient.protein.actual}g so far (${perNutrient.protein.pct}% of target).`;
    }

    if (/iron/.test(text) && /(how much|need|require|target)/.test(text)) {
      return `Your iron target is ${rdaProfile.iron}mg/day. You're at ${perNutrient.iron.actual}mg (${perNutrient.iron.pct}%). Leafy sabzi, chana, and jaggery are affordable mess-friendly sources.`;
    }

    if (/(score|how am i doing|how is my day|rate my)/.test(text)) {
      return `Your day scores ${overallScore}/100 so far. ${overallScore >= 80 ? "That's a solid, balanced day." : overallScore >= 55 ? "It's decent, but a couple of gaps are pulling it down — check the dashboard for which nutrients." : "There are real gaps today — worth adding a protein or iron-rich item before the day ends."}`;
    }

    if (/(what should i add|what to add|improve|suggest)/.test(text)) {
      const suggestions = scoringService.suggestImprovements(totals, rdaProfile, loggedItems, foodDatabase);
      if (suggestions.length === 0) return "Your day already looks balanced — nothing urgent to add.";
      const parts = suggestions.map((s) => `for ${s.nutrient}, try ${s.items.slice(0, 2).map((i) => i.name).join(" or ")}`);
      return `A few affordable options: ${parts.join("; ")}.`;
    }

    if (/(veg|vegetarian).*(non.?veg|meat|chicken|egg)/.test(text) || /compare/.test(text)) {
      return "Per 100 calories, egg and chicken usually deliver more protein than most veg options — but paneer, soya chunks, and dal combinations get close, and dal/soya are more iron-dense. Check the veg-vs-nonveg comparison panel for exact numbers.";
    }

    const mentioned = findFoodMentions(text, foodDatabase);
    if (mentioned.length > 0) {
      const f = mentioned[0];
      return `${f.name}: ${f.calories} kcal, ${f.protein}g protein, ${f.iron}mg iron, ${f.fiber}g fiber. ${f.protein >= 8 ? "Good protein source." : f.fiber >= 4 ? "Good fiber source." : "Fine as part of a balanced plate, but pair it with a protein or dal item."}`;
    }

    if (/hello|hi|hey/.test(text)) {
      return "Hey! Ask me things like \"how much protein do I need\", \"what should I add today\", or name any mess food to get its nutrition facts.";
    }

    return "I can help with protein/iron targets, today's score, improvement suggestions, veg-vs-nonveg comparisons, or facts about a specific food — try asking about one of those.";
  }

  window.NutriApp.chatbotService = { answer };
})();
