import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { ShoppingBag, Car, Tv, Zap, ShoppingCart, Heart, GraduationCap, MoreHorizontal, Trash2 } from "lucide-react";

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

interface ExpenseListProps {
  expenses: Expense[];
  onDeleteExpense: (id: string) => void;
  currencySymbol?: string;
}

const categoryIcons: Record<string, any> = {
  Food: ShoppingBag,
  Transport: Car,
  Entertainment: Tv,
  Utilities: Zap,
  Shopping: ShoppingCart,
  Healthcare: Heart,
  Education: GraduationCap,
  Other: MoreHorizontal
};

const categoryColors: Record<string, string> = {
  Food: "bg-orange-100 text-orange-700 border-orange-200",
  Transport: "bg-blue-100 text-blue-700 border-blue-200",
  Entertainment: "bg-purple-100 text-purple-700 border-purple-200",
  Utilities: "bg-yellow-100 text-yellow-700 border-yellow-200",
  Shopping: "bg-pink-100 text-pink-700 border-pink-200",
  Healthcare: "bg-red-100 text-red-700 border-red-200",
  Education: "bg-green-100 text-green-700 border-green-200",
  Other: "bg-gray-100 text-gray-700 border-gray-200"
};

export function ExpenseList({ expenses, onDeleteExpense, currencySymbol = '₹' }: ExpenseListProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-xl font-semibold mb-6 text-gray-900">Recent Transactions</h2>
      <div className="space-y-4">
        {expenses.length === 0 ? (
          <p className="text-center text-gray-500 py-8">No expenses yet. Add your first expense to get started!</p>
        ) : (
          expenses.map((expense) => {
            const Icon = categoryIcons[expense.category] || MoreHorizontal;
            return (
              <div
                key={expense.id}
                className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 transition-colors border border-gray-100"
              >
                <div className="flex items-center gap-4 flex-1">
                  <div className={`p-2.5 rounded-lg ${categoryColors[expense.category]}`}>
                    <Icon className="size-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{expense.description}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className={categoryColors[expense.category]}>
                        {expense.category}
                      </Badge>
                      <span className="text-sm text-gray-500">{formatDate(expense.date)}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-lg font-semibold text-red-600">
                    -{currencySymbol}{expense.amount.toFixed(2)}
                  </div>
                  <button
                    onClick={() => onDeleteExpense(expense.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Expense"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
