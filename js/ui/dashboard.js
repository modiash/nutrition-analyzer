/*
  dashboard.js
  -------------
  Renders the nutrition score, per-nutrient gauges ("steel bowls"), and
  feedback/suggestion cards. Consumes output of scoringService only.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  let lastScoreWasExcellent = false;

  const NUTRIENT_META = {
    calories: { label: "Calories", unit: "kcal" },
    protein: { label: "Protein", unit: "g" },
    carbs: { label: "Carbs", unit: "g" },
    fat: { label: "Fat", unit: "g" },
    iron: { label: "Iron", unit: "mg" },
    fiber: { label: "Fiber", unit: "g" }
  };

  const BUCKET_LABEL = {
    low: "Low", moderate: "Watch", adequate: "On target", high: "High", excess: "Excess"
  };

  function scoreRingSVG(score) {
    const r = 52;
    const circumference = 2 * Math.PI * r;
    const offset = circumference - (score / 100) * circumference;
    const color = score >= 80 ? "var(--score-good)" : score >= 55 ? "var(--score-mid)" : "var(--score-low)";
    return `
      <svg viewBox="0 0 120 120" class="score-ring" role="img" aria-label="Overall nutrition score ${score} out of 100">
        <circle cx="60" cy="60" r="${r}" class="score-ring-bg" />
        <circle cx="60" cy="60" r="${r}" class="score-ring-fg" style="stroke:${color}; stroke-dasharray:${circumference}; stroke-dashoffset:${offset}" />
        <text x="60" y="56" class="score-ring-num" text-anchor="middle">${score}</text>
        <text x="60" y="76" class="score-ring-label" text-anchor="middle">/ 100</text>
      </svg>
    `;
  }

  function nutrientBowl(key, data) {
    const meta = NUTRIENT_META[key];
    const pctClamped = Math.min(data.pct, 150);
    const bucketClass = `bucket-${data.bucket}`;
    return `
      <div class="bowl ${bucketClass}">
        <div class="bowl-shape">
          <div class="bowl-fill" style="height:${Math.min(pctClamped, 100)}%"></div>
        </div>
        <div class="bowl-info">
          <p class="bowl-label">${meta.label}</p>
          <p class="bowl-value">${data.actual}<span class="bowl-unit">${meta.unit}</span></p>
          <p class="bowl-target">of ${data.target}${meta.unit} target</p>
          <span class="bowl-badge ${bucketClass}">${BUCKET_LABEL[data.bucket]}</span>
        </div>
      </div>
    `;
  }

  function feedbackCard(fb) {
    const iconMap = { deficiency: "ti-alert-triangle", watch: "ti-info-circle", positive: "ti-check" };
    return `
      <div class="feedback-card fb-${fb.type}">
        <i class="ti ${iconMap[fb.type]}" aria-hidden="true"></i>
        <p>${fb.message}</p>
      </div>
    `;
  }

  function suggestionCard(sug) {
    const items = sug.items.map((i) => `<span class="sug-chip">${i.name}</span>`).join("");
    return `
      <div class="suggestion-card">
        <p class="suggestion-title">Boost ${sug.nutrient}</p>
        <div class="sug-chips">${items || '<span class="sug-chip muted">No new low-cost match found</span>'}</div>
      </div>
    `;
  }

  function render(container, { totals, score, perNutrient, feedback, suggestions, rdaProfile, sex }) {
    const isExcellent = score >= 90;

    container.innerHTML = `
      <div class="dashboard-top">
        <div class="score-block">
          ${scoreRingSVG(score)}
          <p class="score-caption">Today's nutrition score</p>
          ${isExcellent ? `
            <div class="score-celebration-badge celeb-badge">
              <i class="ti ti-sparkles" aria-hidden="true"></i>
              <span>Excellent day -- ${score}/100. Your meals are genuinely well-balanced today.</span>
            </div>
          ` : ""}
        </div>
        <div class="feedback-list">
          ${feedback.map(feedbackCard).join("")}
        </div>
      </div>
      <h3 class="panel-title"><i class="ti ti-chart-bar" aria-hidden="true"></i> Nutrient breakdown</h3>
      <div class="bowls-grid">
        ${Object.keys(NUTRIENT_META).map((k) => nutrientBowl(k, perNutrient[k])).join("")}
      </div>
      ${suggestions.length > 0 ? `
        <h3 class="panel-title"><i class="ti ti-bulb" aria-hidden="true"></i> Affordable additions</h3>
        <div class="suggestions-grid">${suggestions.map(suggestionCard).join("")}</div>
      ` : ""}
    `;

    // Fire the confetti/glow only on the transition into "excellent", not on
    // every re-render while it stays there -- otherwise it'd spam on every
    // meal add once you're already at 90+.
    if (isExcellent && !lastScoreWasExcellent) {
      const scoreBlock = container.querySelector(".score-block");
      window.NutriApp.animations.celebrate(scoreBlock);
    }
    lastScoreWasExcellent = isExcellent;
  }

  // Reset the "already celebrated" flag -- called by nameGate when a
  // different profile loads, so switching users doesn't carry state over.
  function resetCelebrationState() {
    lastScoreWasExcellent = false;
  }

  window.NutriApp.dashboard = { render, resetCelebrationState };
})();
