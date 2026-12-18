import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Sparkles, TrendingDown, AlertCircle, CheckCircle } from "lucide-react";
import { useMemo } from "react";

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

interface AISavingsRecommendationsProps {
  expenses: Expense[];
  monthlyBudget: number;
  currencySymbol?: string;
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  potentialSavings: number;
  category: string;
  priority: "high" | "medium" | "low";
}

export function AISavingsRecommendations({ expenses, monthlyBudget, currencySymbol = '₹' }: AISavingsRecommendationsProps) {
  const recommendations = useMemo(() => {
    const recs: Recommendation[] = [];

    // Calculate category totals
    const categoryTotals = expenses.reduce((acc, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {} as Record<string, number>);

    const totalSpent = expenses.reduce((sum, exp) => sum + exp.amount, 0);

    // Recommendation 1: High food spending
    if (categoryTotals['Food'] > 150) {
      const potentialSavings = Math.round((categoryTotals['Food'] * 0.25) * 100) / 100;
      recs.push({
        id: '1',
        title: 'Reduce Food Expenses',
        description: `You've spent ${currencySymbol}${categoryTotals['Food'].toFixed(2)} on food. Consider meal prepping or cooking at home more often to save money.`,
        potentialSavings,
        category: 'Food',
        priority: 'high'
      });
    }

    // Recommendation 2: Entertainment subscriptions
    if (categoryTotals['Entertainment'] > 0) {
      const potentialSavings = Math.round((categoryTotals['Entertainment'] * 0.4) * 100) / 100;
      recs.push({
        id: '2',
        title: 'Review Entertainment Subscriptions',
        description: `You're spending ${currencySymbol}${categoryTotals['Entertainment'].toFixed(2)} on entertainment. Review your subscriptions and cancel unused services.`,
        potentialSavings,
        category: 'Entertainment',
        priority: 'medium'
      });
    }

    // Recommendation 3: Transportation costs
    if (categoryTotals['Transport'] > 40) {
      const potentialSavings = Math.round((categoryTotals['Transport'] * 0.3) * 100) / 100;
      recs.push({
        id: '3',
        title: 'Optimize Transportation',
        description: `Your transport costs are ${currencySymbol}${categoryTotals['Transport'].toFixed(2)}. Consider carpooling, public transit, or cycling for short trips.`,
        potentialSavings,
        category: 'Transport',
        priority: 'medium'
      });
    }

    // Recommendation 4: Budget awareness
    const budgetUsed = (totalSpent / monthlyBudget) * 100;
    if (budgetUsed > 50) {
      const potentialSavings = Math.round((totalSpent * 0.15) * 100) / 100;
      recs.push({
        id: '4',
        title: 'Budget Alert',
        description: `You've used ${budgetUsed.toFixed(0)}% of your monthly budget. Consider setting spending limits for each category to stay on track.`,
        potentialSavings,
        category: 'General',
        priority: budgetUsed > 80 ? 'high' : 'medium'
      });
    }

    // Recommendation 5: Utility optimization
    if (categoryTotals['Utilities'] > 100) {
      const potentialSavings = Math.round((categoryTotals['Utilities'] * 0.2) * 100) / 100;
      recs.push({
        id: '5',
        title: 'Lower Utility Bills',
        description: `Your utility costs are ${currencySymbol}${categoryTotals['Utilities'].toFixed(2)}. Simple changes like LED bulbs and smart thermostats can reduce costs.`,
        potentialSavings,
        category: 'Utilities',
        priority: 'low'
      });
    }

    // Recommendation 6: General savings tip
    if (recs.length < 3) {
      recs.push({
        id: '6',
        title: 'Build an Emergency Fund',
        description: 'Great job tracking expenses! Consider setting aside 10-15% of your budget for savings and emergencies.',
        potentialSavings: totalSpent * 0.1,
        category: 'Savings',
        priority: 'medium'
      });
    }

    return recs.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }, [expenses, monthlyBudget]);

  const totalPotentialSavings = recommendations.reduce((sum, rec) => sum + rec.potentialSavings, 0);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-700 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return AlertCircle;
      case 'medium': return TrendingDown;
      case 'low': return CheckCircle;
      default: return Sparkles;
    }
  };

  return (
    <Card className="p-6 mb-8 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg">
          <Sparkles className="size-6 text-white" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold text-gray-900">AI Savings Recommendations</h2>
          <p className="text-sm text-gray-600">Personalized insights to help you save money</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-600">Potential Monthly Savings</p>
          <p className="text-2xl font-bold text-green-600">{currencySymbol}{totalPotentialSavings.toFixed(2)}</p>
        </div>
      </div>

      <div className="space-y-4">
        {recommendations.map((rec) => {
          const PriorityIcon = getPriorityIcon(rec.priority);
          return (
            <div
              key={rec.id}
              className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className={`p-2 rounded-lg ${getPriorityColor(rec.priority)}`}>
                  <PriorityIcon className="size-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{rec.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={getPriorityColor(rec.priority)}>
                          {rec.priority.toUpperCase()}
                        </Badge>
                        <span className="text-xs text-gray-500">{rec.category}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-green-600">
                        {currencySymbol}{rec.potentialSavings.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500">potential savings</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{rec.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {recommendations.length === 0 && (
        <div className="text-center py-8">
          <Sparkles className="size-12 text-purple-300 mx-auto mb-3" />
          <p className="text-gray-600">Add more expenses to get personalized AI recommendations!</p>
        </div>
      )}
    </Card>
  );
}
