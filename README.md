# 🍛 Thali Score

**Smart Nutrition Analyzer for Hostel/Mess Food**

Live prototype: [nutrition-analysers.netlify.app](https://nutrition-analysers.netlify.app)

Thali Score helps hostel students figure out if their mess food is actually giving them what they need. Log what you ate, and it estimates your calorie, protein, carb, fat, iron and fiber intake, then checks it against a target built specifically for you — based on your age, sex, weight, height and activity level.

Most calorie-counter apps are built around a huge global food database that doesn't match what's actually on your plate. Hostel mess menus are different — they repeat a small, predictable set of dishes (dal, rice, roti, sabzi, curd, egg curry, chicken curry, and so on). So instead of trying to cover the world, Thali Score runs on a curated Indian mess-food dataset, which keeps it fast, relevant, and something you'd actually use every day.

---

## Team

**ChilliFlakes**
- Shreya Raj (MnC)
- Ash Modi (MnC)

---

## Features

| Module | What it does |
|---|---|
| **Profile** | Captures age, sex, weight, height and activity level, and computes your personalised daily nutrient targets (BMR/TDEE, benchmarked against ICMR-NIN RDA). |
| **Log Food** | Add mess dishes eaten across breakfast/lunch/snacks/dinner from a curated mess-food dataset, with portion size adjustment and search. |
| **Dashboard** | Aggregates the day's food into total calories, protein, carbs, fat, iron and fiber, shows intake vs. target, and gives plain-language feedback like "low protein" or "add fruit/curd/egg/dal." |
| **Track** | Shows intake trends over multiple days/weeks instead of just a single day's snapshot. |
| **Water** | A simple daily hydration tracker. |
| **Ask Bot** | A Gemini-powered chat assistant that knows your targets, logged food and score, with a rule-based fallback if the AI is down. Also takes a photo of your thali and suggests matching items to log. |

No login required — usable on desktop and mobile.

---

## Why we built it

Most hostel students eat whatever the mess serves without really knowing if it's nutritionally okay. Mess food tends to be heavy on refined carbs (white rice, maida) and light on protein, iron and fiber, but there's no easy way to notice that pattern day to day, or fix it within what a mess or a student budget can actually offer.

- **Relatable and easy to build** — every hostel student already understands food logging, so the input stays simple: text/portion entry, or a quick photo.
- **Real mess menus, not global cuisine** — the dataset is scoped to dishes that actually show up on Indian hostel tables, including items straight off a real mess menu.
- **Actionable, not just descriptive** — feedback reads like "low protein" or "add fruit/curd/egg/dal," not just raw numbers.
- **Affordable suggestions** — curd, egg, dal, sprouts, banana are all cheap and easy to find in any mess or nearby shop.
- **Personalised targets** — a single fixed number doesn't work across different ages, sexes, weights and activity levels, so targets are computed per profile.
- **Less friction over time** — manually logging every item at every meal is why most food-logging apps get abandoned, so photo logging exists to make the repetitive part faster.

---

## How it works

```
Profile input (age, sex, weight, height, activity level)
        ↓
BMR/TDEE and RDA-based target calculation
        ↓
Food logging (manually, or via a thali photo)
        ↓
Daily aggregation of nutrients
        ↓
Gap analysis against targets
        ↓
Rule-based scoring and feedback
        ↓
Dashboard, Track, Ask Bot
```

### Nutrient targets
Targets are personalised using the Mifflin-St Jeor BMR equation and standard activity multipliers, cross-checked against ICMR-NIN's RDA bands for the matching age/sex group — e.g. 19 mg/day iron for men and 29 mg/day for women, fiber scaled at 14 g per 1000 kcal. Protein is targeted at 1.0–1.2 g per kg body weight, on the higher end of the ICMR-NIN range since hostel students tend to be younger and more active.

### The dataset
130+ hostel/mess and canteen items — dal, rice, roti and paratha variants, sabzi, curd and dairy, egg and chicken dishes, South Indian breakfast items, sweets, beverages, and canteen add-ons like momos, noodles and fried rice — including items pulled straight from an actual hostel mess menu.

There's no single published entry for a composite dish like "kadhi pakora" or "veg momos," so the dataset uses two tiers instead of pretending every number is equally precise:
- **~55 ingredient-computed items** — the most frequently logged foods (rice, roti, dal varieties, paneer, egg/chicken dishes, curd, milk, momos, noodles, fried rice), computed from real per-100g ingredient values on USDA FoodData Central, combined with a stated recipe assumption (e.g. "150 g cooked dal + 5 g oil").
- **The rest are estimated items** — chutneys, sweets, fruits, beverages, specialty curries, reasonable culinary estimates in the same style as IFCT/USDA figures.

IFCT 2017 and general USDA ranges were used throughout to sanity-check serving sizes and macros.

### Scoring
Each day's nutrient totals are compared against your target, and the gap or surplus drives a rule-based classification — protein below a threshold triggers a "low protein" flag, high refined carbs with low fiber triggers a "high refined carbs" flag, and so on. Each flag maps to a short, affordable suggestion (add a boiled egg, swap a roti for extra sabzi, add curd or a banana) rather than a generic message.

### AI: chat assistant + photo logging
The Ask Bot tab runs on a Gemini chat assistant (`gemini-3.5-flash`). Every request sends the model your targets, today's logged items, current totals and score, so it answers based on your actual day rather than generic nutrition trivia — and it's told to stick to real, affordable mess food rather than supplements.

The same tab takes a photo of your thali. Instead of asking the model to describe the plate, we send it a compact list of our own dataset items and ask for a small JSON array of matches with quantity and confidence — no prose. That keeps the photo call cheap and lets the result plug straight into the "add to thali" flow as tappable chips, so nothing gets logged without a tap. Photos are downscaled client-side before upload.

If the AI is unreachable (network issue, quota, misconfiguration), both features fall back to rule-based logic and manual search-and-add, so the app keeps working either way.

---

## Tech stack

- **Frontend:** Static HTML/CSS/vanilla JavaScript — no build step, chosen for fast iteration.
- **AI:** Google Gemini API (`gemini-3.5-flash`) for chat and photo-based food recognition.
- **Backend:** Netlify Functions (serverless) to keep the Gemini API key server-side and out of client code — a Vercel-compatible version is included too.
- **Hosting:** [Netlify](https://nutrition-analysers.netlify.app) — free hosting, serverless functions, continuous deployment.

---

## Getting started

```bash
# clone the repo
git clone https://github.com/<your-username>/thali-score.git
cd thali-score

# install dependencies (for the serverless functions)
npm install

# add your Gemini API key
echo "GEMINI_API_KEY=your_key_here" > .env

# run locally with Netlify CLI
netlify dev
```

The app is a static site, so you can also just open `index.html` in a browser for the non-AI features — the chat and photo-logging tabs need the serverless function running to reach Gemini.

---

## Data sources & references

1. **USDA FoodData Central** — primary source for per-ingredient nutrient composition (cooked rice, wheat flour, pulses, potato, paneer, curd, milk, egg, chicken) underlying the ingredient-computed items. [fdc.nal.usda.gov](https://fdc.nal.usda.gov)
2. **IFCT 2017** (Indian Food Composition Tables) — NIN/ICMR/FAO. Used for typical Indian serving sizes and macro ranges. *Longvah, T. et al. (2017). Indian Food Composition Tables. National Institute of Nutrition, ICMR, Hyderabad.*
3. **ICMR-NIN Recommended Dietary Allowances (RDA)** — used to define age-, sex- and activity-adjusted nutrient targets.
4. **Google Gemini API** (`gemini-3.5-flash`) — powers the chat assistant and photo-based food recognition. [ai.google.dev](https://ai.google.dev)

---

## License

Add your license of choice here (MIT, Apache 2.0, etc.)
