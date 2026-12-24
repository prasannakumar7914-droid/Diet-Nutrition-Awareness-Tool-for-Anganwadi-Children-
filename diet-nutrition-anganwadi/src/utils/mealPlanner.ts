import {
  ChildProfile,
  DailyIntakeLog,
  FoodItem,
  GeneratedMealPlan,
  MealSlot,
  PlannedFoodEntry,
} from "../types/nutrition";

export const SEED_FOODS: FoodItem[] = [
  {
    id: "food-rice",
    name: "Steamed Rice (Raw equiv.)",
    category: "grain",
    caloriesPer100g: 345,
    proteinPer100g: 6.8,
    carbsPer100g: 78.2,
    fatPer100g: 0.5,
    keyMicronutrients: { ironMg: 0.7, calciumMg: 10, vitaminAUg: 0, vitaminCMg: 0 },
    costPer100gInr: 6,
  },
  {
    id: "food-ragi",
    name: "Ragi (Finger Millet) Flour",
    category: "grain",
    caloriesPer100g: 328,
    proteinPer100g: 7.3,
    carbsPer100g: 72.0,
    fatPer100g: 1.3,
    keyMicronutrients: { ironMg: 3.9, calciumMg: 344, vitaminAUg: 0, vitaminCMg: 0 },
    costPer100gInr: 8,
  },
  {
    id: "food-moong-dal",
    name: "Green Moong Dal",
    category: "protein",
    caloriesPer100g: 347,
    proteinPer100g: 24.0,
    carbsPer100g: 59.0,
    fatPer100g: 1.2,
    keyMicronutrients: { ironMg: 3.9, calciumMg: 75, vitaminAUg: 10, vitaminCMg: 0 },
    costPer100gInr: 14,
  },
  {
    id: "food-milk",
    name: "Toned Milk",
    category: "dairy",
    caloriesPer100g: 60,
    proteinPer100g: 3.2,
    carbsPer100g: 4.7,
    fatPer100g: 3.0,
    keyMicronutrients: { ironMg: 0.1, calciumMg: 120, vitaminAUg: 45, vitaminCMg: 1 },
    costPer100gInr: 7,
  },
  {
    id: "food-spinach",
    name: "Spinach (Palak)",
    category: "vegetable",
    caloriesPer100g: 23,
    proteinPer100g: 2.9,
    carbsPer100g: 3.6,
    fatPer100g: 0.4,
    keyMicronutrients: { ironMg: 2.7, calciumMg: 99, vitaminAUg: 469, vitaminCMg: 28 },
    costPer100gInr: 5,
  },
  {
    id: "food-banana",
    name: "Banana",
    category: "fruit",
    caloriesPer100g: 89,
    proteinPer100g: 1.1,
    carbsPer100g: 22.8,
    fatPer100g: 0.3,
    keyMicronutrients: { ironMg: 0.3, calciumMg: 5, vitaminAUg: 3, vitaminCMg: 9 },
    costPer100gInr: 6,
  },
  {
    id: "food-oil",
    name: "Groundnut Oil",
    category: "fat",
    caloriesPer100g: 884,
    proteinPer100g: 0,
    carbsPer100g: 0,
    fatPer100g: 100,
    keyMicronutrients: { ironMg: 0, calciumMg: 0, vitaminAUg: 0, vitaminCMg: 0 },
    costPer100gInr: 18,
  },
];

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  if (heightM <= 0) return 0;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

export function getDailyTarget(ageYears: number) {
  if (ageYears <= 3) {
    return { calories: 1050, proteinG: 16, ironMg: 8, calciumMg: 500 };
  }
  return { calories: 1350, proteinG: 20, ironMg: 10, calciumMg: 600 };
}

export function computeIntakeTotals(
  log: DailyIntakeLog | undefined,
  foods: FoodItem[]
) {
  const foodMap = new Map(foods.map((f) => [f.id, f]));
  let calories = 0;
  let proteinG = 0;
  let ironMg = 0;
  let calciumMg = 0;

  if (!log) {
    return { calories, proteinG, ironMg, calciumMg };
  }

  (Object.keys(log.meals) as MealSlot[]).forEach((slot) => {
    for (const entry of log.meals[slot]) {
      const food = foodMap.get(entry.foodId);
      if (!food) continue;
      const factor = entry.quantityGram / 100;
      calories += food.caloriesPer100g * factor;
      proteinG += food.proteinPer100g * factor;
      ironMg += food.keyMicronutrients.ironMg * factor;
      calciumMg += food.keyMicronutrients.calciumMg * factor;
    }
  });

  return {
    calories: Math.round(calories),
    proteinG: Number(proteinG.toFixed(1)),
    ironMg: Number(ironMg.toFixed(1)),
    calciumMg: Math.round(calciumMg),
  };
}

function toPlannedEntry(food: FoodItem, quantityGram: number): PlannedFoodEntry {
  const factor = quantityGram / 100;
  return {
    foodId: food.id,
    name: food.name,
    quantityGram,
    calories: Math.round(food.caloriesPer100g * factor),
    proteinG: Number((food.proteinPer100g * factor).toFixed(1)),
    ironMg: Number((food.keyMicronutrients.ironMg * factor).toFixed(2)),
    calciumMg: Math.round(food.keyMicronutrients.calciumMg * factor),
  };
}

export function generateMealPlan(
  child: ChildProfile,
  intakeLog: DailyIntakeLog | undefined,
  foods: FoodItem[]
): GeneratedMealPlan {
  const target = getDailyTarget(child.ageYears);
  const current = computeIntakeTotals(intakeLog, foods);
  const deficits = {
    calories: Math.max(0, target.calories - current.calories),
    proteinG: Number(Math.max(0, target.proteinG - current.proteinG).toFixed(1)),
    ironMg: Number(Math.max(0, target.ironMg - current.ironMg).toFixed(1)),
    calciumMg: Math.max(0, target.calciumMg - current.calciumMg),
  };

  const byId = new Map(foods.map((f) => [f.id, f]));
  const ragi = byId.get("food-ragi") ?? foods[0];
  const milk = byId.get("food-milk") ?? foods[0];
  const dal = byId.get("food-moong-dal") ?? foods[0];
  const rice = byId.get("food-rice") ?? foods[0];
  const spinach = byId.get("food-spinach") ?? foods[0];
  const banana = byId.get("food-banana") ?? foods[0];

  const scale = deficits.calories > 0 ? Math.min(1.4, Math.max(0.75, deficits.calories / 800)) : 0.85;

  const meals: Record<MealSlot, PlannedFoodEntry[]> = {
    breakfast: [
      toPlannedEntry(ragi, Math.round(40 * scale)),
      toPlannedEntry(milk, Math.round(150 * scale)),
    ],
    lunch: [
      toPlannedEntry(rice, Math.round(60 * scale)),
      toPlannedEntry(dal, Math.round(35 * scale)),
      toPlannedEntry(spinach, Math.round(40 * scale)),
    ],
    snack: [toPlannedEntry(banana, Math.round(80 * scale))],
    dinner: [
      toPlannedEntry(ragi, Math.round(35 * scale)),
      toPlannedEntry(dal, Math.round(30 * scale)),
      toPlannedEntry(milk, Math.round(100 * scale)),
    ],
  };

  const focusAreas: string[] = [];
  if (deficits.proteinG > 2) focusAreas.push(`protein (${deficits.proteinG}g gap)`);
  if (deficits.ironMg > 1.5) focusAreas.push(`iron (${deficits.ironMg}mg gap)`);
  if (deficits.calciumMg > 80) focusAreas.push(`calcium (${deficits.calciumMg}mg gap)`);

  const rationale =
    focusAreas.length > 0
      ? `Prioritized low-cost ragi, moong dal, palak, and milk to address ${focusAreas.join(", ")} while keeping portions age-appropriate for a ${child.ageYears}-year-old child.`
      : `Balanced daily portions of ragi, pulses, greens, fruit, and milk maintain steady energy and micronutrient coverage for a ${child.ageYears}-year-old child.`;

  return {
    childId: child.id,
    generatedAt: new Date().toISOString(),
    meals,
    deficitsIdentified: deficits,
    rationale,
  };
}
