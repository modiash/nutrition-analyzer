/*
  mealBuilder.js
  ---------------
  Renders the food search + "thali" meal log. Pure render + event
  wiring — no scoring math lives here, it all comes from scoringService
  via main.js.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function groupIcon(group) {
    const map = {
      staple: "ti-bowl", dal: "ti-soup", sabzi: "ti-leaf", protein: "ti-egg",
      dairy: "ti-milk", fruit: "ti-apple", snack: "ti-cookie", sweet: "ti-candy",
      beverage: "ti-cup", bread: "ti-bread"
    };
    return map[group] || "ti-tools-kitchen-2";
  }

  function renderSearch(container, foodDatabase, onAdd) {
    const wrap = document.createElement("div");
    wrap.className = "search-wrap";
    wrap.innerHTML = `
      <input type="text" class="food-search" placeholder="Search mess food e.g. dal, roti, egg, paneer..." />
      <div class="search-results"></div>
    `;
    container.appendChild(wrap);

    const input = wrap.querySelector(".food-search");
    const results = wrap.querySelector(".search-results");

    function showResults(query) {
      results.innerHTML = "";
      if (!query) { results.classList.remove("open"); return; }
      const q = query.toLowerCase();
      const matches = foodDatabase.filter((f) => f.name.toLowerCase().includes(q)).slice(0, 8);
      if (matches.length === 0) {
        results.innerHTML = `<div class="search-empty">No match. Try a different word.</div>`;
        results.classList.add("open");
        return;
      }
      matches.forEach((f) => {
        const row = document.createElement("div");
        row.className = "search-row";
        row.innerHTML = `
          <i class="ti ${groupIcon(f.group)}" aria-hidden="true"></i>
          <span class="search-row-name">${f.name}</span>
          <span class="search-row-cat cat-${f.category}">${f.category === "nonveg" ? "non-veg" : f.category}</span>
        `;
        row.addEventListener("click", () => {
          onAdd(f);
          input.value = "";
          results.innerHTML = "";
          results.classList.remove("open");
        });
        results.appendChild(row);
      });
      results.classList.add("open");
    }

    input.addEventListener("input", (e) => showResults(e.target.value));
    input.addEventListener("focus", (e) => { if (e.target.value) showResults(e.target.value); });
    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) results.classList.remove("open");
    });
  }

  function renderThali(container, loggedItems, onRemove, onQtyChange) {
    const wrap = document.createElement("div");
    wrap.className = "thali-wrap";

    const plate = document.createElement("div");
    plate.className = "thali-plate";

    if (loggedItems.length === 0) {
      plate.innerHTML = `<div class="thali-empty"><i class="ti ti-tools-kitchen-2" aria-hidden="true"></i><p>Your thali is empty. Search above to log today's meals.</p></div>`;
    } else {
      const compartments = document.createElement("div");
      compartments.className = "thali-compartments";
      loggedItems.forEach((item, idx) => {
        const comp = document.createElement("div");
        comp.className = `compartment cat-fill-${item.food.category}`;
        comp.style.animationDelay = `${idx * 60}ms`;
        comp.innerHTML = `
          <div class="compartment-fill"></div>
          <div class="compartment-content">
            <i class="ti ${groupIcon(item.food.group)}" aria-hidden="true"></i>
            <span class="compartment-name">${item.food.name.split(" (")[0]}</span>
            <div class="compartment-qty">
              <button class="qty-btn" data-action="dec" aria-label="Decrease quantity">-</button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" data-action="inc" aria-label="Increase quantity">+</button>
              <button class="qty-remove" data-action="remove" aria-label="Remove item"><i class="ti ti-x" aria-hidden="true"></i></button>
            </div>
          </div>
        `;
        comp.querySelector('[data-action="inc"]').addEventListener("click", () => onQtyChange(idx, item.qty + 1));
        comp.querySelector('[data-action="dec"]').addEventListener("click", () => onQtyChange(idx, Math.max(1, item.qty - 1)));
        comp.querySelector('[data-action="remove"]').addEventListener("click", () => onRemove(idx));
        compartments.appendChild(comp);
      });
      plate.appendChild(compartments);
    }

    wrap.appendChild(plate);
    container.appendChild(wrap);
  }

  function render(container, state, callbacks) {
    container.innerHTML = "";
    const title = document.createElement("h3");
    title.className = "panel-title";
    title.innerHTML = `<i class="ti ti-search" aria-hidden="true"></i> Log today's food`;
    container.appendChild(title);
    renderSearch(container, state.foodDatabase, callbacks.onAdd);

    const thaliTitle = document.createElement("h3");
    thaliTitle.className = "panel-title thali-title";
    thaliTitle.innerHTML = `<i class="ti ti-tools-kitchen-2" aria-hidden="true"></i> Today's thali`;
    container.appendChild(thaliTitle);
    renderThali(container, state.loggedItems, callbacks.onRemove, callbacks.onQtyChange);
  }

  window.NutriApp.mealBuilder = { render };
})();
