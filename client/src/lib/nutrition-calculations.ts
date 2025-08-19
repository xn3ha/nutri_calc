export interface NutritionPlan {
  bmr: number;
  tdee: number;
  dailyCalories: number;
  dailyProtein: number;
  dailyCarbs: number;
  dailyFats: number;
  bmi: number;
  bmiCategory: string;
  proteinPercentage: number;
  carbsPercentage: number;
  fatsPercentage: number;
}

export function calculateBMR(age: number, gender: string, height: number, weight: number): number {
  // Mifflin-St Jeor Equation
  if (gender === 'male') {
    return 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    return 10 * weight + 6.25 * height - 5 * age - 161;
  }
}

export function calculateTDEE(bmr: number, activityLevel: number): number {
  return bmr * activityLevel;
}

export function calculateBMI(height: number, weight: number): number {
  const heightInMeters = height / 100;
  return weight / (heightInMeters * heightInMeters);
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal Weight';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function getGoalCalorieAdjustment(goal: string): number {
  switch (goal) {
    case 'loss':
      return 0.8; // 20% deficit for weight loss
    case 'gain':
      return 1.2; // 20% surplus for weight gain
    case 'muscle':
      return 1.1; // 10% surplus for muscle building
    case 'maintenance':
    default:
      return 1.0; // maintenance calories
  }
}

export function getMacroDistribution(goal: string): { protein: number; carbs: number; fats: number } {
  switch (goal) {
    case 'loss':
      return { protein: 35, carbs: 35, fats: 30 }; // Higher protein for weight loss
    case 'gain':
      return { protein: 25, carbs: 50, fats: 25 }; // Higher carbs for weight gain
    case 'muscle':
      return { protein: 30, carbs: 40, fats: 30 }; // Balanced for muscle building
    case 'maintenance':
    default:
      return { protein: 20, carbs: 50, fats: 30 }; // Standard balanced diet
  }
}

export function calculateNutritionPlan(
  age: number,
  gender: string,
  height: number,
  weight: number,
  activityLevel: number,
  goal: string
): NutritionPlan {
  const bmr = calculateBMR(age, gender, height, weight);
  const tdee = calculateTDEE(bmr, activityLevel);
  const bmi = calculateBMI(height, weight);
  const bmiCategory = getBMICategory(bmi);
  
  const calorieAdjustment = getGoalCalorieAdjustment(goal);
  const dailyCalories = Math.round(tdee * calorieAdjustment);
  
  const macroDistribution = getMacroDistribution(goal);
  
  // Calculate macronutrients in grams
  const proteinCalories = dailyCalories * (macroDistribution.protein / 100);
  const carbsCalories = dailyCalories * (macroDistribution.carbs / 100);
  const fatsCalories = dailyCalories * (macroDistribution.fats / 100);
  
  const dailyProtein = Math.round(proteinCalories / 4); // 4 calories per gram
  const dailyCarbs = Math.round(carbsCalories / 4); // 4 calories per gram
  const dailyFats = Math.round(fatsCalories / 9); // 9 calories per gram
  
  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    dailyCalories,
    dailyProtein,
    dailyCarbs,
    dailyFats,
    bmi: Math.round(bmi * 10) / 10,
    bmiCategory,
    proteinPercentage: macroDistribution.protein,
    carbsPercentage: macroDistribution.carbs,
    fatsPercentage: macroDistribution.fats,
  };
}

export function calculateTargetMet(
  actual: { calories: number; protein: number; carbs: number },
  target: { calories: number; protein: number; carbs: number }
): string {
  const caloriePercentage = (actual.calories / target.calories) * 100;
  const proteinPercentage = (actual.protein / target.protein) * 100;
  const carbsPercentage = (actual.carbs / target.carbs) * 100;
  
  const averagePercentage = (caloriePercentage + proteinPercentage + carbsPercentage) / 3;
  
  if (averagePercentage >= 90) return 'yes';
  if (averagePercentage >= 70) return 'partial';
  return 'no';
}
