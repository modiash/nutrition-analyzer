/*
  profileService.js
  -------------------
  Turns a student's actual body stats into actual targets, instead of
  a generic male/female average.

  BMR: Mifflin-St Jeor equation (the modern standard, more accurate
  across body types than the older Harris-Benedict formula):
    male:   10*weight(kg) + 6.25*height(cm) - 5*age + 5
    female: 10*weight(kg) + 6.25*height(cm) - 5*age - 161

  TDEE = BMR x activity multiplier (standard Katch-McArdle activity
  bands, same ones used across sports nutrition guidance):
    sedentary   1.2   little/no exercise, mostly classes+study
    light       1.375 light exercise 1-3 days/week
    moderate    1.55  moderate exercise 3-5 days/week
    active      1.725 hard exercise 6-7 days/week

  Protein target: 1.0g per kg bodyweight as the baseline (ICMR-NIN
  general adult RDA is ~0.8-1g/kg; we use the upper end since this
  audience skews toward active students, and bump to 1.2g/kg at the
  "active" activity band to reflect higher recovery need).

  Iron target: ICMR-NIN 2020 adult bands (19mg male, 29mg female,
  accounting for menstrual iron loss) — held constant across weight,
  since iron need tracks physiology, not body size.

  Fiber target: 14g per 1000 kcal (the standard clinical rule of thumb
  used by ICMR-NIN and USDA alike), so a bigger eater also gets a
  proportionally higher fiber target.

  Fat/carbs: fat at 27% of total calories, carbs fill the remainder —
  within normal ICMR-NIN macronutrient distribution ranges.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  const ACTIVITY_MULTIPLIER = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725
  };

  const IRON_BY_SEX = { male: 19, female: 29 };

  function computeBMR(profile) {
    const { sex, weightKg, heightCm, age } = profile;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return sex === "female" ? base - 161 : base + 5;
  }

  function computeTargets(profile) {
    const bmr = computeBMR(profile);
    const multiplier = ACTIVITY_MULTIPLIER[profile.activity] || ACTIVITY_MULTIPLIER.moderate;
    const calories = Math.round(bmr * multiplier);

    const proteinPerKg = profile.activity === "active" ? 1.2 : 1.0;
    const protein = Math.round(profile.weightKg * proteinPerKg);

    const fat = Math.round((calories * 0.27) / 9);
    const proteinCals = protein * 4;
    const fatCals = fat * 9;
    const carbs = Math.round(Math.max(calories - proteinCals - fatCals, 0) / 4);

    const iron = IRON_BY_SEX[profile.sex] || IRON_BY_SEX.male;
    const fiber = Math.round((calories / 1000) * 14);

    return { calories, protein, carbs, fat, iron, fiber, bmr: Math.round(bmr) };
  }

  function validateProfile(profile) {
    const errors = [];
    if (!profile.age || profile.age < 14 || profile.age > 40) errors.push("Enter an age between 14 and 40.");
    if (!profile.weightKg || profile.weightKg < 30 || profile.weightKg > 150) errors.push("Enter a weight between 30 and 150 kg.");
    if (!profile.heightCm || profile.heightCm < 120 || profile.heightCm > 220) errors.push("Enter a height between 120 and 220 cm.");
    if (!["male", "female"].includes(profile.sex)) errors.push("Select a sex for target calculation.");
    if (!ACTIVITY_MULTIPLIER[profile.activity]) errors.push("Select an activity level.");
    return errors;
  }

  window.NutriApp.profileService = { computeBMR, computeTargets, validateProfile, ACTIVITY_MULTIPLIER };
})();
