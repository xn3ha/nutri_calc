import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { TrendingUp, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { calculateTargetMet } from "@/lib/nutrition-calculations";
import { ProgressChart } from "@/components/ui/chart";
import type { UserProfile, NutritionEntry } from "@shared/schema";

const addEntrySchema = z.object({
  date: z.string(),
  calories: z.number().min(0),
  protein: z.number().min(0),
  carbs: z.number().min(0),
  fats: z.number().min(0),
});

type AddEntryData = z.infer<typeof addEntrySchema>;

export default function ProgressTracker() {
  const [dateRange, setDateRange] = useState("7");
  const { toast } = useToast();
  const userId = "default-user"; // In real app, get from auth context

  const today = format(new Date(), "yyyy-MM-dd");
  const startDate = format(subDays(new Date(), parseInt(dateRange)), "yyyy-MM-dd");

  // Fetch user profile for targets
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/profile", userId],
    enabled: !!userId,
  });

  // Fetch nutrition entries
  const { data: entries = [] } = useQuery<NutritionEntry[]>({
    queryKey: ["/api/nutrition", userId, startDate, today],
    enabled: !!userId,
  });

  const addEntryForm = useForm<AddEntryData>({
    resolver: zodResolver(addEntrySchema),
    defaultValues: {
      date: today,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
    },
  });

  const addEntryMutation = useMutation({
    mutationFn: async (data: AddEntryData) => {
      const targetMet = profile ? calculateTargetMet(
        { calories: data.calories, protein: data.protein, carbs: data.carbs },
        { 
          calories: Number(profile.dailyCalories), 
          protein: Number(profile.dailyProtein), 
          carbs: Number(profile.dailyCarbs) 
        }
      ) : 'no';

      return apiRequest("POST", `/api/nutrition/${userId}`, {
        ...data,
        targetMet,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Entry added successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
      addEntryForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add entry",
        variant: "destructive",
      });
    },
  });

  const onAddEntry = (data: AddEntryData) => {
    addEntryMutation.mutate(data);
  };

  // Get today's entry
  const todayEntry = entries.find((entry) => entry.date === today);
  
  // Calculate weekly stats
  const weeklyStats = entries.length > 0 ? {
    avgCalories: Math.round(entries.reduce((sum, entry) => sum + Number(entry.calories), 0) / entries.length),
    targetHitRate: Math.round((entries.filter((entry) => entry.targetMet === 'yes').length / entries.length) * 100),
    bestStreak: 5, // TODO: Calculate actual streak
  } : { avgCalories: 0, targetHitRate: 0, bestStreak: 0 };

  // Prepare chart data
  const chartData = entries.slice(-7).map((entry) => ({
    date: format(new Date(entry.date), "MMM dd"),
    calories: Number(entry.calories),
    target: profile ? Number(profile.dailyCalories) : 2000,
  }));

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* Progress Overview */}
      <div className="lg:col-span-2 space-y-6">
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Progress Overview</h2>
              <select 
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                data-testid="select-date-range"
              >
                <option value="7">Last 7 days</option>
                <option value="30">Last 30 days</option>
                <option value="90">Last 3 months</option>
              </select>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6" style={{ height: '300px' }}>
              <ProgressChart data={chartData} />
            </div>

            {/* Daily Intake vs Targets */}
            {todayEntry && profile && (
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Today's Calories</div>
                  <div data-testid="text-today-calories" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{Number(todayEntry.calories).toLocaleString()}</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">of {Number(profile.dailyCalories).toLocaleString()} target</div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ width: `${Math.min((Number(todayEntry.calories) / Number(profile.dailyCalories)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Today's Protein</div>
                  <div data-testid="text-today-protein" className="text-2xl font-bold text-blue-900 dark:text-blue-100">{Number(todayEntry.protein)}g</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">of {Number(profile.dailyProtein)}g target</div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((Number(todayEntry.protein) / Number(profile.dailyProtein)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Today's Carbs</div>
                  <div data-testid="text-today-carbs" className="text-2xl font-bold text-green-900 dark:text-green-100">{Number(todayEntry.carbs)}g</div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">of {Number(profile.dailyCarbs)}g target</div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((Number(todayEntry.carbs) / Number(profile.dailyCarbs)) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Entries */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Recent Entries</h3>
            {entries.length > 0 ? (
              <div className="space-y-4">
                {entries.slice(0, 5).map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div>
                      <div className="font-medium text-gray-900 dark:text-gray-100">
                        {format(new Date(entry.date), "MMMM d, yyyy")}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-gray-400">
                        {Number(entry.calories).toLocaleString()} kcal • {Number(entry.protein)}g protein • {Number(entry.carbs)}g carbs
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-sm font-medium ${
                        entry.targetMet === 'yes' ? 'text-success' : 
                        entry.targetMet === 'partial' ? 'text-warning' : 'text-danger'
                      }`}>
                        {entry.targetMet === 'yes' ? 'Goal Met' : 
                         entry.targetMet === 'partial' ? 'Partial' : 'Under Target'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No entries yet. Add your first entry using the form on the right.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stats Sidebar */}
      <div className="space-y-6">
        {/* Weekly Stats */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Weekly Stats</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Avg. Calories</span>
                <span data-testid="text-avg-calories" className="font-semibold text-gray-900 dark:text-gray-100">{weeklyStats.avgCalories.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Target Hit Rate</span>
                <span data-testid="text-hit-rate" className="font-semibold text-success">{weeklyStats.targetHitRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Best Day</span>
                <span className="font-semibold text-gray-900 dark:text-gray-100">Monday</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Streak</span>
                <span className="font-semibold text-primary">{weeklyStats.bestStreak} days</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Goals Achievement */}
        {profile && (
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Goals Achievement</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Weekly Calorie Goal</span>
                    <span className="font-medium">89%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-primary h-2 rounded-full" style={{ width: "89%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Protein Target</span>
                    <span className="font-medium">94%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: "94%" }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Carb Target</span>
                    <span className="font-medium">85%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: "85%" }}></div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Add Entry */}
        <Card className="shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">Quick Add Entry</h3>
            <Form {...addEntryForm}>
              <form onSubmit={addEntryForm.handleSubmit(onAddEntry)} className="space-y-4">
                <FormField
                  control={addEntryForm.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input data-testid="input-entry-date" type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addEntryForm.control}
                  name="calories"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Calories</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-entry-calories"
                          type="number"
                          placeholder="2000"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={addEntryForm.control}
                    name="protein"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Protein (g)</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-entry-protein"
                            type="number"
                            placeholder="100"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={addEntryForm.control}
                    name="carbs"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Carbs (g)</FormLabel>
                        <FormControl>
                          <Input
                            data-testid="input-entry-carbs"
                            type="number"
                            placeholder="250"
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={addEntryForm.control}
                  name="fats"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Fats (g)</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-entry-fats"
                          type="number"
                          placeholder="70"
                          {...field}
                          onChange={(e) => field.onChange(Number(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  data-testid="button-add-entry"
                  type="submit"
                  disabled={addEntryMutation.isPending}
                  className="w-full bg-primary text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary/90"
                >
                  {addEntryMutation.isPending ? "Adding..." : "Add Entry"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}