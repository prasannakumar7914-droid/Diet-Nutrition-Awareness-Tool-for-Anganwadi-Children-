export type Gender = "Male" | "Female";
export type SchemeType = "ICDS" | "Mid-Day-Meal" | "State-Specific";
export type MealSlot = "breakfast" | "lunch" | "snack" | "dinner";
export type FoodCategory =
  | "grain"
  | "vegetable"
  | "protein"
  | "fruit"
  | "dairy"
  | "fat"
  | "condiment";

export interface Micronutrients {
  ironMg: number;
  calciumMg: number;
  vitaminAUg: number;
  vitaminCMg: number;
}

export interface FoodItem {
  id: string;
  name: string;
  category: FoodCategory;
  caloriesPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  keyMicronutrients: Micronutrients;
  costPer100gInr?: number;
}

export interface GrowthEntry {
  date: string;
  weightKg: number;
  heightCm: number;
  bmi: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  ageYears: number;
  gender: Gender;
  weightKg: number;
  heightCm: number;
  enrollmentDate: string;
  scheme: SchemeType;
  growthHistory: GrowthEntry[];
}

export interface IntakeItem {
  foodId: string;
  quantityGram: number;
}

export interface DailyIntakeLog {
  id: string;
  childId: string;
  date: string;
  meals: Record<MealSlot, IntakeItem[]>;
}

export interface PlannedFoodEntry {
  foodId: string;
  name: string;
  quantityGram: number;
  calories: number;
  proteinG: number;
  ironMg: number;
  calciumMg: number;
}

export interface GeneratedMealPlan {
  childId: string;
  generatedAt: string;
  meals: Record<MealSlot, PlannedFoodEntry[]>;
  deficitsIdentified: {
    calories: number;
    proteinG: number;
    ironMg: number;
    calciumMg: number;
  };
  rationale: string;
}
