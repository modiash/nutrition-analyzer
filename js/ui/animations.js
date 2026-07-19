/*
  animations.js
  --------------
  Small, deliberate motion helpers. Kept separate so animation choices
  are auditable/removable without touching app logic.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function pulseElement(el) {
    if (!el) return;
    el.classList.remove("pulse-once");
    // Force reflow so the animation can retrigger on repeated calls.
    void el.offsetWidth;
    el.classList.add("pulse-once");
  }

  function revealTabs(navEl) {
    const items = navEl.querySelectorAll(".tab-btn");
    items.forEach((item, idx) => {
      item.style.animationDelay = `${idx * 70}ms`;
      item.classList.add("tab-reveal");
    });
  }

  const CELEBRATION_COLORS = ["#6FE3C4", "#F0A93E", "#E8E6DD"];

  function confettiBurst(originEl, pieceCount) {
    const overlay = document.createElement("div");
    overlay.className = "celebrate-overlay";
    document.body.appendChild(overlay);

    const rect = originEl ? originEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 3, width: 0 };
    const originX = rect.left + rect.width / 2;
    const originY = rect.top;

    const count = pieceCount || 46;
    for (let i = 0; i < count; i++) {
      const piece = document.createElement("div");
      piece.className = "confetti-piece";
      const color = CELEBRATION_COLORS[i % CELEBRATION_COLORS.length];
      const spreadX = originX + (Math.random() - 0.5) * 260;
      const fall = 220 + Math.random() * 200;
      const spin = 180 + Math.random() * 360;
      const duration = 1.1 + Math.random() * 0.9;
      const delay = Math.random() * 0.25;
      piece.style.left = `${spreadX}px`;
      piece.style.top = `${originY}px`;
      piece.style.background = color;
      piece.style.setProperty("--fall-dist", `${fall}px`);
      piece.style.setProperty("--spin", `${spin}deg`);
      piece.style.animationDuration = `${duration}s`;
      piece.style.animationDelay = `${delay}s`;
      overlay.appendChild(piece);
    }

    setTimeout(() => overlay.remove(), 2400);
  }

  function glowBurst(el) {
    if (!el) return;
    el.classList.remove("celeb-glow-target");
    void el.offsetWidth;
    el.classList.add("celeb-glow-target");

    const rect = el.getBoundingClientRect();
    const ring = document.createElement("div");
    ring.className = "celeb-ring";
    ring.style.left = `${rect.left + rect.width / 2 - 30}px`;
    ring.style.top = `${rect.top + rect.height / 2 - 30}px`;
    ring.style.position = "fixed";
    ring.style.zIndex = "9999";
    ring.style.pointerEvents = "none";
    document.body.appendChild(ring);
    setTimeout(() => ring.remove(), 950);

    setTimeout(() => el.classList.remove("celeb-glow-target"), 3300);
  }

  function celebrate(el) {
    glowBurst(el);
    confettiBurst(el);
  }

  window.NutriApp.animations = { pulseElement, revealTabs, celebrate, confettiBurst, glowBurst };
})();
