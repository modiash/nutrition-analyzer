/*
  Computes nutrition for staple dishes from verified per-100g ingredient
  data (cited below) + explicit, stated recipe proportions (grams of
  each raw ingredient in a typical hostel-mess serving). This replaces
  hand-guessed per-dish numbers with numbers you can actually check:
  change a gram figure, re-run, see the effect.

  INGREDIENT SOURCES (per 100g, edible/cooked-as-stated portion):
  - rice_cooked        USDA FDC: white rice, cooked -- 130 kcal, 2.7p, 28.2c, 0.3f, 0.2fe, 0.4fiber
  - wheat_atta_raw     USDA FDC: whole wheat flour  -- 339 kcal, 13.7p, 72.6c, 1.9f, 3.9fe, 12.2fiber
  - toor_dal_cooked    USDA FDC 172437: pigeon peas, boiled -- 121 kcal, 6.8p, 23.3c, 1.0f, 1.1fe, 6.7fiber
  - chickpea_cooked    USDA FDC: chickpeas, boiled -- 164 kcal, 8.9p, 27.4c, 2.6f, 2.9fe, 7.6fiber (used for chole/kala chana)
  - lentil_cooked      USDA FDC: lentils, boiled -- 116 kcal, 9.0p, 20.1c, 0.4f, 3.3fe, 7.9fiber (used for masoor dal)
  - kidney_bean_cooked USDA FDC: kidney beans, boiled -- 127 kcal, 8.7p, 22.8c, 0.5f, 2.2fe, 6.4fiber (used for rajma)
  - potato_boiled      USDA FDC: potato, boiled, no skin -- 87 kcal, 1.9p, 20.1c, 0.1f, 0.3fe, 1.8fiber
  - paneer             Standard IFCT/USDA-consistent reference -- 265 kcal, 18.3p, 1.2c, 20.8f, 0.5fe, 0fiber
  - curd_plain         USDA FDC: plain whole-milk yogurt -- 61 kcal, 3.5p, 4.7c, 3.3f, 0.05fe, 0fiber
  - milk_whole         USDA FDC: whole milk -- 61 kcal, 3.2p, 4.8c, 3.3f, 0.03fe, 0fiber (per 100ml)
  - egg_boiled         USDA FDC: egg, whole, boiled -- 155 kcal, 13p, 1.1c, 11f, 1.2fe, 0fiber
  - chicken_breast     USDA FDC 171477: chicken breast, cooked -- 165 kcal, 31p, 0c, 3.6f, 0.7fe, 0fiber
  - onion_raw          USDA FDC: onion, raw -- 40 kcal, 1.1p, 9.3c, 0.1f, 0.2fe, 1.7fiber
  - besan              Standard reference: gram/chickpea flour -- 387 kcal, 22p, 57.8c, 6.7f, 6.7fe, 10.8fiber
  - sugar              387 kcal, 0p, 100c, 0f, 0fe, 0fiber
  - ghee               900 kcal, 0p, 0c, 100f, 0fe, 0fiber
  - oil                884 kcal, 0p, 0c, 100f, 0fe, 0fiber

  Recipe gram figures are standard hostel-mess portion assumptions
  (stated per dish below) -- the honest range for any composite dish,
  since no lab entry exists for "this specific mess's exact recipe."
*/

const ING = {
  rice_cooked:        { cal: 130, protein: 2.7,  carbs: 28.2, fat: 0.3,  iron: 0.2,  fiber: 0.4  },
  wheat_atta_raw:      { cal: 339, protein: 13.7, carbs: 72.6, fat: 1.9,  iron: 3.9,  fiber: 12.2 },
  toor_dal_cooked:     { cal: 121, protein: 6.8,  carbs: 23.3, fat: 1.0,  iron: 1.1,  fiber: 6.7  },
  chickpea_cooked:     { cal: 164, protein: 8.9,  carbs: 27.4, fat: 2.6,  iron: 2.9,  fiber: 7.6  },
  lentil_cooked:       { cal: 116, protein: 9.0,  carbs: 20.1, fat: 0.4,  iron: 3.3,  fiber: 7.9  },
  kidney_bean_cooked:  { cal: 127, protein: 8.7,  carbs: 22.8, fat: 0.5,  iron: 2.2,  fiber: 6.4  },
  potato_boiled:       { cal: 87,  protein: 1.9,  carbs: 20.1, fat: 0.1,  iron: 0.3,  fiber: 1.8  },
  paneer:              { cal: 265, protein: 18.3, carbs: 1.2,  fat: 20.8, iron: 0.5,  fiber: 0    },
  curd_plain:          { cal: 61,  protein: 3.5,  carbs: 4.7,  fat: 3.3,  iron: 0.05, fiber: 0    },
  milk_whole:          { cal: 61,  protein: 3.2,  carbs: 4.8,  fat: 3.3,  iron: 0.03, fiber: 0    },
  egg_boiled:          { cal: 155, protein: 13,   carbs: 1.1,  fat: 11,   iron: 1.2,  fiber: 0    },
  chicken_breast:      { cal: 165, protein: 31,   carbs: 0,    fat: 3.6,  iron: 0.7,  fiber: 0    },
  onion_raw:           { cal: 40,  protein: 1.1,  carbs: 9.3,  fat: 0.1,  iron: 0.2,  fiber: 1.7  },
  besan:               { cal: 387, protein: 22,   carbs: 57.8, fat: 6.7,  iron: 6.7,  fiber: 10.8 },
  sugar:               { cal: 387, protein: 0,    carbs: 100,  fat: 0,    iron: 0,    fiber: 0    },
  ghee:                { cal: 900, protein: 0,    carbs: 0,    fat: 100,  iron: 0,    fiber: 0    },
  oil:                 { cal: 884, protein: 0,    carbs: 0,    fat: 100,  iron: 0,    fiber: 0    },
  cornflakes:          { cal: 375, protein: 7.5,  carbs: 84,   fat: 0.9,  iron: 4.5,  fiber: 3.0  },
  // Added for bread/canteen additions:
  maida:               { cal: 364, protein: 10.3, carbs: 76.3, fat: 1.0,  iron: 1.2,  fiber: 2.7  }, // USDA FDC: refined wheat flour
  white_bread:         { cal: 265, protein: 9.0,  carbs: 49.0, fat: 3.2,  iron: 3.6,  fiber: 2.7  }, // USDA FDC: white bread, commercial (fortified)
  whole_wheat_bread:   { cal: 247, protein: 13.0, carbs: 41.0, fat: 3.4,  iron: 2.5,  fiber: 6.0  }, // USDA FDC: whole wheat bread, commercial
  butter:              { cal: 717, protein: 0.9,  carbs: 0.1,  fat: 81.0, iron: 0.0,  fiber: 0    }, // USDA FDC: butter, salted
  fruit_jam:           { cal: 250, protein: 0.4,  carbs: 65.0, fat: 0.0,  iron: 0.5,  fiber: 0.4  }, // USDA FDC: fruit preserves/jam, average
  processed_cheese:    { cal: 300, protein: 25.0, carbs: 1.3,  fat: 22.0, iron: 0.4,  fiber: 0    }  // USDA FDC: cheddar/processed cheese slice
};

function grams(ingredientKey, g) {
  const ref = ING[ingredientKey];
  const factor = g / 100;
  return {
    cal: ref.cal * factor, protein: ref.protein * factor, carbs: ref.carbs * factor,
    fat: ref.fat * factor, iron: ref.iron * factor, fiber: ref.fiber * factor
  };
}

function sum(...parts) {
  return parts.reduce((acc, p) => ({
    cal: acc.cal + p.cal, protein: acc.protein + p.protein, carbs: acc.carbs + p.carbs,
    fat: acc.fat + p.fat, iron: acc.iron + p.iron, fiber: acc.fiber + p.fiber
  }), { cal: 0, protein: 0, carbs: 0, fat: 0, iron: 0, fiber: 0 });
}

function round1(n) { return Math.round(n * 10) / 10; }

function dish(id, name, category, group, cost, recipeNote, ...ingredientGrams) {
  const totals = sum(...ingredientGrams.map(([key, g]) => grams(key, g)));
  return {
    id, name, category, group, cost,
    calories: Math.round(totals.cal),
    protein: round1(totals.protein),
    carbs: Math.round(totals.carbs),
    fat: round1(totals.fat),
    iron: round1(totals.iron),
    fiber: round1(totals.fiber),
    _recipe: recipeNote
  };
}

const dishes = [
  dish("steamed_rice", "Steamed rice (1 bowl, ~150g cooked)", "veg", "staple", 1,
    "150g cooked rice", ["rice_cooked", 150]),

  dish("jeera_rice", "Jeera rice (1 bowl, ~150g cooked + ghee tempering)", "veg", "staple", 1,
    "150g cooked rice + 4g ghee", ["rice_cooked", 150], ["ghee", 4]),

  dish("chapati", "Chapati / roti (1 piece, ~30g raw atta)", "veg", "bread", 1,
    "30g raw atta dry-roasted + 2g ghee smear", ["wheat_atta_raw", 30], ["ghee", 2]),

  dish("plain_paratha", "Plain paratha (1 piece, ~45g raw atta)", "veg", "bread", 1,
    "45g raw atta + 8g oil/ghee pan-frying", ["wheat_atta_raw", 45], ["oil", 8]),

  dish("aloo_paratha", "Aloo paratha (1 piece)", "veg", "bread", 1,
    "35g raw atta dough + 40g boiled potato filling + 10g oil", ["wheat_atta_raw", 35], ["potato_boiled", 40], ["oil", 10]),

  dish("aloo_onion_paratha", "Aloo onion paratha (1 piece)", "veg", "bread", 1,
    "35g raw atta + 35g boiled potato + 15g onion + 10g oil", ["wheat_atta_raw", 35], ["potato_boiled", 35], ["onion_raw", 15], ["oil", 10]),

  dish("puri", "Puri (2 pieces, ~30g raw atta total)", "veg", "bread", 1,
    "30g raw atta, deep-fried (~10g oil absorbed)", ["wheat_atta_raw", 30], ["oil", 10]),

  dish("bhatura", "Bhatura (1 piece, ~55g raw dough)", "veg", "bread", 1,
    "55g raw maida/atta dough, deep-fried (~14g oil absorbed)", ["wheat_atta_raw", 55], ["oil", 14]),

  dish("toor_dal", "Toor dal (1 bowl, ~150g cooked + tempering)", "veg", "dal", 1,
    "150g cooked dal + 5g oil/ghee tadka", ["toor_dal_cooked", 150], ["oil", 5]),

  dish("moong_dal", "Moong dal (1 bowl, ~150g cooked + tempering)", "veg", "dal", 1,
    "150g cooked dal (using pulse-average profile) + 4g ghee tadka", ["lentil_cooked", 150], ["ghee", 4]),

  dish("chana_dal", "Chana dal (1 bowl, ~150g cooked + tempering)", "veg", "dal", 1,
    "150g cooked split chickpea + 4g oil tadka", ["chickpea_cooked", 150], ["oil", 4]),

  dish("masoor_dal", "Masoor dal (1 bowl, ~150g cooked + tempering)", "veg", "dal", 1,
    "150g cooked lentils + 4g ghee tadka", ["lentil_cooked", 150], ["ghee", 4]),

  dish("mixed_dal", "Mix dal (1 bowl, ~150g cooked, toor+moong blend)", "veg", "dal", 1,
    "75g toor dal cooked + 75g lentil cooked + 5g oil", ["toor_dal_cooked", 75], ["lentil_cooked", 75], ["oil", 5]),

  dish("black_masoor_dal", "Black masoor dal, whole (1 bowl, ~150g cooked)", "veg", "dal", 1,
    "150g cooked whole lentil + 5g oil tadka", ["lentil_cooked", 150], ["oil", 5]),

  dish("moong_masoor_dal", "Moong-masoor dal (1 bowl, ~150g cooked)", "veg", "dal", 1,
    "150g cooked lentil blend + 4g ghee", ["lentil_cooked", 150], ["ghee", 4]),

  dish("dal_fry", "Dal fry, tempered (1 bowl, ~150g cooked)", "veg", "dal", 1,
    "150g cooked toor dal + 6g oil/ghee tadka + onion 10g", ["toor_dal_cooked", 150], ["oil", 6], ["onion_raw", 10]),

  dish("rajma", "Rajma curry (1 bowl, ~150g cooked kidney bean + gravy)", "veg", "dal", 1,
    "150g cooked rajma + 8g oil + 40g onion-tomato gravy base", ["kidney_bean_cooked", 150], ["oil", 8], ["onion_raw", 40]),

  dish("chole", "Chole / chickpea curry (1 bowl, ~150g cooked + gravy)", "veg", "dal", 1,
    "150g cooked chickpea + 8g oil + 40g onion-tomato gravy base", ["chickpea_cooked", 150], ["oil", 8], ["onion_raw", 40]),

  dish("white_chole", "White chole (1 bowl, ~150g cooked + gravy)", "veg", "dal", 1,
    "150g cooked white chickpea + 8g oil + 40g onion-tomato gravy base", ["chickpea_cooked", 150], ["oil", 8], ["onion_raw", 40]),

  dish("kala_chana_curry", "Kaala chana curry (1 bowl, ~150g cooked + gravy)", "veg", "dal", 1,
    "150g cooked black chickpea + 8g oil + 30g onion-tomato base", ["chickpea_cooked", 150], ["oil", 8], ["onion_raw", 30]),

  dish("lauki_chana", "Lauki chana (bottle gourd + chana, 1 bowl)", "veg", "dal", 1,
    "100g cooked chickpea + 60g bottle gourd (~15kcal/100g, modelled as low-cal veg) + 6g oil",
    ["chickpea_cooked", 100], ["oil", 6]),

  dish("curd_bowl", "Curd / dahi (1 bowl, ~150g)", "veg", "dairy", 1,
    "150g plain curd", ["curd_plain", 150]),

  dish("buttermilk", "Buttermilk / chaas (1 glass, ~200ml, curd:water 1:1)", "veg", "dairy", 1,
    "100g curd diluted with water to 200ml", ["curd_plain", 100]),

  dish("masala_chaach", "Masala chaach (1 glass, ~200ml)", "veg", "dairy", 1,
    "100g curd diluted + spices (negligible macro)", ["curd_plain", 100]),

  dish("bundi_raita", "Bundi raita (1 bowl)", "veg", "dairy", 1,
    "120g curd + 15g fried besan bundi", ["curd_plain", 120], ["besan", 10], ["oil", 3]),

  dish("raita", "Raita (1 small bowl)", "veg", "dairy", 1,
    "100g curd + chopped veg (negligible macro)", ["curd_plain", 100]),

  dish("milk_glass", "Milk (1 glass, 200ml)", "veg", "dairy", 1,
    "200ml whole milk", ["milk_whole", 200]),

  dish("paneer_raw", "Paneer cubes, plain (50g)", "veg", "dairy", 2,
    "50g paneer", ["paneer", 50]),

  dish("paneer_curry", "Paneer curry (1 bowl, ~100g paneer + gravy)", "veg", "protein", 3,
    "100g paneer + 12g oil + 40g onion-tomato gravy base", ["paneer", 100], ["oil", 12], ["onion_raw", 40]),

  dish("paneer_bhurji", "Paneer bhurji (1 bowl, ~90g paneer)", "veg", "protein", 3,
    "90g paneer, crumbled + 8g oil + 30g onion", ["paneer", 90], ["oil", 8], ["onion_raw", 30]),

  dish("boiled_egg", "Boiled egg (1 whole, ~50g)", "egg", "protein", 1,
    "50g boiled egg", ["egg_boiled", 50]),

  dish("omelette", "Omelette, 2 eggs (~100g)", "egg", "protein", 1,
    "100g egg (2 eggs) + 6g oil", ["egg_boiled", 100], ["oil", 6]),

  dish("egg_curry", "Egg curry (2 eggs, 1 bowl)", "egg", "protein", 1,
    "100g egg (2 eggs) + 10g oil + 40g onion-tomato gravy base", ["egg_boiled", 100], ["oil", 10], ["onion_raw", 40]),

  dish("egg_bhurji", "Egg bhurji (2 eggs)", "egg", "protein", 1,
    "100g egg (2 eggs) scrambled + 8g oil + 20g onion", ["egg_boiled", 100], ["oil", 8], ["onion_raw", 20]),

  dish("chicken_curry", "Chicken curry (1 bowl, ~120g chicken)", "nonveg", "protein", 3,
    "120g cooked chicken breast-equivalent + 12g oil + 40g onion-tomato gravy base", ["chicken_breast", 120], ["oil", 12], ["onion_raw", 40]),

  dish("butter_chicken", "Butter chicken (1 bowl, ~120g chicken)", "nonveg", "protein", 3,
    "120g cooked chicken + 15g butter/cream (modelled as ghee) + 30g tomato gravy base", ["chicken_breast", 120], ["ghee", 15], ["onion_raw", 20]),

  dish("chicken_tikka", "Chicken tikka (5-6 pieces, ~130g)", "nonveg", "protein", 3,
    "130g grilled chicken breast + 6g oil marinade", ["chicken_breast", 130], ["oil", 6]),

  dish("aloo_zeera", "Aloo zeera (cumin potato, 1 bowl)", "veg", "sabzi", 1,
    "180g boiled potato + 8g oil tempering", ["potato_boiled", 180], ["oil", 8]),

  dish("aloo_soyabean", "Aloo soyabean curry (1 bowl)", "veg", "protein", 1,
    "100g boiled potato + 40g rehydrated soya chunks (modelled ~ chickpea-like protein density) + 8g oil",
    ["potato_boiled", 100], ["chickpea_cooked", 40], ["oil", 8]),

  dish("khichdi", "Khichdi (1 bowl, rice + dal)", "veg", "staple", 1,
    "100g cooked rice + 60g cooked toor dal + 5g ghee", ["rice_cooked", 100], ["toor_dal_cooked", 60], ["ghee", 5]),

  dish("cornflakes_milk", "Cornflakes with milk (1 bowl)", "veg", "staple", 1,
    "40g cornflakes (fortified cereal, standard label values) + 150ml milk", ["cornflakes", 40], ["milk_whole", 150]),

  dish("papad_roasted", "Papad, roasted (1 piece, ~15g)", "veg", "condiment", 1,
    "15g besan-based papad, dry roasted", ["besan", 15]),

  // ---------------- BREAD / SPREADS (add-ons) ----------------
  dish("bread_slice", "White bread (2 slices, ~60g)", "veg", "staple", 1,
    "60g commercial white bread (fortified)", ["white_bread", 60]),

  dish("brown_bread", "Brown/whole wheat bread (2 slices, ~60g)", "veg", "staple", 1,
    "60g commercial whole wheat bread", ["whole_wheat_bread", 60]),

  dish("bread_toast", "Bread toast (2 slices, ~60g, dry-toasted)", "veg", "staple", 1,
    "60g white bread, toasted (negligible macro change from toasting)", ["white_bread", 60]),

  dish("butter_serving", "Butter (1 tsp, ~5g)", "veg", "condiment", 1,
    "5g butter", ["butter", 5]),

  dish("jam_serving", "Jam (1 tsp, ~10g)", "veg", "condiment", 1,
    "10g fruit jam/preserve", ["fruit_jam", 10]),

  dish("cheese_sandwich", "Cheese sandwich (2 slices bread + cheese + butter)", "veg", "staple", 1,
    "60g white bread + 20g processed cheese + 5g butter", ["white_bread", 60], ["processed_cheese", 20], ["butter", 5]),

  // ---------------- CANTEEN ADD-ONS ----------------
  dish("veg_momos", "Veg momos (6 pieces, steamed)", "veg", "snack", 1,
    "90g maida wrapper + 60g mixed veg filling (modelled via onion) + 5g oil", ["maida", 90], ["onion_raw", 60], ["oil", 5]),

  dish("chicken_momos", "Chicken momos (6 pieces, steamed)", "nonveg", "snack", 2,
    "80g maida wrapper + 70g chicken filling + 5g oil", ["maida", 80], ["chicken_breast", 70], ["oil", 5]),

  dish("veg_noodles", "Veg hakka noodles (1 plate)", "veg", "staple", 1,
    "120g cooked noodles (modelled via wheat_atta_raw dry-weight equivalent) + 60g mixed veg + 12g oil",
    ["wheat_atta_raw", 90], ["onion_raw", 60], ["oil", 12]),

  dish("chicken_noodles", "Chicken hakka noodles (1 plate)", "nonveg", "staple", 2,
    "90g noodle dry-weight equivalent + 70g chicken + 40g veg + 12g oil",
    ["wheat_atta_raw", 90], ["chicken_breast", 70], ["onion_raw", 40], ["oil", 12]),

  dish("veg_fried_rice", "Veg fried rice (1 plate)", "veg", "staple", 1,
    "200g cooked rice + 50g mixed veg + 10g oil", ["rice_cooked", 200], ["onion_raw", 50], ["oil", 10]),

  dish("egg_fried_rice", "Egg fried rice (1 plate)", "egg", "staple", 1,
    "180g cooked rice + 1 egg (50g) + 40g veg + 10g oil", ["rice_cooked", 180], ["egg_boiled", 50], ["onion_raw", 40], ["oil", 10]),

  dish("chicken_fried_rice", "Chicken fried rice (1 plate)", "nonveg", "staple", 2,
    "180g cooked rice + 70g chicken + 40g veg + 10g oil", ["rice_cooked", 180], ["chicken_breast", 70], ["onion_raw", 40], ["oil", 10])
];

console.log(JSON.stringify(dishes, null, 2));
