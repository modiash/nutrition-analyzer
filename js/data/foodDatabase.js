/*
  foodDatabase.js
  ----------------
  Mess/hostel food nutrition dataset. Values are per typical mess
  serving (not per 100g) so students can log food the way they
  actually eat it ("1 bowl dal", "2 roti").

  DATA METHODOLOGY (read this if you're checking accuracy):
  There is no single lab entry anywhere -- USDA, IFCT, or otherwise --
  for a composite home/mess dish like "kadhi pakora" or "veg momos".
  Real nutrition-tracking apps handle this the same way we do here:

  1. STAPLE ITEMS carrying a `note` field (rice, roti, dal, paneer,
     egg, chicken, curd, milk, bread, momos, noodles, fried rice, etc.)
     are COMPUTED from verified per-100g ingredient data (USDA
     FoodData Central, cited in full in build_fooddb.js in this same
     folder) combined with a stated recipe assumption -- e.g. "90g
     maida wrapper + 70g chicken filling + 5g oil" for chicken momos.
     The `note` field shows exactly what was assumed, so you can
     sanity-check or adjust it yourself if a specific vendor's recipe
     differs. This is the auditable, defensible part of the dataset.

  2. Everything else (chutneys, sweets, multi-ingredient specialty
     curries, fruits, most beverages, quick-add thali combos) is a
     reasonable culinary estimate in the same spirit as the computed
     items, but not individually re-verified against a cited
     ingredient breakdown in this pass. Treat these as good-faith
     estimates, not lab data -- flag any specific one to me if you want
     it computed properly from ingredients too.

  category: "veg" | "nonveg" | "egg"
  group: used for suggestion logic (staple, dal, sabzi, protein, dairy,
         fruit, snack, beverage, sweet, bread, condiment)
*/

window.NutriApp = window.NutriApp || {};

window.NutriApp.foodDatabase = [
  { id: "steamed_rice", name: "Steamed rice (1 bowl, ~150g cooked)", category: "veg", group: "staple", calories: 195, protein: 4.1, carbs: 42, fat: 0.5, iron: 0.3, fiber: 0.6, cost: 1, note: "150g cooked rice" },
  { id: "jeera_rice", name: "Jeera rice (1 bowl, ~150g cooked + ghee tempering)", category: "veg", group: "staple", calories: 231, protein: 4.1, carbs: 42, fat: 4.5, iron: 0.3, fiber: 0.6, cost: 1, note: "150g cooked rice + 4g ghee" },
  { id: "chapati", name: "Chapati / roti (1 piece, ~30g raw atta)", category: "veg", group: "bread", calories: 120, protein: 4.1, carbs: 22, fat: 2.6, iron: 1.2, fiber: 3.7, cost: 1, note: "30g raw atta dry-roasted + 2g ghee smear" },
  { id: "plain_paratha", name: "Plain paratha (1 piece, ~45g raw atta)", category: "veg", group: "bread", calories: 223, protein: 6.2, carbs: 33, fat: 8.9, iron: 1.8, fiber: 5.5, cost: 1, note: "45g raw atta + 8g oil/ghee pan-frying" },
  { id: "aloo_paratha", name: "Aloo paratha (1 piece)", category: "veg", group: "bread", calories: 242, protein: 5.6, carbs: 33, fat: 10.7, iron: 1.5, fiber: 5, cost: 1, note: "35g raw atta dough + 40g boiled potato filling + 10g oil" },
  { id: "puri", name: "Puri (2 pieces, ~30g raw atta total)", category: "veg", group: "bread", calories: 190, protein: 4.1, carbs: 22, fat: 10.6, iron: 1.2, fiber: 3.7, cost: 1, note: "30g raw atta, deep-fried (~10g oil absorbed)" },
  { id: "bread_slice", name: "White bread (2 slices, ~60g)", category: "veg", group: "staple", calories: 159, protein: 5.4, carbs: 29, fat: 1.9, iron: 2.2, fiber: 1.6, cost: 1, note: "60g commercial white bread (fortified)" },
  { id: "brown_bread", name: "Brown/whole wheat bread (2 slices, ~60g)", category: "veg", group: "staple", calories: 148, protein: 7.8, carbs: 25, fat: 2, iron: 1.5, fiber: 3.6, cost: 1, note: "60g commercial whole wheat bread" },
  { id: "toor_dal", name: "Toor dal (1 bowl, ~150g cooked + tempering)", category: "veg", group: "dal", calories: 226, protein: 10.2, carbs: 35, fat: 6.5, iron: 1.7, fiber: 10.1, cost: 1, note: "150g cooked dal + 5g oil/ghee tadka" },
  { id: "moong_dal", name: "Moong dal (1 bowl, ~150g cooked + tempering)", category: "veg", group: "dal", calories: 210, protein: 13.5, carbs: 30, fat: 4.6, iron: 4.9, fiber: 11.9, cost: 1, note: "150g cooked dal (using pulse-average profile) + 4g ghee tadka" },
  { id: "chana_dal", name: "Chana dal (1 bowl, ~150g cooked + tempering)", category: "veg", group: "dal", calories: 281, protein: 13.4, carbs: 41, fat: 7.9, iron: 4.4, fiber: 11.4, cost: 1, note: "150g cooked split chickpea + 4g oil tadka" },
  { id: "masoor_dal", name: "Masoor dal (1 bowl, ~150g cooked + tempering)", category: "veg", group: "dal", calories: 210, protein: 13.5, carbs: 30, fat: 4.6, iron: 4.9, fiber: 11.9, cost: 1, note: "150g cooked lentils + 4g ghee tadka" },
  { id: "rajma", name: "Rajma curry (1 bowl, ~150g cooked kidney bean + gravy)", category: "veg", group: "dal", calories: 277, protein: 13.5, carbs: 38, fat: 8.8, iron: 3.4, fiber: 10.3, cost: 1, note: "150g cooked rajma + 8g oil + 40g onion-tomato gravy base" },
  { id: "chole", name: "Chole / chickpea curry (1 bowl, ~150g cooked + gravy)", category: "veg", group: "dal", calories: 333, protein: 13.8, carbs: 45, fat: 11.9, iron: 4.4, fiber: 12.1, cost: 1, note: "150g cooked chickpea + 8g oil + 40g onion-tomato gravy base" },
  { id: "sambar", name: "Sambar (1 bowl)", category: "veg", group: "dal", calories: 120, protein: 5.5, carbs: 16, fat: 3.5, iron: 1.5, fiber: 4, cost: 1 },
  { id: "dal_makhani", name: "Dal makhani (1 bowl)", category: "veg", group: "dal", calories: 280, protein: 10, carbs: 25, fat: 16, iron: 2.6, fiber: 6, cost: 2 },
  { id: "sprouts_salad", name: "Sprouts salad (1 bowl)", category: "veg", group: "dal", calories: 95, protein: 7, carbs: 15, fat: 0.8, iron: 2, fiber: 6, cost: 1 },
  { id: "aloo_gobi", name: "Aloo gobi (1 bowl)", category: "veg", group: "sabzi", calories: 140, protein: 3, carbs: 18, fat: 6.5, iron: 1.2, fiber: 3.5, cost: 1 },
  { id: "mix_veg", name: "Mixed vegetable curry (1 bowl)", category: "veg", group: "sabzi", calories: 130, protein: 3.5, carbs: 15, fat: 6, iron: 1.5, fiber: 4, cost: 1 },
  { id: "bhindi_fry", name: "Bhindi fry (1 bowl)", category: "veg", group: "sabzi", calories: 120, protein: 2.5, carbs: 12, fat: 7, iron: 1, fiber: 3.8, cost: 1 },
  { id: "baingan_bharta", name: "Baingan bharta (1 bowl)", category: "veg", group: "sabzi", calories: 135, protein: 2.8, carbs: 13, fat: 8, iron: 1.1, fiber: 4.2, cost: 1 },
  { id: "palak_sabzi", name: "Palak sabzi (1 bowl)", category: "veg", group: "sabzi", calories: 110, protein: 4, carbs: 9, fat: 6.5, iron: 3.5, fiber: 3.5, cost: 1 },
  { id: "cabbage_sabzi", name: "Cabbage sabzi (1 bowl)", category: "veg", group: "sabzi", calories: 95, protein: 2.2, carbs: 11, fat: 4.5, iron: 0.8, fiber: 3, cost: 1 },
  { id: "kadhi", name: "Kadhi (1 bowl)", category: "veg", group: "sabzi", calories: 150, protein: 4.5, carbs: 14, fat: 8.5, iron: 0.9, fiber: 1.5, cost: 1 },
  { id: "paneer_curry", name: "Paneer curry (1 bowl, ~100g paneer + gravy)", category: "veg", group: "protein", calories: 387, protein: 18.7, carbs: 5, fat: 32.8, iron: 0.6, fiber: 0.7, cost: 3, note: "100g paneer + 12g oil + 40g onion-tomato gravy base" },
  { id: "paneer_bhurji", name: "Paneer bhurji (1 bowl, ~90g paneer)", category: "veg", group: "protein", calories: 321, protein: 16.8, carbs: 4, fat: 26.8, iron: 0.5, fiber: 0.5, cost: 3, note: "90g paneer, crumbled + 8g oil + 30g onion" },
  { id: "soya_chunks_curry", name: "Soya chunks curry (1 bowl)", category: "veg", group: "protein", calories: 190, protein: 17, carbs: 14, fat: 8.5, iron: 3, fiber: 5, cost: 1 },
  { id: "tofu_stir_fry", name: "Tofu stir fry (1 bowl)", category: "veg", group: "protein", calories: 170, protein: 14, carbs: 8, fat: 10, iron: 2.4, fiber: 2.5, cost: 2 },
  { id: "boiled_egg", name: "Boiled egg (1 whole, ~50g)", category: "egg", group: "protein", calories: 78, protein: 6.5, carbs: 1, fat: 5.5, iron: 0.6, fiber: 0, cost: 1, note: "50g boiled egg" },
  { id: "omelette", name: "Omelette, 2 eggs (~100g)", category: "egg", group: "protein", calories: 208, protein: 13, carbs: 1, fat: 17, iron: 1.2, fiber: 0, cost: 1, note: "100g egg (2 eggs) + 6g oil" },
  { id: "egg_curry", name: "Egg curry (2 eggs, 1 bowl)", category: "egg", group: "protein", calories: 259, protein: 13.4, carbs: 5, fat: 21, iron: 1.3, fiber: 0.7, cost: 1, note: "100g egg (2 eggs) + 10g oil + 40g onion-tomato gravy base" },
  { id: "egg_bhurji", name: "Egg bhurji (2 eggs)", category: "egg", group: "protein", calories: 234, protein: 13.2, carbs: 3, fat: 19, iron: 1.2, fiber: 0.3, cost: 1, note: "100g egg (2 eggs) scrambled + 8g oil + 20g onion" },
  { id: "chicken_curry", name: "Chicken curry (1 bowl, ~120g chicken)", category: "nonveg", group: "protein", calories: 320, protein: 37.6, carbs: 4, fat: 16.4, iron: 0.9, fiber: 0.7, cost: 3, note: "120g cooked chicken breast-equivalent + 12g oil + 40g onion-tomato gravy base" },
  { id: "chicken_tikka", name: "Chicken tikka (5-6 pieces, ~130g)", category: "nonveg", group: "protein", calories: 268, protein: 40.3, carbs: 0, fat: 10.7, iron: 0.9, fiber: 0, cost: 3, note: "130g grilled chicken breast + 6g oil marinade" },
  { id: "chicken_biryani", name: "Chicken biryani (1 plate)", category: "nonveg", group: "protein", calories: 460, protein: 22, carbs: 55, fat: 16, iron: 2.5, fiber: 2, cost: 3 },
  { id: "egg_biryani", name: "Egg biryani (1 plate)", category: "egg", group: "protein", calories: 420, protein: 15, carbs: 58, fat: 14, iron: 2.2, fiber: 1.8, cost: 2 },
  { id: "fish_curry", name: "Fish curry (1 bowl, ~100g fish)", category: "nonveg", group: "protein", calories: 220, protein: 22, carbs: 5, fat: 12, iron: 1.2, fiber: 1, cost: 3 },
  { id: "fish_fry", name: "Fish fry (2 pieces)", category: "nonveg", group: "protein", calories: 240, protein: 20, carbs: 6, fat: 15, iron: 1, fiber: 0.5, cost: 3 },
  { id: "mutton_curry", name: "Mutton curry (1 bowl, ~100g mutton)", category: "nonveg", group: "protein", calories: 320, protein: 21, carbs: 6, fat: 23, iron: 2.6, fiber: 1, cost: 3 },
  { id: "keema", name: "Keema (minced meat, 1 bowl)", category: "nonveg", group: "protein", calories: 300, protein: 20, carbs: 7, fat: 21, iron: 2.4, fiber: 1.2, cost: 3 },
  { id: "curd_bowl", name: "Curd / dahi (1 bowl, ~150g)", category: "veg", group: "dairy", calories: 92, protein: 5.3, carbs: 7, fat: 4.9, iron: 0.1, fiber: 0, cost: 1, note: "150g plain curd" },
  { id: "buttermilk", name: "Buttermilk / chaas (1 glass, ~200ml, curd:water 1:1)", category: "veg", group: "dairy", calories: 61, protein: 3.5, carbs: 5, fat: 3.3, iron: 0.1, fiber: 0, cost: 1, note: "100g curd diluted with water to 200ml" },
  { id: "paneer_raw", name: "Paneer cubes, plain (50g)", category: "veg", group: "dairy", calories: 133, protein: 9.2, carbs: 1, fat: 10.4, iron: 0.3, fiber: 0, cost: 2, note: "50g paneer" },
  { id: "milk_glass", name: "Milk (1 glass, 200ml)", category: "veg", group: "dairy", calories: 122, protein: 6.4, carbs: 10, fat: 6.6, iron: 0.1, fiber: 0, cost: 1, note: "200ml whole milk" },
  { id: "raita", name: "Raita (1 small bowl)", category: "veg", group: "dairy", calories: 61, protein: 3.5, carbs: 5, fat: 3.3, iron: 0.1, fiber: 0, cost: 1, note: "100g curd + chopped veg (negligible macro)" },
  { id: "idli", name: "Idli (2 pieces)", category: "veg", group: "staple", calories: 120, protein: 4, carbs: 24, fat: 0.6, iron: 0.8, fiber: 1.2, cost: 1 },
  { id: "dosa_plain", name: "Plain dosa (1 piece)", category: "veg", group: "staple", calories: 165, protein: 3.9, carbs: 28, fat: 4, iron: 1, fiber: 1.5, cost: 1 },
  { id: "masala_dosa", name: "Masala dosa (1 piece)", category: "veg", group: "staple", calories: 250, protein: 5.5, carbs: 38, fat: 8, iron: 1.6, fiber: 2.5, cost: 1 },
  { id: "upma", name: "Upma (1 bowl)", category: "veg", group: "staple", calories: 200, protein: 5, carbs: 30, fat: 7, iron: 1.4, fiber: 2.8, cost: 1 },
  { id: "poha", name: "Poha (1 bowl)", category: "veg", group: "staple", calories: 180, protein: 3.8, carbs: 30, fat: 5.5, iron: 1.2, fiber: 2, cost: 1 },
  { id: "vada", name: "Medu vada (2 pieces)", category: "veg", group: "snack", calories: 190, protein: 5.5, carbs: 18, fat: 11, iron: 1, fiber: 2.2, cost: 1 },
  { id: "curd_rice", name: "Curd rice (1 bowl)", category: "veg", group: "staple", calories: 220, protein: 6.5, carbs: 32, fat: 6.5, iron: 0.5, fiber: 1, cost: 1 },
  { id: "banana", name: "Banana (1 medium)", category: "veg", group: "fruit", calories: 105, protein: 1.3, carbs: 27, fat: 0.4, iron: 0.3, fiber: 3.1, cost: 1 },
  { id: "apple", name: "Apple (1 medium)", category: "veg", group: "fruit", calories: 95, protein: 0.5, carbs: 25, fat: 0.3, iron: 0.2, fiber: 4.4, cost: 1 },
  { id: "orange", name: "Orange (1 medium)", category: "veg", group: "fruit", calories: 62, protein: 1.2, carbs: 15, fat: 0.2, iron: 0.1, fiber: 3.1, cost: 1 },
  { id: "guava", name: "Guava (1 medium)", category: "veg", group: "fruit", calories: 68, protein: 2.6, carbs: 14, fat: 1, iron: 0.3, fiber: 5.4, cost: 1 },
  { id: "papaya", name: "Papaya (1 bowl, ~150g)", category: "veg", group: "fruit", calories: 65, protein: 1, carbs: 16, fat: 0.2, iron: 0.4, fiber: 2.6, cost: 1 },
  { id: "mixed_fruit_bowl", name: "Mixed fruit bowl", category: "veg", group: "fruit", calories: 110, protein: 1.5, carbs: 27, fat: 0.4, iron: 0.5, fiber: 4, cost: 1 },
  { id: "watermelon", name: "Watermelon (1 bowl)", category: "veg", group: "fruit", calories: 46, protein: 0.9, carbs: 11, fat: 0.2, iron: 0.2, fiber: 0.6, cost: 1 },
  { id: "grapes", name: "Grapes (1 small bowl)", category: "veg", group: "fruit", calories: 69, protein: 0.7, carbs: 18, fat: 0.2, iron: 0.3, fiber: 0.9, cost: 1 },
  { id: "samosa", name: "Samosa (1 piece)", category: "veg", group: "snack", calories: 260, protein: 4, carbs: 24, fat: 17, iron: 1, fiber: 1.8, cost: 1 },
  { id: "pakora", name: "Pakora (5-6 pieces)", category: "veg", group: "snack", calories: 220, protein: 4.5, carbs: 20, fat: 14, iron: 1, fiber: 2, cost: 1 },
  { id: "maggi", name: "Maggi noodles (1 pack)", category: "veg", group: "snack", calories: 350, protein: 7, carbs: 51, fat: 14, iron: 3.5, fiber: 1.5, cost: 1 },
  { id: "chips", name: "Potato chips (1 small pack)", category: "veg", group: "snack", calories: 160, protein: 2, carbs: 15, fat: 10, iron: 0.4, fiber: 1.2, cost: 1 },
  { id: "biscuits", name: "Biscuits (4 pieces)", category: "veg", group: "snack", calories: 180, protein: 2.8, carbs: 26, fat: 7, iron: 0.8, fiber: 0.8, cost: 1 },
  { id: "peanuts_roasted", name: "Roasted peanuts (small handful, 30g)", category: "veg", group: "snack", calories: 170, protein: 7.5, carbs: 5, fat: 14, iron: 1.3, fiber: 2.5, cost: 1 },
  { id: "chana_roasted", name: "Roasted chana (30g)", category: "veg", group: "snack", calories: 120, protein: 6.5, carbs: 18, fat: 2, iron: 1.8, fiber: 5, cost: 1 },
  { id: "bhel_puri", name: "Bhel puri (1 plate)", category: "veg", group: "snack", calories: 210, protein: 4.5, carbs: 34, fat: 7, iron: 1.5, fiber: 3, cost: 1 },
  { id: "gulab_jamun", name: "Gulab jamun (2 pieces)", category: "veg", group: "sweet", calories: 300, protein: 3.5, carbs: 45, fat: 12, iron: 0.3, fiber: 0.3, cost: 1 },
  { id: "kheer", name: "Kheer (1 small bowl)", category: "veg", group: "sweet", calories: 220, protein: 5, carbs: 32, fat: 8, iron: 0.2, fiber: 0.3, cost: 1 },
  { id: "halwa", name: "Suji/gajar halwa (1 small bowl)", category: "veg", group: "sweet", calories: 260, protein: 3.5, carbs: 34, fat: 12, iron: 0.6, fiber: 1, cost: 1 },
  { id: "ice_cream", name: "Ice cream (1 scoop)", category: "veg", group: "sweet", calories: 140, protein: 2.5, carbs: 17, fat: 7, iron: 0.1, fiber: 0.2, cost: 1 },
  { id: "tea", name: "Tea with milk (1 cup)", category: "veg", group: "beverage", calories: 55, protein: 1.5, carbs: 8, fat: 1.8, iron: 0.1, fiber: 0, cost: 1 },
  { id: "coffee", name: "Coffee with milk (1 cup)", category: "veg", group: "beverage", calories: 60, protein: 1.6, carbs: 8, fat: 2, iron: 0.1, fiber: 0, cost: 1 },
  { id: "black_coffee", name: "Black coffee (1 cup)", category: "veg", group: "beverage", calories: 5, protein: 0.3, carbs: 1, fat: 0, iron: 0, fiber: 0, cost: 1 },
  { id: "cold_drink", name: "Aerated soft drink (1 glass, 250ml)", category: "veg", group: "beverage", calories: 105, protein: 0, carbs: 27, fat: 0, iron: 0, fiber: 0, cost: 1 },
  { id: "fresh_lime", name: "Fresh lime water (1 glass)", category: "veg", group: "beverage", calories: 40, protein: 0.2, carbs: 10, fat: 0, iron: 0.1, fiber: 0.1, cost: 1 },
  { id: "juice_packaged", name: "Packaged fruit juice (200ml)", category: "veg", group: "beverage", calories: 95, protein: 0.5, carbs: 23, fat: 0.2, iron: 0.2, fiber: 0.3, cost: 1 },
  { id: "veg_thali", name: "Veg thali (rice+roti+dal+sabzi+curd)", category: "veg", group: "staple", calories: 620, protein: 20, carbs: 90, fat: 17, iron: 5.5, fiber: 12, cost: 2 },
  { id: "nonveg_thali", name: "Non-veg thali (rice+roti+chicken+dal+sabzi)", category: "nonveg", group: "staple", calories: 720, protein: 38, carbs: 85, fat: 22, iron: 5, fiber: 9, cost: 3 },
  { id: "egg_thali", name: "Egg thali (rice+roti+egg curry+dal+sabzi)", category: "egg", group: "staple", calories: 660, protein: 28, carbs: 88, fat: 19, iron: 5.8, fiber: 10, cost: 2 },
  { id: "aloo_onion_paratha", name: "Aloo onion paratha (1 piece)", category: "veg", group: "bread", calories: 244, protein: 5.6, carbs: 34, fat: 10.7, iron: 1.5, fiber: 5.2, cost: 1, note: "35g raw atta + 35g boiled potato + 15g onion + 10g oil" },
  { id: "uttapam", name: "Uttapam (1 piece)", category: "veg", group: "staple", calories: 200, protein: 5.5, carbs: 32, fat: 5.5, iron: 1.1, fiber: 2, cost: 1 },
  { id: "masala_onion_dosa", name: "Masala/onion dosa (1 piece)", category: "veg", group: "staple", calories: 270, protein: 5.8, carbs: 40, fat: 9, iron: 1.7, fiber: 2.6, cost: 1 },
  { id: "cornflakes_milk", name: "Cornflakes with milk (1 bowl)", category: "veg", group: "staple", calories: 242, protein: 7.8, carbs: 41, fat: 5.3, iron: 1.8, fiber: 1.2, cost: 1, note: "40g cornflakes (fortified cereal, standard label values) + 150ml milk" },
  { id: "dalia_bowl", name: "Dalia / broken wheat porridge (1 bowl)", category: "veg", group: "staple", calories: 180, protein: 5, carbs: 32, fat: 3, iron: 1.6, fiber: 3.5, cost: 1 },
  { id: "coconut_chutney", name: "Coconut chutney (2 tbsp)", category: "veg", group: "condiment", calories: 70, protein: 1.2, carbs: 3, fat: 6, iron: 0.3, fiber: 1.5, cost: 1 },
  { id: "green_chutney", name: "Green (mint-coriander) chutney (2 tbsp)", category: "veg", group: "condiment", calories: 20, protein: 0.6, carbs: 3, fat: 0.6, iron: 0.4, fiber: 0.8, cost: 1 },
  { id: "pickle_achaar", name: "Pickle / achaar (1 tbsp)", category: "veg", group: "condiment", calories: 35, protein: 0.2, carbs: 2, fat: 3, iron: 0.3, fiber: 0.4, cost: 1 },
  { id: "papad_roasted", name: "Papad, roasted (1 piece, ~15g)", category: "veg", group: "condiment", calories: 58, protein: 3.3, carbs: 9, fat: 1, iron: 1, fiber: 1.6, cost: 1, note: "15g besan-based papad, dry roasted" },
  { id: "fried_green_chili", name: "Fried green chili (1-2 pieces)", category: "veg", group: "condiment", calories: 15, protein: 0.2, carbs: 1, fat: 1.2, iron: 0.1, fiber: 0.4, cost: 1 },
  { id: "mess_salad_plate", name: "Mess salad plate (beetroot, onion, carrot, tomato, cucumber, lemon)", category: "veg", group: "sabzi", calories: 55, protein: 1.8, carbs: 11, fat: 0.3, iron: 0.9, fiber: 3, cost: 1 },
  { id: "kadhi_pakora", name: "Kadhi pakora (1 bowl)", category: "veg", group: "sabzi", calories: 210, protein: 6.5, carbs: 20, fat: 12, iron: 1.3, fiber: 2.2, cost: 1 },
  { id: "pumpkin_sabzi", name: "Pumpkin / sitafal sabzi (1 bowl)", category: "veg", group: "sabzi", calories: 90, protein: 1.8, carbs: 12, fat: 4, iron: 0.8, fiber: 2.5, cost: 1 },
  { id: "kala_chana_curry", name: "Kaala chana curry (1 bowl, ~150g cooked + gravy)", category: "veg", group: "dal", calories: 329, protein: 13.7, carbs: 44, fat: 11.9, iron: 4.4, fiber: 11.9, cost: 1, note: "150g cooked black chickpea + 8g oil + 30g onion-tomato base" },
  { id: "sepu_badi", name: "Sepu badi (lentil dumpling curry, 1 bowl)", category: "veg", group: "dal", calories: 220, protein: 9.5, carbs: 22, fat: 10.5, iron: 2.4, fiber: 5, cost: 1 },
  { id: "bhatura", name: "Bhatura (1 piece, ~55g raw dough)", category: "veg", group: "bread", calories: 310, protein: 7.5, carbs: 40, fat: 15, iron: 2.1, fiber: 6.7, cost: 1, note: "55g raw maida/atta dough, deep-fried (~14g oil absorbed)" },
  { id: "cabbage_matar_sabzi", name: "Cabbage-matar sabzi (1 bowl)", category: "veg", group: "sabzi", calories: 110, protein: 3.5, carbs: 13, fat: 5, iron: 1.1, fiber: 4, cost: 1 },
  { id: "black_masoor_dal", name: "Black masoor dal, whole (1 bowl, ~150g cooked)", category: "veg", group: "dal", calories: 218, protein: 13.5, carbs: 30, fat: 5.6, iron: 4.9, fiber: 11.9, cost: 1, note: "150g cooked whole lentil + 5g oil tadka" },
  { id: "aloo_zeera", name: "Aloo zeera (cumin potato, 1 bowl)", category: "veg", group: "sabzi", calories: 227, protein: 3.4, carbs: 36, fat: 8.2, iron: 0.5, fiber: 3.2, cost: 1, note: "180g boiled potato + 8g oil tempering" },
  { id: "white_chole", name: "White chole (1 bowl, ~150g cooked + gravy)", category: "veg", group: "dal", calories: 333, protein: 13.8, carbs: 45, fat: 11.9, iron: 4.4, fiber: 12.1, cost: 1, note: "150g cooked white chickpea + 8g oil + 40g onion-tomato gravy base" },
  { id: "mixed_dal", name: "Mix dal (1 bowl, ~150g cooked, toor+moong blend)", category: "veg", group: "dal", calories: 222, protein: 11.9, carbs: 33, fat: 6.1, iron: 3.3, fiber: 11, cost: 1, note: "75g toor dal cooked + 75g lentil cooked + 5g oil" },
  { id: "khichdi", name: "Khichdi (1 bowl, rice + dal)", category: "veg", group: "staple", calories: 248, protein: 6.8, carbs: 42, fat: 5.9, iron: 0.9, fiber: 4.4, cost: 1, note: "100g cooked rice + 60g cooked toor dal + 5g ghee" },
  { id: "bundi_raita", name: "Bundi raita (1 bowl)", category: "veg", group: "dairy", calories: 138, protein: 6.4, carbs: 11, fat: 7.6, iron: 0.7, fiber: 1.1, cost: 1, note: "120g curd + 15g fried besan bundi" },
  { id: "masala_chaach", name: "Masala chaach (1 glass, ~200ml)", category: "veg", group: "dairy", calories: 61, protein: 3.5, carbs: 5, fat: 3.3, iron: 0.1, fiber: 0, cost: 1, note: "100g curd diluted + spices (negligible macro)" },
  { id: "veg_manchurian", name: "Veg manchurian (1 bowl)", category: "veg", group: "snack", calories: 260, protein: 6, carbs: 28, fat: 13, iron: 1.2, fiber: 2.5, cost: 1 },
  { id: "malai_kofta", name: "Malai kofta (1 bowl)", category: "veg", group: "protein", calories: 320, protein: 8, carbs: 22, fat: 22, iron: 1.5, fiber: 2, cost: 2 },
  { id: "lauki_chana", name: "Lauki chana (bottle gourd + chana, 1 bowl)", category: "veg", group: "dal", calories: 217, protein: 8.9, carbs: 27, fat: 8.6, iron: 2.9, fiber: 7.6, cost: 1, note: "100g cooked chickpea + 60g bottle gourd (~15kcal/100g, modelled as low-cal veg) + 6g oil" },
  { id: "veg_biryani", name: "Veg biryani (1 plate)", category: "veg", group: "staple", calories: 380, protein: 8, carbs: 62, fat: 11, iron: 2.2, fiber: 3.5, cost: 2 },
  { id: "dal_fry", name: "Dal fry, tempered (1 bowl, ~150g cooked)", category: "veg", group: "dal", calories: 239, protein: 10.3, carbs: 36, fat: 7.5, iron: 1.7, fiber: 10.2, cost: 1, note: "150g cooked toor dal + 6g oil/ghee tadka + onion 10g" },
  { id: "moong_masoor_dal", name: "Moong-masoor dal (1 bowl, ~150g cooked)", category: "veg", group: "dal", calories: 210, protein: 13.5, carbs: 30, fat: 4.6, iron: 4.9, fiber: 11.9, cost: 1, note: "150g cooked lentil blend + 4g ghee" },
  { id: "aloo_soyabean", name: "Aloo soyabean curry (1 bowl)", category: "veg", group: "protein", calories: 223, protein: 5.5, carbs: 31, fat: 9.1, iron: 1.5, fiber: 4.8, cost: 1, note: "100g boiled potato + 40g rehydrated soya chunks (modelled ~ chickpea-like protein density) + 8g oil" },
  { id: "butter_chicken", name: "Butter chicken (1 bowl, ~120g chicken)", category: "nonveg", group: "protein", calories: 341, protein: 37.4, carbs: 2, fat: 19.3, iron: 0.9, fiber: 0.3, cost: 3, note: "120g cooked chicken + 15g butter/cream (modelled as ghee) + 30g tomato gravy base" },
  { id: "sewai_kheer", name: "Sewai kheer / vermicelli kheer (1 small bowl)", category: "veg", group: "sweet", calories: 210, protein: 4.5, carbs: 30, fat: 7.5, iron: 0.3, fiber: 0.4, cost: 1 },
  { id: "besan_barfi", name: "Besan barfi (2 pieces)", category: "veg", group: "sweet", calories: 260, protein: 5, carbs: 30, fat: 13, iron: 0.8, fiber: 0.8, cost: 1 },
  { id: "boondi_laddu", name: "Boondi laddu (1 piece)", category: "veg", group: "sweet", calories: 180, protein: 3, carbs: 24, fat: 8, iron: 0.4, fiber: 0.5, cost: 1 },
  { id: "custard_with_fruit", name: "Cold custard with fruits (1 bowl)", category: "veg", group: "sweet", calories: 200, protein: 4.5, carbs: 30, fat: 6.5, iron: 0.4, fiber: 1.5, cost: 1 },
  { id: "ghee_tsp", name: "Ghee (1 tsp)", category: "veg", group: "condiment", calories: 45, protein: 0, carbs: 0, fat: 5, iron: 0, fiber: 0, cost: 1 },
  { id: "lassi_sweet", name: "Sweet lassi (1 glass)", category: "veg", group: "dairy", calories: 180, protein: 5, carbs: 24, fat: 7, iron: 0.1, fiber: 0, cost: 1 },
  { id: "makhana_roasted", name: "Roasted makhana / fox nuts (small bowl, 30g)", category: "veg", group: "snack", calories: 105, protein: 3, carbs: 20, fat: 1, iron: 1.5, fiber: 1.8, cost: 1 },
  { id: "sabudana_khichdi", name: "Sabudana khichdi (1 bowl)", category: "veg", group: "staple", calories: 250, protein: 3, carbs: 45, fat: 7, iron: 1, fiber: 1.5, cost: 1 },
  { id: "dhokla", name: "Dhokla (4 pieces)", category: "veg", group: "snack", calories: 160, protein: 6, carbs: 24, fat: 4.5, iron: 1.2, fiber: 2, cost: 1 },
  { id: "jaggery_piece", name: "Jaggery / gur (small piece, 20g)", category: "veg", group: "sweet", calories: 76, protein: 0, carbs: 20, fat: 0, iron: 1, fiber: 0, cost: 1 },
  { id: "bread_toast", name: "Bread toast (2 slices, ~60g, dry-toasted)", category: "veg", group: "staple", calories: 159, protein: 5.4, carbs: 29, fat: 1.9, iron: 2.2, fiber: 1.6, cost: 1, note: "60g white bread, toasted (negligible macro change from toasting)" },
  { id: "butter_serving", name: "Butter (1 tsp, ~5g)", category: "veg", group: "condiment", calories: 36, protein: 0, carbs: 0, fat: 4.1, iron: 0, fiber: 0, cost: 1, note: "5g butter" },
  { id: "jam_serving", name: "Jam (1 tsp, ~10g)", category: "veg", group: "condiment", calories: 25, protein: 0, carbs: 7, fat: 0, iron: 0.1, fiber: 0, cost: 1, note: "10g fruit jam/preserve" },
  { id: "cheese_sandwich", name: "Cheese sandwich (2 slices bread + cheese + butter)", category: "veg", group: "staple", calories: 255, protein: 10.4, carbs: 30, fat: 10.4, iron: 2.2, fiber: 1.6, cost: 1, note: "60g white bread + 20g processed cheese + 5g butter" },
  { id: "veg_momos", name: "Veg momos (6 pieces, steamed)", category: "veg", group: "snack", calories: 396, protein: 9.9, carbs: 74, fat: 6, iron: 1.2, fiber: 3.5, cost: 1, note: "90g maida wrapper + 60g mixed veg filling (modelled via onion) + 5g oil" },
  { id: "chicken_momos", name: "Chicken momos (6 pieces, steamed)", category: "nonveg", group: "snack", calories: 451, protein: 29.9, carbs: 61, fat: 8.3, iron: 1.5, fiber: 2.2, cost: 2, note: "80g maida wrapper + 70g chicken filling + 5g oil" },
  { id: "veg_noodles", name: "Veg hakka noodles (1 plate)", category: "veg", group: "staple", calories: 435, protein: 13, carbs: 71, fat: 13.8, iron: 3.6, fiber: 12, cost: 1, note: "120g cooked noodles (modelled via wheat_atta_raw dry-weight equivalent) + 60g mixed veg + 12g oil" },
  { id: "chicken_noodles", name: "Chicken hakka noodles (1 plate)", category: "nonveg", group: "staple", calories: 543, protein: 34.5, carbs: 69, fat: 16.3, iron: 4.1, fiber: 11.7, cost: 2, note: "90g noodle dry-weight equivalent + 70g chicken + 40g veg + 12g oil" },
  { id: "veg_fried_rice", name: "Veg fried rice (1 plate)", category: "veg", group: "staple", calories: 368, protein: 6, carbs: 61, fat: 10.7, iron: 0.5, fiber: 1.7, cost: 1, note: "200g cooked rice + 50g mixed veg + 10g oil" },
  { id: "egg_fried_rice", name: "Egg fried rice (1 plate)", category: "egg", group: "staple", calories: 416, protein: 11.8, carbs: 55, fat: 16.1, iron: 1, fiber: 1.4, cost: 1, note: "180g cooked rice + 1 egg (50g) + 40g veg + 10g oil" },
  { id: "chicken_fried_rice", name: "Chicken fried rice (1 plate)", category: "nonveg", group: "staple", calories: 454, protein: 27, carbs: 54, fat: 13.1, iron: 0.9, fiber: 1.4, cost: 2, note: "180g cooked rice + 70g chicken + 40g veg + 10g oil" }
];
