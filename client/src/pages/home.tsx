import { useState } from "react";
import { Heart, User } from "lucide-react";
import NutritionCalculator from "../components/nutrition-calculator";
import ProgressTracker from "../components/progress-tracker";
import HistoryView from "../components/history-view";

export default function Home() {
  const [activeTab, setActiveTab] = useState("calculator");

  const tabs = [
    { id: "calculator", label: "Calculator" },
    { id: "progress", label: "Progress" },
    { id: "history", label: "History" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">NutriPlan</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  data-testid={`tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-1 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? "text-primary border-primary"
                      : "text-gray-500 hover:text-gray-700 border-transparent"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
            <div className="flex items-center space-x-4">
              <button
                data-testid="button-profile"
                className="text-gray-500 hover:text-gray-700"
              >
                <User className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className="md:hidden bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              data-testid={`mobile-tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`px-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "text-primary border-primary"
                  : "text-gray-500 hover:text-gray-700 border-transparent"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === "calculator" && <NutritionCalculator />}
        {activeTab === "progress" && <ProgressTracker />}
        {activeTab === "history" && <HistoryView />}
      </main>
    </div>
  );
}
