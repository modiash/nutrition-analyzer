/*
  main.js
  --------
  Application shell: owns state, tab navigation, and orchestrates
  re-renders across the modular UI pieces. Only file that knows about
  ALL other modules -- every other file only knows the services it
  directly needs.

  Startup order: particles + name gate render immediately. The rest of
  the app only initializes once a name is chosen (see startApp), so
  storageService is always namespaced before anything tries to read or
  write persisted data.
*/

(function () {
  const { foodDatabase } = window.NutriApp;
  const {
    scoringService, profileService, mealBuilder, dashboard,
    chatWidget, animations, profileForm, waterTracker,
    historyTracker, storageService, nameGate
  } = window.NutriApp;

  const DEFAULT_PROFILE = { age: 20, sex: "male", weightKg: 60, heightCm: 170, activity: "moderate" };

  const state = {
    foodDatabase,
    profile: DEFAULT_PROFILE,
    targets: profileService.computeTargets(DEFAULT_PROFILE),
    profileSet: false,
    loggedItems: []
  };

  const panels = {
    profile: document.getElementById("panel-profile"),
    log: document.getElementById("panel-log"),
    dashboard: document.getElementById("panel-dashboard"),
    track: document.getElementById("panel-track"),
    water: document.getElementById("panel-water"),
    chat: document.getElementById("panel-chat")
  };

  function todayItemsKey() {
    return "todayitems:" + new Date().toISOString().slice(0, 10);
  }

  function computeAll() {
    const totals = scoringService.computeDailyTotals(state.loggedItems);
    const { overallScore, perNutrient } = scoringService.computeScore(totals, state.targets);
    const feedback = scoringService.generateFeedback(totals, state.loggedItems, state.targets);
    const suggestions = scoringService.suggestImprovements(totals, state.targets, state.loggedItems, foodDatabase);
    return { totals, score: overallScore, perNutrient, feedback, suggestions, rdaProfile: state.targets };
  }

  async function persistTodayItems() {
    await storageService.set(todayItemsKey(), state.loggedItems);
  }

  function renderProfile() {
    profileForm.render(panels.profile, state.profile, async (profile, targets) => {
      state.profile = profile;
      state.targets = targets;
      state.profileSet = true;
      await storageService.set("profile", profile);
      renderDashboard();
      renderWater();
      const banner = document.getElementById("profile-banner");
      if (banner) banner.style.display = "none";
    });
  }

  function addLoggedFood(food, qty) {
    const amount = qty && qty > 0 ? qty : 1;
    const existing = state.loggedItems.find((i) => i.food.id === food.id);
    if (existing) existing.qty += amount;
    else state.loggedItems.push({ food, qty: amount });
  }

  function renderMealBuilder() {
    mealBuilder.render(panels.log, state, {
      onAdd: (food) => {
        addLoggedFood(food, 1);
        renderAll();
      },
      onRemove: (idx) => {
        state.loggedItems.splice(idx, 1);
        renderAll();
      },
      onQtyChange: (idx, qty) => {
        state.loggedItems[idx].qty = qty;
        renderAll();
      }
    });
  }

  function renderDashboard() {
    dashboard.render(panels.dashboard, computeAll());
  }

  function renderChat() {
    chatWidget.render(panels.chat, () => state, (food, qty) => {
      addLoggedFood(food, qty);
      renderMealBuilder();
      renderDashboard();
      persistTodayItems();
    });
  }

  function renderWater() {
    waterTracker.render(panels.water, () => state.profile);
  }

  function renderTrack() {
    historyTracker.render(panels.track, () => state);
  }

  function renderAll() {
    renderMealBuilder();
    renderDashboard();
    persistTodayItems();
    const scoreEl = document.querySelector(".score-ring-num");
    animations.pulseElement(scoreEl && scoreEl.closest(".score-block"));
  }

  function setupTabs() {
    const nav = document.querySelector(".tab-nav");
    const buttons = nav.querySelectorAll(".tab-btn");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        Object.values(panels).forEach((p) => p.classList.remove("active"));
        panels[btn.dataset.panel].classList.add("active");
        if (btn.dataset.panel === "track") renderTrack();
        if (btn.dataset.panel === "water") renderWater();
      });
    });
    animations.revealTabs(nav);
  }

  function seedSampleDay() {
    ["toor_dal", "steamed_rice", "chapati", "curd_bowl"].forEach((id) => {
      const food = foodDatabase.find((f) => f.id === id);
      if (food) state.loggedItems.push({ food, qty: 1 });
    });
  }

  function renderActiveUserBadge(name) {
    const nav = document.querySelector(".tab-nav");
    let badge = document.getElementById("active-user-badge");
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "active-user-badge";
      badge.className = "namegate-active-user";
      nav.parentNode.insertBefore(badge, nav);
    }
    badge.innerHTML = `<i class="ti ti-user-circle" aria-hidden="true"></i> ${name}<button class="namegate-switch-btn" id="switch-user-btn">switch</button>`;
    document.getElementById("switch-user-btn").addEventListener("click", () => {
      location.reload();
    });
  }

  async function startApp(name) {
    storageService.setNamespace(name);
    dashboard.resetCelebrationState();

    const savedProfile = await storageService.get("profile");
    if (savedProfile) {
      state.profile = savedProfile;
      state.targets = profileService.computeTargets(savedProfile);
      state.profileSet = true;
    }

    const savedTodayItems = await storageService.get(todayItemsKey());
    if (savedTodayItems && savedTodayItems.length > 0) {
      state.loggedItems = savedTodayItems;
    } else {
      seedSampleDay();
    }

    document.getElementById("namegate-overlay").style.display = "none";
    document.querySelector("main.container").style.display = "";
    document.querySelector(".hero").style.display = "";

    renderActiveUserBadge(name);
    setupTabs();
    renderProfile();
    renderAll();
    renderChat();
  }

  document.addEventListener("DOMContentLoaded", () => {
    window.NutriApp.particles.init("bg-particles");

    // Hide the app shell until a name is chosen, so nothing tries to
    // read/write storage before it's namespaced.
    document.querySelector("main.container").style.display = "none";
    document.querySelector(".hero").style.display = "none";

    nameGate.render(document.getElementById("namegate-overlay"), startApp);
  });
})();
