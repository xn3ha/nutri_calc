import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { format, subDays } from "date-fns";
import { Download, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { NutritionEntry } from "@shared/schema";

export default function HistoryView() {
  const [timeRange, setTimeRange] = useState("all");
  const { toast } = useToast();
  const userId = "default-user"; // In real app, get from auth context

  // Calculate date range
  const getDateRange = () => {
    const today = new Date();
    switch (timeRange) {
      case "3months":
        return { startDate: format(subDays(today, 90), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") };
      case "6months":
        return { startDate: format(subDays(today, 180), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") };
      case "year":
        return { startDate: format(subDays(today, 365), "yyyy-MM-dd"), endDate: format(today, "yyyy-MM-dd") };
      default:
        return { startDate: undefined, endDate: undefined };
    }
  };

  const { startDate, endDate } = getDateRange();

  // Fetch nutrition entries
  const { data: entries = [], isLoading } = useQuery<NutritionEntry[]>({
    queryKey: ["/api/nutrition", userId, startDate, endDate],
    enabled: !!userId,
  });

  const deleteEntryMutation = useMutation({
    mutationFn: async (entryId: string) => {
      return apiRequest("DELETE", `/api/nutrition/entry/${entryId}`, undefined);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Entry deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete entry",
        variant: "destructive",
      });
    },
  });

  const handleDeleteEntry = (entryId: string) => {
    if (confirm("Are you sure you want to delete this entry?")) {
      deleteEntryMutation.mutate(entryId);
    }
  };

  const handleExportData = () => {
    if (entries.length === 0) {
      toast({
        title: "No Data",
        description: "No entries to export",
        variant: "destructive",
      });
      return;
    }

    const csvData = [
      ["Date", "Calories", "Protein (g)", "Carbs (g)", "Fats (g)", "Target Met"],
      ...entries.map((entry) => [
        entry.date,
        entry.calories,
        entry.protein,
        entry.carbs,
        entry.fats,
        entry.targetMet,
      ])
    ];

    const csvContent = csvData.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nutrition_history_${format(new Date(), "yyyy-MM-dd")}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Data exported successfully!",
    });
  };

  // Calculate summary stats
  const summaryStats = entries.length > 0 ? {
    totalEntries: entries.length,
    avgDailyCalories: Math.round(entries.reduce((sum, entry) => sum + Number(entry.calories), 0) / entries.length),
    goalAchievement: Math.round((entries.filter((entry) => entry.targetMet === 'yes').length / entries.length) * 100),
    bestStreak: 12, // TODO: Calculate actual streak
  } : { totalEntries: 0, avgDailyCalories: 0, goalAchievement: 0, bestStreak: 0 };

  return (
    <Card className="shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Nutrition History</h2>
          <div className="flex space-x-3">
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              data-testid="select-time-range"
            >
              <option value="all">All Time</option>
              <option value="3months">Last 3 months</option>
              <option value="6months">Last 6 months</option>
              <option value="year">Last year</option>
            </select>
            <Button
              onClick={handleExportData}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90"
              data-testid="button-export"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="text-sm font-medium text-primary mb-1">Total Entries</div>
            <div data-testid="text-total-entries" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{summaryStats.totalEntries}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">All time</div>
          </div>
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
            <div className="text-sm font-medium text-blue-600 dark:text-blue-400 mb-1">Avg. Daily Calories</div>
            <div data-testid="text-avg-daily-calories" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{summaryStats.avgDailyCalories.toLocaleString()}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Selected period</div>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4">
            <div className="text-sm font-medium text-green-600 dark:text-green-400 mb-1">Goal Achievement</div>
            <div data-testid="text-goal-achievement" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{summaryStats.goalAchievement}%</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Target hit rate</div>
          </div>
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
            <div className="text-sm font-medium text-yellow-600 dark:text-yellow-400 mb-1">Best Streak</div>
            <div data-testid="text-best-streak" className="text-2xl font-bold text-gray-900 dark:text-gray-100">{summaryStats.bestStreak}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Consecutive days</div>
          </div>
        </div>

        {/* Historical Data Table */}
        {isLoading ? (
          <div className="text-center py-8">
            <div className="text-gray-500 dark:text-gray-400">Loading entries...</div>
          </div>
        ) : entries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Calories</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Protein (g)</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Carbs (g)</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Fats (g)</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Target Met</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-gray-100">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {entries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-gray-50 dark:hover:bg-gray-800" data-testid={`row-entry-${entry.id}`}>
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100">
                      {format(new Date(entry.date), "MMM d, yyyy")}
                    </td>
                    <td className="py-3 px-4 text-gray-900 dark:text-gray-100">{Number(entry.calories).toLocaleString()}</td>
                    <td className="py-3 px-4 text-blue-600 dark:text-blue-400 font-medium">{Number(entry.protein)}</td>
                    <td className="py-3 px-4 text-green-600 dark:text-green-400 font-medium">{Number(entry.carbs)}</td>
                    <td className="py-3 px-4 text-yellow-600 dark:text-yellow-400 font-medium">{Number(entry.fats)}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        entry.targetMet === 'yes' ? 'bg-success/10 text-success' :
                        entry.targetMet === 'partial' ? 'bg-warning/10 text-warning' :
                        'bg-danger/10 text-danger'
                      }`}>
                        {entry.targetMet === 'yes' ? 'Yes' : 
                         entry.targetMet === 'partial' ? 'Partial' : 'No'}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex space-x-2">
                        <button
                          data-testid={`button-edit-${entry.id}`}
                          className="text-primary hover:text-primary/80 text-sm font-medium"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          data-testid={`button-delete-${entry.id}`}
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="text-danger hover:text-danger/80 text-sm font-medium"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400 mb-4">No nutrition entries found</div>
            <div className="text-sm text-gray-400">Start tracking your nutrition to see your history here</div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}