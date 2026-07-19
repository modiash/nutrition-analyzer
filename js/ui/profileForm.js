/*
  profileForm.js
  ---------------
  Renders the personalization form and hands validated profile data back
  to main.js via onSave. Pure UI — all target math lives in
  profileService.js.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  function render(container, currentProfile, onSave) {
    container.innerHTML = `
      <div class="profile-card">
        <h3 class="panel-title"><i class="ti ti-user-circle" aria-hidden="true"></i> Your profile</h3>
        <p class="cmp-note">Targets are calculated from your actual body stats (Mifflin-St Jeor BMR), not a generic average. Saved locally on this device under your name -- nothing is sent to a server.</p>
        <div class="profile-grid">
          <label class="field">
            <span>Age (years)</span>
            <input type="number" id="pf-age" min="14" max="40" value="${currentProfile.age || ""}" placeholder="20" />
          </label>
          <label class="field">
            <span>Sex</span>
            <select id="pf-sex">
              <option value="male" ${currentProfile.sex === "male" ? "selected" : ""}>Male</option>
              <option value="female" ${currentProfile.sex === "female" ? "selected" : ""}>Female</option>
            </select>
          </label>
          <label class="field">
            <span>Weight (kg)</span>
            <input type="number" id="pf-weight" min="30" max="150" value="${currentProfile.weightKg || ""}" placeholder="60" />
          </label>
          <label class="field">
            <span>Height (cm)</span>
            <input type="number" id="pf-height" min="120" max="220" value="${currentProfile.heightCm || ""}" placeholder="170" />
          </label>
          <label class="field field-wide">
            <span>Activity level</span>
            <select id="pf-activity">
              <option value="sedentary" ${currentProfile.activity === "sedentary" ? "selected" : ""}>Sedentary — mostly classes, little exercise</option>
              <option value="light" ${currentProfile.activity === "light" ? "selected" : ""}>Light — exercise 1-3 days/week</option>
              <option value="moderate" ${currentProfile.activity === "moderate" ? "selected" : ""}>Moderate — exercise 3-5 days/week</option>
              <option value="active" ${currentProfile.activity === "active" ? "selected" : ""}>Active — hard exercise 6-7 days/week</option>
            </select>
          </label>
        </div>
        <button class="save-profile-btn" id="pf-save"><i class="ti ti-device-floppy" aria-hidden="true"></i> Calculate my targets</button>
        <div class="profile-errors" id="pf-errors"></div>
        <div class="profile-result" id="pf-result"></div>
      </div>
    `;

    document.getElementById("pf-save").addEventListener("click", () => {
      const profile = {
        age: parseInt(document.getElementById("pf-age").value, 10),
        sex: document.getElementById("pf-sex").value,
        weightKg: parseFloat(document.getElementById("pf-weight").value),
        heightCm: parseFloat(document.getElementById("pf-height").value),
        activity: document.getElementById("pf-activity").value
      };
      const errors = window.NutriApp.profileService.validateProfile(profile);
      const errorBox = document.getElementById("pf-errors");
      const resultBox = document.getElementById("pf-result");
      if (errors.length > 0) {
        errorBox.innerHTML = errors.map((e) => `<p class="pf-error"><i class="ti ti-alert-triangle" aria-hidden="true"></i> ${e}</p>`).join("");
        resultBox.innerHTML = "";
        return;
      }
      errorBox.innerHTML = "";
      const targets = window.NutriApp.profileService.computeTargets(profile);
      resultBox.innerHTML = `
        <p class="pf-result-title"><i class="ti ti-check" aria-hidden="true"></i> Targets calculated — BMR ${targets.bmr} kcal, daily target ${targets.calories} kcal</p>
      `;
      onSave(profile, targets);
    });
  }

  window.NutriApp.profileForm = { render };
})();
