/*
  nameGate.js
  ------------
  A "who's using this" screen -- NOT a login, and it never claims to
  be. It exists so two people sharing the same browser/device don't
  overwrite each other's profile, water log, and history. Typing any
  name loads whatever was saved under that name; there's no password
  and no verification. That distinction is stated in the UI itself,
  not just in this comment.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function render(overlayEl, onContinue) {
    const { storageService } = window.NutriApp;
    const knownNames = storageService.listNamespaces().filter((n) => n !== "default");

    overlayEl.innerHTML = `
      <div class="namegate-card">
        <div class="namegate-icon"><i class="ti ti-user-circle" aria-hidden="true"></i></div>
        <h2 class="namegate-title">Who's eating?</h2>
        <p class="namegate-sub">Just keeps your profile, water log, and history separate on this device -- not a real login. Anyone can type any name here.</p>
        <div class="namegate-form">
          <input type="text" class="namegate-input" id="namegate-input" placeholder="Type your name" autocomplete="off" maxlength="30" />
          <button class="namegate-btn" id="namegate-continue"><i class="ti ti-arrow-right" aria-hidden="true"></i> Continue</button>
        </div>
        ${knownNames.length > 0 ? `
          <p class="namegate-known-label">Continue as:</p>
          <div class="namegate-known-list">
            ${knownNames.map((n) => `<button class="namegate-chip" data-name="${n}">${n}</button>`).join("")}
          </div>
        ` : ""}
        ${!storageService.isPersistent ? `<p class="namegate-warning"><i class="ti ti-alert-triangle" aria-hidden="true"></i> This browser is blocking local storage, so nothing will be saved between visits regardless of name.</p>` : ""}
      </div>
    `;

    const input = overlayEl.querySelector("#namegate-input");
    const btn = overlayEl.querySelector("#namegate-continue");

    function submit() {
      const name = input.value.trim();
      if (!name) {
        input.classList.add("namegate-input-error");
        input.placeholder = "Enter a name to continue";
        return;
      }
      onContinue(name);
    }

    btn.addEventListener("click", submit);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    input.addEventListener("input", () => input.classList.remove("namegate-input-error"));

    overlayEl.querySelectorAll(".namegate-chip").forEach((chip) => {
      chip.addEventListener("click", () => onContinue(chip.dataset.name));
    });

    input.focus();
  }

  window.NutriApp.nameGate = { render };
})();
