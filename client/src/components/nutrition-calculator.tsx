import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Calculator, BarChart3, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateNutritionPlan } from "@/lib/nutrition-calculations";
import MacroChart from "@/components/ui/chart";

const formSchema = z.object({
  age: z.number().min(16).max(100),
  gender: z.enum(["male", "female"]),
  height: z.number().min(100).max(250),
  weight: z.number().min(30).max(300),
  activityLevel: z.number(),
  goal: z.enum(["loss", "maintenance", "gain", "muscle"]),
});

type FormData = z.infer<typeof formSchema>;

interface NutritionResults {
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

export default function NutritionCalculator() {
  const [results, setResults] = useState<NutritionResults | null>(null);
  const { toast } = useToast();

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      age: 25,
      gender: "male",
      height: 175,
      weight: 70,
      activityLevel: 1.55,
      goal: "maintenance",
    },
  });

  const saveProfileMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const userId = "default-user"; // In real app, get from auth context
      return apiRequest("POST", `/api/profile/${userId}`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Nutrition plan saved to your profile!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save nutrition plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    const nutritionPlan = calculateNutritionPlan(
      data.age,
      data.gender,
      data.height,
      data.weight,
      data.activityLevel,
      data.goal
    );
    
    setResults(nutritionPlan);
  };

  const handleSaveProgress = () => {
    const formData = form.getValues();
    saveProfileMutation.mutate(formData);
  };

  const activityLevels = [
    { value: 1.2, label: "Sedentary", description: "Little or no exercise" },
    { value: 1.375, label: "Light Activity", description: "Light exercise 1-3 days/week" },
    { value: 1.55, label: "Moderate Activity", description: "Moderate exercise 3-5 days/week" },
    { value: 1.725, label: "Very Active", description: "Hard exercise 6-7 days/week" },
    { value: 1.9, label: "Extremely Active", description: "Very hard exercise, physical job" },
  ];

  const goals = [
    { value: "loss", label: "Weight Loss", description: "Lose 0.5-1 kg/week", icon: "📉", color: "text-danger" },
    { value: "maintenance", label: "Maintenance", description: "Maintain current weight", icon: "📊", color: "text-info" },
    { value: "gain", label: "Weight Gain", description: "Gain 0.25-0.5 kg/week", icon: "📈", color: "text-success" },
    { value: "muscle", label: "Muscle Building", description: "Build lean muscle mass", icon: "💪", color: "text-warning" },
  ];

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Calculator Form */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <Calculator className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nutrition Calculator</h2>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Personal Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="age"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Age</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-age"
                          type="number"
                          placeholder="25"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-gender">
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="height"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Height (cm)</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-height"
                          type="number"
                          placeholder="175"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="weight"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Weight (kg)</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-weight"
                          type="number"
                          step="0.1"
                          placeholder="70"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Activity Level */}
              <FormField
                control={form.control}
                name="activityLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activity Level</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value.toString()}
                        onValueChange={(value) => field.onChange(Number(value))}
                        className="space-y-3"
                      >
                        {activityLevels.map((level) => (
                          <div key={level.value} className="flex items-center space-x-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                            <RadioGroupItem
                              data-testid={`radio-activity-${level.value}`}
                              value={level.value.toString()}
                              id={`activity-${level.value}`}
                            />
                            <Label htmlFor={`activity-${level.value}`} className="flex-1 cursor-pointer">
                              <div className="font-medium text-gray-900 dark:text-gray-100">{level.label}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{level.description}</div>
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Goals */}
              <FormField
                control={form.control}
                name="goal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fitness Goal</FormLabel>
                    <FormControl>
                      <RadioGroup
                        value={field.value}
                        onValueChange={field.onChange}
                        className="grid md:grid-cols-2 gap-3"
                      >
                        {goals.map((goal) => (
                          <div key={goal.value} className="flex items-center justify-center p-4 border-2 border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary hover:bg-primary/5 transition-all cursor-pointer">
                            <RadioGroupItem
                              data-testid={`radio-goal-${goal.value}`}
                              value={goal.value}
                              id={`goal-${goal.value}`}
                              className="sr-only"
                            />
                            <Label htmlFor={`goal-${goal.value}`} className="text-center cursor-pointer">
                              <div className={`text-2xl mb-2 ${goal.color}`}>{goal.icon}</div>
                              <div className="font-medium text-gray-900 dark:text-gray-100">{goal.label}</div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">{goal.description}</div>
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                data-testid="button-calculate"
                type="submit"
                className="w-full bg-primary text-white py-4 px-6 rounded-lg font-semibold hover:bg-primary/90"
              >
                Calculate My Nutrition Plan
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* Results Display */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-secondary" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Your Nutrition Plan</h2>
          </div>

          {results ? (
            <>
              {/* BMI and Basic Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">BMI</div>
                  <div data-testid="text-bmi" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{results.bmi}</div>
                  <div className="text-sm text-success">{results.bmiCategory}</div>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">BMR</div>
                  <div data-testid="text-bmr" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{results.bmr.toLocaleString()}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">kcal/day</div>
                </div>
              </div>

              {/* Daily Targets */}
              <div className="space-y-4 mb-6">
                <div className="bg-gradient-to-r from-primary to-success rounded-xl p-6 text-white">
                  <div className="text-sm font-medium opacity-90 mb-1">Daily Calories</div>
                  <div data-testid="text-calories" className="text-3xl font-bold">{results.dailyCalories.toLocaleString()}</div>
                  <div className="text-sm opacity-90">For {form.getValues().goal.charAt(0).toUpperCase() + form.getValues().goal.slice(1)}</div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <div className="text-xs font-medium text-blue-600 dark:text-blue-400 uppercase tracking-wide mb-1">Protein</div>
                    <div data-testid="text-protein" className="text-xl font-bold text-blue-900 dark:text-blue-100">{results.dailyProtein}g</div>
                    <div className="text-xs text-blue-600 dark:text-blue-400">{results.proteinPercentage}% • {results.dailyProtein * 4} kcal</div>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
                    <div className="text-xs font-medium text-green-600 dark:text-green-400 uppercase tracking-wide mb-1">Carbs</div>
                    <div data-testid="text-carbs" className="text-xl font-bold text-green-900 dark:text-green-100">{results.dailyCarbs}g</div>
                    <div className="text-xs text-green-600 dark:text-green-400">{results.carbsPercentage}% • {results.dailyCarbs * 4} kcal</div>
                  </div>
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                    <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 uppercase tracking-wide mb-1">Fats</div>
                    <div data-testid="text-fats" className="text-xl font-bold text-yellow-900 dark:text-yellow-100">{results.dailyFats}g</div>
                    <div className="text-xs text-yellow-600 dark:text-yellow-400">{results.fatsPercentage}% • {results.dailyFats * 9} kcal</div>
                  </div>
                </div>
              </div>

              {/* Macronutrient Chart */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Macronutrient Breakdown</h3>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                  <MacroChart
                    data={[
                      { name: "Protein", value: results.proteinPercentage, color: "#3B82F6" },
                      { name: "Carbs", value: results.carbsPercentage, color: "#10B981" },
                      { name: "Fats", value: results.fatsPercentage, color: "#F59E0B" },
                    ]}
                  />
                </div>
              </div>

              {/* Recommendations */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 mb-6">
                <div className="flex items-start space-x-3">
                  <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Recommendations</h4>
                    <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                      <li>• Spread protein intake evenly throughout the day</li>
                      <li>• Focus on complex carbohydrates for sustained energy</li>
                      <li>• Include healthy fats like nuts, avocado, and olive oil</li>
                      <li>• Stay hydrated with at least 8-10 glasses of water daily</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Save Profile Button */}
              <Button
                data-testid="button-save-profile"
                onClick={handleSaveProgress}
                disabled={saveProfileMutation.isPending}
                className="w-full bg-secondary text-white py-3 px-6 rounded-lg font-semibold hover:bg-secondary/90"
              >
                {saveProfileMutation.isPending ? "Saving..." : "Save to Profile"}
              </Button>
            </>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-gray-400 mb-4">Enter your details and click calculate to see your personalized nutrition plan</div>
              <div className="text-sm text-gray-400 dark:text-gray-500">Your plan will include daily calorie, protein, carbohydrate, and fat targets</div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}