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


STANDARD_PLANS = {
    "bulk": {
        "breakfast": ["Oats", "4 Eggs", "Banana", "Milk"],
        "lunch": ["Rice", "Chicken Breast", "Vegetables"],
        "snack": ["Peanut Butter Sandwich", "Apple"],
        "dinner": ["Chicken", "Brown Rice", "Salad"],
    },
    "cut": {
        "breakfast": ["Egg Whites", "Oats"],
        "lunch": ["Grilled Chicken", "Broccoli"],
        "snack": ["Greek Yogurt"],
        "dinner": ["Fish", "Vegetables"],
    },
    "maintain": {
        "breakfast": ["Oats", "Eggs"],
        "lunch": ["Rice", "Chicken", "Vegetables"],
        "snack": ["Fruit", "Nuts"],
        "dinner": ["Paneer or Chicken", "Salad"],
    },
}

# The profile option is "Vegetarian / Vegan", so every item has a vegan choice
VEGETARIAN_PLANS = {
    "bulk": {
        "breakfast": ["Oats", "Soy or Dairy Milk", "Banana", "Peanut Butter"],
        "lunch": ["Rice", "Lentil Dal", "Tofu or Paneer", "Vegetables"],
        "snack": ["Peanut Butter Sandwich", "Apple"],
        "dinner": ["Chickpea Curry", "Brown Rice", "Salad"],
    },
    "cut": {
        "breakfast": ["Tofu Scramble", "Oats"],
        "lunch": ["Lentil Salad", "Broccoli"],
        "snack": ["Soy or Greek Yogurt"],
        "dinner": ["Grilled Tofu or Paneer", "Vegetables"],
    },
    "maintain": {
        "breakfast": ["Oats", "Soy or Dairy Milk", "Berries"],
        "lunch": ["Rice", "Kidney Beans", "Vegetables"],
        "snack": ["Fruit", "Nuts"],
        "dinner": ["Tofu or Paneer", "Salad"],
    },
}

KETO_PLANS = {
    "bulk": {
        "breakfast": ["4 Eggs", "Avocado", "Cheese"],
        "lunch": ["Chicken Thighs", "Leafy Greens", "Olive Oil"],
        "snack": ["Macadamia Nuts", "Cheese"],
        "dinner": ["Salmon", "Buttered Asparagus", "Salad"],
    },
    "cut": {
        "breakfast": ["Eggs", "Spinach"],
        "lunch": ["Grilled Chicken", "Broccoli"],
        "snack": ["Celery", "Almond Butter"],
        "dinner": ["Fish", "Zucchini"],
    },
    "maintain": {
        "breakfast": ["Eggs", "Avocado"],
        "lunch": ["Chicken", "Leafy Greens", "Olive Oil"],
        "snack": ["Nuts", "Cheese"],
        "dinner": ["Salmon or Beef", "Cauliflower Rice"],
    },
}


def generate_meal_plan(goal: str, preference: str | None = None) -> dict[str, list[str]]:
    plans = {"vegetarian": VEGETARIAN_PLANS, "keto": KETO_PLANS}.get(
        preference or "", STANDARD_PLANS
    )
    return plans[goal]
