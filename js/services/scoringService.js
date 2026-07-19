/*
  scoringService.js
  ------------------
  Owns all scoring logic. Kept separate from UI and data so the scoring
  method itself can be inspected, tested, or defended on its own terms.

  Method (documented so it's defensible, not a black box):
  1. Sum logged foods into daily totals per nutrient.
  2. For each nutrient, compute % of RDA achieved. Bucket into
     low (<50%), moderate (50-85%), adequate (85-115%), high (>115%).
     Calories/fat/carbs additionally flag "excess" above 130% since
     over-shooting those has a distinct downside from under-shooting.
  3. Overall day score (0-100) is a WEIGHTED average of per-nutrient
     adequacy, not a simple mean — protein, iron and fiber are weighted
     higher because they are the nutrients hostel diets most reliably
     miss, and because under-consumption of them has the clearest
     health cost for this age group (muscle/immune function, anaemia
     risk, gut health). Calories and fat are weighted lower and are
     capped at 100 even if over-shot, since "more than enough calories"
     shouldn't inflate the score the way "enough protein" should.
  4. Refined-carb flag: computed separately from the RDA comparison.
     We tag each food's group as refined-leaning (snack, sweet, and
     white-staple items like puri/bread/biscuits) vs whole (dal,
     sabzi, fruit, whole staples). If refined-leaning calories exceed
     40% of total carb calories, we flag "high refined carbs" — this
     is a proportion-based check, not tied to RDA, because there is no
     single RDA number for refined carbs.
*/

window.NutriApp = window.NutriApp || {};

(function () {
  const REFINED_GROUPS = new Set(["snack", "sweet"]);
  const REFINED_ITEM_IDS = new Set([
    "puri", "bread_slice", "biscuits", "samosa", "pakora", "maggi",
    "chips", "cold_drink", "gulab_jamun", "kheer", "halwa", "ice_cream",
    "white_rice_excess"
  ]);

  const NUTRIENT_WEIGHTS = {
    protein: 0.28,
    iron: 0.22,
    fiber: 0.20,
    calories: 0.12,
    carbs: 0.09,
    fat: 0.09
  };

  function computeDailyTotals(loggedItems) {
    const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, iron: 0, fiber: 0 };
    loggedItems.forEach(({ food, qty }) => {
      const q = qty || 1;
      totals.calories += food.calories * q;
      totals.protein += food.protein * q;
      totals.carbs += food.carbs * q;
      totals.fat += food.fat * q;
      totals.iron += food.iron * q;
      totals.fiber += food.fiber * q;
    });
    return totals;
  }

  function bucketFor(nutrient, pct) {
    if (pct < 50) return "low";
    if (pct < 85) return "moderate";
    if (pct <= 130) return "adequate";
    // Above 130%: for calories/fat/carbs this is an excess flag,
    // for protein/iron/fiber it's simply "high" and not penalised.
    if (["calories", "fat", "carbs"].includes(nutrient)) return "excess";
    return "high";
  }

  function computeScore(totals, rdaProfile) {
    const perNutrient = {};
    let weightedSum = 0;

    Object.keys(NUTRIENT_WEIGHTS).forEach((nutrient) => {
      const target = rdaProfile[nutrient];
      const actual = totals[nutrient];
      const pct = target > 0 ? (actual / target) * 100 : 0;
      const bucket = bucketFor(nutrient, pct);
      perNutrient[nutrient] = { pct: Math.round(pct), bucket, actual: Math.round(actual * 10) / 10, target };

      // Scoring contribution: adequacy is rewarded up to 100%, capped
      // there so overshooting calories/fat doesn't inflate the score.
      // For protein/iron/fiber, modest overshoot is still capped at
      // 100 for scoring purposes (health benefit plateaus), but is
      // never penalised.
      const contribution = Math.min(pct, 100);
      weightedSum += contribution * NUTRIENT_WEIGHTS[nutrient];
    });

    const overallScore = Math.round(weightedSum);
    return { overallScore, perNutrient };
  }

  function refinedCarbCheck(loggedItems, totals) {
    let refinedCarbGrams = 0;
    loggedItems.forEach(({ food, qty }) => {
      const q = qty || 1;
      if (REFINED_GROUPS.has(food.group) || REFINED_ITEM_IDS.has(food.id)) {
        refinedCarbGrams += food.carbs * q;
      }
    });
    const ratio = totals.carbs > 0 ? refinedCarbGrams / totals.carbs : 0;
    return { ratio: Math.round(ratio * 100), flagged: ratio > 0.4 };
  }

  function generateFeedback(totals, loggedItems, rdaProfile) {
    const { perNutrient } = computeScore(totals, rdaProfile);
    const feedback = [];

    if (perNutrient.protein.bucket === "low") {
      feedback.push({ type: "deficiency", nutrient: "protein", message: "Low protein today — your muscles and immune system need more than this to recover and function well." });
    } else if (perNutrient.protein.bucket === "moderate") {
      feedback.push({ type: "watch", nutrient: "protein", message: "Protein is a bit under target — one more serving of dal, egg, curd or paneer would close the gap." });
    }

    if (perNutrient.iron.bucket === "low") {
      feedback.push({ type: "deficiency", nutrient: "iron", message: "Iron intake is low — over time this raises fatigue and anaemia risk, especially relevant if you menstruate." });
    } else if (perNutrient.iron.bucket === "moderate") {
      feedback.push({ type: "watch", nutrient: "iron", message: "Iron is under target — leafy sabzi, chana, or jaggery alongside vitamin C (like a citrus fruit) helps absorption." });
    }

    if (perNutrient.fiber.bucket === "low") {
      feedback.push({ type: "deficiency", nutrient: "fiber", message: "Very little fiber today — this affects digestion and how full you feel. Add a fruit, salad, or whole dal." });
    } else if (perNutrient.fiber.bucket === "moderate") {
      feedback.push({ type: "watch", nutrient: "fiber", message: "Fiber is a little low — an extra fruit or a sprouts bowl would help." });
    }

    if (perNutrient.calories.bucket === "low") {
      feedback.push({ type: "deficiency", nutrient: "calories", message: "You're under-eating for the day overall — this isn't a weight-loss win if it's unintentional, it just means less energy to study and train." });
    } else if (perNutrient.calories.bucket === "excess") {
      feedback.push({ type: "watch", nutrient: "calories", message: "Calorie intake is running high today relative to a typical student's needs." });
    }

    const refined = refinedCarbCheck(loggedItems, totals);
    if (refined.flagged) {
      feedback.push({ type: "watch", nutrient: "carbs", message: `High refined carbs — about ${refined.ratio}% of your carbs came from fried snacks, sweets, or maida items rather than whole grains or dal.` });
    }

    if (feedback.length === 0) {
      feedback.push({ type: "positive", nutrient: "overall", message: "Solid, balanced day — your macros and micronutrients are all in a healthy range." });
    }

    return feedback;
  }

  function suggestImprovements(totals, rdaProfile, loggedItems, foodDatabase) {
    const { perNutrient } = computeScore(totals, rdaProfile);
    const suggestions = [];
    const loggedIds = new Set(loggedItems.map((i) => i.food.id));

    function cheapestFor(nutrient, minValue) {
      return foodDatabase
        .filter((f) => f[nutrient] >= minValue && f.cost === 1 && !loggedIds.has(f.id))
        .sort((a, b) => b[nutrient] / b.calories - a[nutrient] / a.calories)
        .slice(0, 3);
    }

    if (perNutrient.protein.bucket === "low" || perNutrient.protein.bucket === "moderate") {
      suggestions.push({ nutrient: "protein", items: cheapestFor("protein", 5) });
    }
    if (perNutrient.iron.bucket === "low" || perNutrient.iron.bucket === "moderate") {
      suggestions.push({ nutrient: "iron", items: cheapestFor("iron", 1.5) });
    }
    if (perNutrient.fiber.bucket === "low" || perNutrient.fiber.bucket === "moderate") {
      suggestions.push({ nutrient: "fiber", items: cheapestFor("fiber", 3) });
    }

    return suggestions;
  }

  window.NutriApp.scoringService = {
    computeDailyTotals,
    computeScore,
    generateFeedback,
    suggestImprovements,
    refinedCarbCheck
  };
})();
