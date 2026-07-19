/*
  particles.js
  -------------
  Renders the rising-ember particle background used across the whole
  app (the "heavy motion" signature from Concept A). Self-contained --
  just call init() once against a canvas element.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function init(canvasId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = document.documentElement.scrollHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const colors = ["111,227,196", "240,169,62", "226,75,74"];
    const particles = Array.from({ length: 70 }, () => spawn());

    function spawn() {
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.6 + 0.4,
        vy: -(Math.random() * 0.3 + 0.06),
        vx: (Math.random() - 0.5) * 0.12,
        a: Math.random() * 0.45 + 0.08,
        c: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx;
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * window.innerWidth;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.c},${p.a})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  window.NutriApp.particles = { init };
})();
