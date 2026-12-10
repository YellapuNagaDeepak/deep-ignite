ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "active": 1.725,
    "very_active": 1.9,
}

# A cut never goes below these daily intakes
MIN_CUT_CALORIES = {"male": 1500, "female": 1200}

KETO_MAX_CARBS_G = 40


def calculate_bmr(weight: float, height: float, age: int, gender: str) -> float:
    """Mifflin-St Jeor equation."""
    base = (10 * weight) + (6.25 * height) - (5 * age)
    return base + 5 if gender == "male" else base - 161


def calculate_tdee(bmr: float, activity_level: str) -> float:
    return bmr * ACTIVITY_MULTIPLIERS[activity_level]


def calculate_calories(tdee: float, goal: str, gender: str) -> float:
    if goal == "bulk":
        return tdee + 300
    if goal == "cut":
        # The floor must not push someone above maintenance
        floor = min(tdee, MIN_CUT_CALORIES[gender])
        return max(tdee - 500, floor)
    return tdee


def calculate_macros(
    calories: float, weight: float, preference: str | None = None
) -> tuple[float, float, float]:
    """Daily (protein, carbs, fat) in grams. Always adds up to `calories`."""
    protein = weight * 2.2
    fat = weight * 0.9

    carb_calories = calories - protein * 4 - fat * 9
    if carb_calories < 0:
        # High bodyweight on low calories: shrink protein and fat to fit
        scale = calories / (protein * 4 + fat * 9)
        return protein * scale, 0.0, fat * scale

    carbs = carb_calories / 4
    if preference == "keto" and carbs > KETO_MAX_CARBS_G:
        fat += (carbs - KETO_MAX_CARBS_G) * 4 / 9
        carbs = KETO_MAX_CARBS_G

    return protein, carbs, fat


def calculate_water(weight: float) -> float:
    return round(weight * 0.035, 1)


# Approximate protein, carbs and fat per 100 g, then the largest sensible portion
# in grams. Foods without a maximum always keep the portion written in the plan.
FOODS: dict[str, tuple[float, float, float, int | None]] = {
    # Mostly protein
    "Chicken breast (cooked)": (31, 0, 3.6, 300),
    "Chicken thighs (cooked)": (25, 0, 11, 300),
    "White fish (cooked)": (23, 0, 2, 300),
    "Salmon (cooked)": (22, 0, 13, 300),
    "Eggs": (12.6, 0.7, 9.5, 250),
    "Egg whites": (11, 0.7, 0.2, 300),
    "Paneer": (19, 3, 22, 200),
    "Tofu or low-fat paneer": (17, 3, 9, 350),
    "Soy chunks (dry)": (52, 33, 0.5, 80),
    "Greek yogurt": (10, 4, 2, 350),
    "Soy or Greek yogurt": (7, 5, 2, 350),
    "Milk": (3.3, 4.8, 2, 500),
    "Soy or dairy milk": (3.3, 4, 2, 500),
    # Mostly carbs
    "Oats (dry)": (13, 67, 7, 150),
    "Rice (cooked)": (2.7, 28, 0.3, 450),
    "Brown rice (cooked)": (2.6, 23, 0.9, 450),
    "Whole wheat bread": (12, 43, 3.5, 160),
    "Lentil dal (cooked)": (7, 17, 1, 350),
    "Chickpeas (cooked)": (9, 27, 2.6, 300),
    "Kidney beans (cooked)": (8.7, 23, 0.5, 300),
    # Mostly fat
    "Nuts": (18, 22, 52, 70),
    "Macadamia nuts": (8, 14, 76, 70),
    "Peanut butter": (25, 20, 50, 60),
    "Almond butter": (21, 19, 55, 60),
    "Cheese": (24, 2, 33, 100),
    "Avocado": (2, 8.5, 14.7, 200),
    "Butter": (0.9, 0.1, 81, 40),
    "Olive oil": (0, 0, 100, 40),
    "Cooking oil": (0, 0, 100, 30),
    # Fruit and vegetables
    "Banana": (1.1, 23, 0.3, None),
    "Apple": (0.3, 14, 0.2, None),
    "Fruit": (0.7, 14, 0.3, None),
    "Berries": (0.8, 12, 0.4, None),
    "Vegetables": (2, 8, 0.3, None),
    "Broccoli": (2.8, 7, 0.4, None),
    "Salad": (1.3, 4, 0.2, None),
    "Leafy greens": (2.5, 3.6, 0.4, None),
    "Spinach": (2.9, 3.6, 0.4, None),
    "Asparagus": (2.4, 4, 0.2, None),
    "Zucchini": (1.2, 3.1, 0.3, None),
    "Cauliflower rice": (1.9, 5, 0.3, None),
    "Celery": (0.7, 3, 0.2, None),
}

EGG_G = 50

# Grams for a day of about BASE_CALORIES; generate_meal_plan adjusts them
BASE_CALORIES = 2400
MealPlan = dict[str, dict[str, int]]

STANDARD_PLANS: dict[str, MealPlan] = {
    "bulk": {
        "breakfast": {"Oats (dry)": 70, "Eggs": 150, "Banana": 120, "Milk": 250},
        "lunch": {"Rice (cooked)": 220, "Chicken breast (cooked)": 130, "Vegetables": 150, "Cooking oil": 10},
        "snack": {"Whole wheat bread": 70, "Peanut butter": 25, "Apple": 150},
        "dinner": {"Chicken breast (cooked)": 130, "Brown rice (cooked)": 230, "Salad": 100, "Olive oil": 10},
    },
    "cut": {
        "breakfast": {"Egg whites": 165, "Oats (dry)": 60, "Berries": 100},
        "lunch": {"Chicken breast (cooked)": 150, "Rice (cooked)": 200, "Broccoli": 150, "Olive oil": 10},
        "snack": {"Greek yogurt": 200, "Nuts": 25},
        "dinner": {"White fish (cooked)": 170, "Brown rice (cooked)": 150, "Vegetables": 200, "Cooking oil": 10},
    },
    "maintain": {
        "breakfast": {"Oats (dry)": 70, "Eggs": 150, "Milk": 200},
        "lunch": {"Rice (cooked)": 200, "Chicken breast (cooked)": 160, "Vegetables": 150, "Cooking oil": 10},
        "snack": {"Fruit": 150, "Nuts": 25},
        "dinner": {"Chicken breast (cooked)": 130, "Paneer": 50, "Rice (cooked)": 200, "Salad": 150},
    },
}

# The profile option is "Vegetarian / Vegan", so every item has a vegan choice
VEGETARIAN_PLANS: dict[str, MealPlan] = {
    "bulk": {
        "breakfast": {"Oats (dry)": 70, "Soy or dairy milk": 300, "Banana": 120, "Peanut butter": 20},
        "lunch": {"Rice (cooked)": 200, "Lentil dal (cooked)": 200, "Tofu or low-fat paneer": 150, "Vegetables": 150},
        "snack": {"Whole wheat bread": 70, "Peanut butter": 20, "Apple": 150},
        "dinner": {"Soy chunks (dry)": 50, "Chickpeas (cooked)": 150, "Brown rice (cooked)": 150, "Salad": 100, "Cooking oil": 5},
    },
    "cut": {
        "breakfast": {"Tofu or low-fat paneer": 150, "Oats (dry)": 50},
        "lunch": {"Lentil dal (cooked)": 200, "Soy chunks (dry)": 50, "Broccoli": 150, "Rice (cooked)": 150},
        "snack": {"Soy or Greek yogurt": 200, "Nuts": 15},
        "dinner": {"Tofu or low-fat paneer": 200, "Vegetables": 200, "Brown rice (cooked)": 150, "Cooking oil": 5},
    },
    "maintain": {
        "breakfast": {"Oats (dry)": 70, "Soy or dairy milk": 300, "Berries": 100},
        "lunch": {"Rice (cooked)": 200, "Kidney beans (cooked)": 200, "Soy chunks (dry)": 50, "Vegetables": 150, "Cooking oil": 5},
        "snack": {"Fruit": 150, "Nuts": 25},
        "dinner": {"Tofu or low-fat paneer": 250, "Rice (cooked)": 150, "Salad": 150},
    },
}

KETO_PLANS: dict[str, MealPlan] = {
    "bulk": {
        "breakfast": {"Eggs": 200, "Avocado": 80, "Cheese": 40, "Butter": 10},
        "lunch": {"Chicken thighs (cooked)": 180, "Leafy greens": 100, "Olive oil": 20},
        "snack": {"Macadamia nuts": 30, "Cheese": 30},
        "dinner": {"Salmon (cooked)": 180, "Asparagus": 100, "Butter": 15, "Salad": 100, "Olive oil": 10},
    },
    "cut": {
        "breakfast": {"Eggs": 150, "Avocado": 80, "Spinach": 100, "Butter": 10},
        "lunch": {"Chicken breast (cooked)": 170, "Broccoli": 100, "Olive oil": 20},
        "snack": {"Celery": 100, "Almond butter": 30},
        "dinner": {"White fish (cooked)": 200, "Zucchini": 150, "Olive oil": 20},
    },
    "maintain": {
        "breakfast": {"Eggs": 150, "Avocado": 100, "Butter": 10},
        "lunch": {"Chicken thighs (cooked)": 180, "Leafy greens": 100, "Olive oil": 20},
        "snack": {"Nuts": 25, "Cheese": 40},
        "dinner": {"Salmon (cooked)": 180, "Cauliflower rice": 150, "Olive oil": 15},
    },
}


def _fit_portions(
    portions: list[tuple[str, int]], targets: tuple[float, float, float]
) -> list[float]:
    """Grams per food that bring the day close to the (protein, carbs, fat) targets.

    Least squares in calories, solved one food at a time. Portions are pulled
    towards their written size, so no single food takes all of the change.
    """
    kcal_per_g = (4, 4, 9)
    goal = [t * k for t, k in zip(targets, kcal_per_g)]
    # Calories from protein, carbs and fat in each written portion
    parts = [
        [FOODS[name][i] * grams / 100 * kcal_per_g[i] for i in range(3)]
        for name, grams in portions
    ]
    usual = sum(goal) / BASE_CALORIES
    pull = 60**2

    sizes = [1.0] * len(portions)
    for _ in range(200):
        for i, (name, grams) in enumerate(portions):
            max_grams = FOODS[name][3]
            if max_grams is None:
                continue
            missing = [
                goal[m] - sum(sizes[j] * parts[j][m] for j in range(len(parts)) if j != i)
                for m in range(3)
            ]
            # Total calories count as a fourth target, so they end up closest
            food = [*parts[i], 2 * sum(parts[i])]
            missing.append(2 * sum(missing))
            best = (sum(f * m for f, m in zip(food, missing)) + pull * usual) / (
                sum(f * f for f in food) + pull
            )
            sizes[i] = min(max(best, 0.25), max_grams / grams)

    return [size * grams for size, (_, grams) in zip(sizes, portions)]


def generate_meal_plan(
    goal: str, preference: str | None, protein: float, carbs: float, fat: float
) -> tuple[dict[str, list[dict]], dict[str, int]]:
    """Meals with grams for each food, and the totals they add up to."""
    plans = {"vegetarian": VEGETARIAN_PLANS, "keto": KETO_PLANS}.get(
        preference or "", STANDARD_PLANS
    )
    plan = plans[goal]
    portions = [item for foods in plan.values() for item in foods.items()]
    fitted = iter(_fit_portions(portions, (protein, carbs, fat)))

    meals: dict[str, list[dict]] = {}
    totals = [0.0, 0.0, 0.0]
    for meal, foods in plan.items():
        meals[meal] = []
        for name in foods:
            # Whole eggs, and steps of 5 g for everything else
            step = EGG_G if name == "Eggs" else 5
            grams = max(step, round(next(fitted) / step) * step)
            meals[meal].append({
                "name": name,
                "grams": grams,
                "pieces": grams // EGG_G if name == "Eggs" else None,
            })
            for i in range(3):
                totals[i] += FOODS[name][i] * grams / 100

    return meals, {
        "calories": round(totals[0] * 4 + totals[1] * 4 + totals[2] * 9),
        "protein": round(totals[0]),
        "carbs": round(totals[1]),
        "fat": round(totals[2]),
    }
