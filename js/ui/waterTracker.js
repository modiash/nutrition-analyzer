/*
  waterTracker.js
  -----------------
  Water intake tracker + reminder. Target is calculated from bodyweight
  (35ml per kg, a standard hydration guideline) so it's personalized
  like the food targets. Logs persist via storageService, keyed by
  today's date, so refreshing doesn't lose today's count (when running
  in an environment with persistent storage).

  Reminder: a lightweight in-page nudge on an interval, not a native
  OS notification (which would need permission plumbing out of scope
  for a prototype) -- pulses a banner and updates a "time since last
  glass" readout.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  const GLASS_ML = 250;
  let reminderTimer = null;
  let lastDrinkTime = Date.now();

  function todayKey() {
    return "water:" + new Date().toISOString().slice(0, 10);
  }

  function targetGlasses(weightKg) {
    const targetMl = (weightKg || 60) * 35;
    return Math.round(targetMl / GLASS_ML);
  }

  async function render(container, getProfile) {
    const { storageService } = window.NutriApp;
    const key = todayKey();
    const saved = (await storageService.get(key)) || { glasses: 0 };
    let glasses = saved.glasses;

    const profile = getProfile();
    const target = targetGlasses(profile.weightKg);

    container.innerHTML = `
      <h3 class="panel-title"><i class="ti ti-droplet" aria-hidden="true"></i> Water reminder</h3>
      <p class="cmp-note">Target: ${target} glasses (~${target * GLASS_ML}ml) today, based on your bodyweight (35ml/kg). ${storageService.isPersistent ? "Saved automatically." : "Not persisted in this preview -- resets if the tab closes."}</p>
      <div class="water-panel">
        <div class="water-bottle" id="water-bottle">
          <div class="water-fill" id="water-fill" style="height:${Math.min((glasses / target) * 100, 100)}%"></div>
        </div>
        <div class="water-controls">
          <p class="water-count"><span id="water-glasses">${glasses}</span> / ${target} glasses</p>
          <button class="water-add-btn" id="water-add"><i class="ti ti-plus" aria-hidden="true"></i> Add a glass</button>
          <button class="water-reset-btn" id="water-reset">Reset today</button>
          <p class="water-reminder-text" id="water-reminder-text">Last glass: just now</p>
        </div>
      </div>
    `;

    const fillEl = container.querySelector("#water-fill");
    const countEl = container.querySelector("#water-glasses");
    const reminderText = container.querySelector("#water-reminder-text");
    const bottle = container.querySelector("#water-bottle");

    async function persist() {
      await storageService.set(key, { glasses });
    }

    function updateUI() {
      fillEl.style.height = `${Math.min((glasses / target) * 100, 100)}%`;
      countEl.textContent = glasses;
    }

    container.querySelector("#water-add").addEventListener("click", () => {
      const wasBelowTarget = glasses < target;
      glasses += 1;
      lastDrinkTime = Date.now();
      updateUI();
      persist();
      window.NutriApp.animations.pulseElement(bottle);

      if (wasBelowTarget && glasses >= target) {
        window.NutriApp.animations.celebrate(bottle);
      }
    });

    container.querySelector("#water-reset").addEventListener("click", () => {
      glasses = 0;
      updateUI();
      persist();
    });

    if (reminderTimer) clearInterval(reminderTimer);
    reminderTimer = setInterval(() => {
      const mins = Math.round((Date.now() - lastDrinkTime) / 60000);
      if (mins < 1) reminderText.textContent = "Last glass: just now";
      else reminderText.textContent = `Last glass: ${mins} min ago${mins >= 60 ? " -- time for water?" : ""}`;
      reminderText.classList.toggle("overdue", mins >= 60);
    }, 15000);
  }

  window.NutriApp.waterTracker = { render };
})();
