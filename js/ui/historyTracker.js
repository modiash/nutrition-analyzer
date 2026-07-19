/*
  historyTracker.js
  -------------------
  Lets a student save today's logged meals as a dated record and see
  score trends over previous days. Persists via storageService.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function todayKey() {
    return "foodlog:" + new Date().toISOString().slice(0, 10);
  }

  function barRow(entry) {
    const color = entry.score >= 80 ? "var(--score-good)" : entry.score >= 55 ? "var(--score-mid)" : "var(--score-low)";
    return `
      <div class="history-row">
        <span class="history-date">${entry.date}</span>
        <div class="history-bar-track">
          <div class="history-bar-fill" style="width:${entry.score}%; background:${color}"></div>
        </div>
        <span class="history-score">${entry.score}</span>
      </div>
    `;
  }

  async function render(container, getState) {
    const { storageService, scoringService } = window.NutriApp;
    const state = getState();

    container.innerHTML = `
      <h3 class="panel-title"><i class="ti ti-history" aria-hidden="true"></i> Track your food over time</h3>
      <p class="cmp-note">${storageService.isPersistent ? "Save today's log to build a history you can look back on." : "Preview mode -- history won't persist after this tab closes, but the save/view flow works the same."}</p>
      <button class="save-day-btn" id="save-day-btn"><i class="ti ti-device-floppy" aria-hidden="true"></i> Save today's log to history</button>
      <div class="history-list" id="history-list"><p class="cmp-note">Loading history...</p></div>
    `;

    container.querySelector("#save-day-btn").addEventListener("click", async () => {
      const totals = scoringService.computeDailyTotals(state.loggedItems);
      const { overallScore } = scoringService.computeScore(totals, state.targets);
      const entry = {
        date: new Date().toISOString().slice(0, 10),
        score: overallScore,
        totals,
        itemCount: state.loggedItems.length
      };
      await storageService.set(todayKey(), entry);
      renderHistoryList();
      window.NutriApp.animations.pulseElement(container.querySelector("#save-day-btn"));
    });

    async function renderHistoryList() {
      const keys = await storageService.list("foodlog:");
      const listEl = container.querySelector("#history-list");
      if (!keys || keys.length === 0) {
        listEl.innerHTML = `<p class="cmp-note">No saved days yet -- log some food and hit save above.</p>`;
        return;
      }
      const entries = [];
      for (const k of keys.slice(-14)) {
        const val = await storageService.get(k);
        if (val) entries.push(val);
      }
      entries.sort((a, b) => a.date.localeCompare(b.date));
      listEl.innerHTML = entries.map(barRow).join("");
    }

    renderHistoryList();
  }

  window.NutriApp.historyTracker = { render };
})();
