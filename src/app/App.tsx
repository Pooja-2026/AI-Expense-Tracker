import { useState, useEffect } from "react";
import { Wallet, TrendingUp, TrendingDown, Target, PiggyBank, Plus, LogOut, User as UserIcon } from "lucide-react";
import { StatCard } from "@/app/components/StatCard";
import { Button } from "@/app/components/ui/button";
import { ExpenseForm } from "@/app/components/ExpenseForm";
import { ExpenseList } from "@/app/components/ExpenseList";
import { SpendingCharts } from "@/app/components/SpendingCharts";
import { AISavingsRecommendations } from "@/app/components/AISavingsRecommendations";
import { Login } from "@/app/components/Login";
import { SignUp } from "@/app/components/SignUp";
import { ForgotPassword } from "@/app/components/ForgotPassword";
import { BadgeGallery } from "@/app/components/BadgeGallery";
import { YearlySummary } from "@/app/components/YearlySummary";
import { Bell, FileDown, AlertCircle } from "lucide-react";

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
}

interface User {
  id: number;
  email: string;
  name: string;
  monthly_budget: number;
  currency: string;
}

type AuthView = 'login' | 'signup' | 'forgot-password';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authView, setAuthView] = useState<AuthView>('signup');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [wellnessScore, setWellnessScore] = useState<number>(100);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(2000);
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [badges, setBadges] = useState<any[]>([]);
  const [yearSummary, setYearSummary] = useState<any[]>([]);
  const [currency, setCurrency] = useState<string>('INR');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const API_URL = "http://127.0.0.1:5000/api";

  // Fetch initial data
  useEffect(() => {
    const savedUser = localStorage.getItem("expense_tracker_user");
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      setIsAuthenticated(true);
      setMonthlyBudget(user.monthly_budget || 2000);
      setCurrency(user.currency || 'INR');
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      localStorage.setItem("expense_tracker_user", JSON.stringify(currentUser));
      fetchExpenses();
      fetchWellnessScore();
      fetchBadges();
      fetchYearSummary();
    }
  }, [isAuthenticated, currentUser, selectedMonth, selectedYear]);

  const fetchBadges = async () => {
    try {
      const response = await fetch(`${API_URL}/user/badges?user_id=${currentUser?.id}`);
      if (response.ok) {
        const data = await response.json();
        setBadges(data);
      }
    } catch (error) {
      console.error("Failed to fetch badges:", error);
    }
  };

  const fetchYearSummary = async () => {
    try {
      const response = await fetch(`${API_URL}/year-summary?user_id=${currentUser?.id}&year=${selectedYear}`);
      if (response.ok) {
        const data = await response.json();
        setYearSummary(data);
      }
    } catch (error) {
      console.error("Failed to fetch year summary:", error);
    }
  };

  const fetchExpenses = async () => {
    try {
      const response = await fetch(`${API_URL}/expenses?user_id=${currentUser?.id}&month=${selectedMonth}&year=${selectedYear}`);
      const data = await response.json();
      if (response.ok) setExpenses(data);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
    }
  };

  const fetchWellnessScore = async () => {
    try {
      const response = await fetch(`${API_URL}/wellness-score?user_id=${currentUser?.id}&month=${selectedMonth}&year=${selectedYear}`);
      const data = await response.json();
      if (response.ok) setWellnessScore(data.score);
    } catch (error) {
      console.error("Failed to fetch wellness score:", error);
    }
  };

  const handleSignUp = async (email: string, password: string, name: string) => {
    console.log("Attempting Signup for:", email);
    try {
      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await response.json();
      console.log("Signup response:", data);
      if (response.ok) {
        console.log("Signup success, setting user:", data.user);
        setCurrentUser(data.user);
        setIsAuthenticated(true);
      } else {
        console.warn("Signup failed with status:", response.status, data.error);
        alert(data.error || 'Signup failed');
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert('Error connecting to backend server at ' + API_URL + '. Check if your Flask server is running.');
    }
  };

  const handleLogin = async (email: string, password: string) => {
    console.log("Attempting Login for:", email);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json();
      console.log("Login response:", data);
      if (response.ok) {
        setCurrentUser(data.user);
        setMonthlyBudget(data.user.monthly_budget);
        setCurrency(data.user.currency || 'INR');
        setIsAuthenticated(true);
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      console.error("Login error:", error);
      alert('Error connecting to backend server at ' + API_URL + '. Check if your Flask server is running.');
    }
  };

  const handleUpdateSettings = async (updates: { monthly_budget?: number, currency?: string }) => {
    try {
      const response = await fetch(`${API_URL}/user/settings?user_id=${currentUser?.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        if (updates.monthly_budget !== undefined) setMonthlyBudget(updates.monthly_budget);
        if (updates.currency !== undefined) setCurrency(updates.currency);
        setIsEditingBudget(false);
        fetchWellnessScore();
        fetchYearSummary();
      }
    } catch (error) {
      console.error("Failed to update settings:", error);
    }
  };

  const handleUpdateBudget = async (newBudget: number) => {
    await handleUpdateSettings({ monthly_budget: newBudget });
  };

  const handleLogout = () => {
    localStorage.removeItem("expense_tracker_user");
    setCurrentUser(null);
    setIsAuthenticated(false);
    setAuthView('login');
  };

  const handleAddExpense = async (expense: Omit<Expense, 'id'>) => {
    try {
      const response = await fetch(`${API_URL}/expenses?user_id=${currentUser?.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(expense)
      });
      if (response.ok) {
        fetchExpenses();
        fetchWellnessScore();
        fetchBadges(); // Refresh badges after adding expense
        fetchYearSummary(); // Refresh year summary
      }
    } catch (error) {
      console.error("Add expense error:", error);
    }
  };

  const handleDownloadReport = () => {
    const link = document.createElement('a');
    link.href = `${API_URL}/export/pdf?user_id=${currentUser?.id}&month=${selectedMonth}&year=${selectedYear}`;
    link.setAttribute('download', `Expenses_Report_${selectedMonth}_${selectedYear}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;

    try {
      const response = await fetch(`${API_URL}/expenses/${expenseId}?user_id=${currentUser?.id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        fetchExpenses();
        fetchWellnessScore();
      }
    } catch (error) {
      console.error("Delete expense error:", error);
    }
  };

  const currencySymbols: Record<string, string> = {
    'INR': '₹',
    'USD': '$',
    'EUR': '€'
  };
  const sym = currencySymbols[currency] || '₹';

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const budgetRemaining = monthlyBudget - totalExpenses;

  // Show authentication views if not authenticated
  if (!isAuthenticated) {
    if (authView === 'signup') {
      return (
        <SignUp
          onSignUp={handleSignUp}
          onSwitchToLogin={() => setAuthView('login')}
        />
      );
    } else if (authView === 'forgot-password') {
      return (
        <ForgotPassword
          onBackToLogin={() => setAuthView('login')}
        />
      );
    } else {
      return (
        <Login
          onLogin={handleLogin}
          onSwitchToSignUp={() => setAuthView('signup')}
          onForgotPassword={() => setAuthView('forgot-password')}
        />
      );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl">
                <Wallet className="size-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  AI Expense Tracker
                </h1>
                <p className="text-sm text-gray-500 mt-0.5">Welcome back, {currentUser?.name}!</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={currency}
                onChange={(e) => handleUpdateSettings({ currency: e.target.value })}
                className="bg-transparent border border-gray-200 rounded-lg px-2 py-1 text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <UserIcon className="size-4 text-gray-600" />
                <span className="text-sm text-gray-700">{currentUser?.email}</span>
              </div>
              <Button onClick={handleDownloadReport} variant="outline" className="gap-2">
                <FileDown className="size-4" />
                Download Report (PDF)
              </Button>
              <Button
                onClick={() => setIsFormOpen(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <Plus className="size-4 mr-2" />
                Add Expense
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="border-gray-300"
              >
                <LogOut className="size-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Month Selector */}
        <div className="flex items-center gap-4 mb-8 p-4 bg-white rounded-xl shadow-sm border border-gray-100">
          <div className="flex-1">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Viewing Records For:</h2>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500"
            >
              {[
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"
              ].map((month, idx) => (
                <option key={month} value={idx + 1}>{month}</option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-purple-500"
            >
              {[2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
        {/* Smart Alert */}
        {budgetRemaining < monthlyBudget * 0.2 && budgetRemaining > 0 && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-xl flex items-center gap-3 text-orange-800 animate-pulse">
            <Bell className="size-5" />
            <p className="font-medium text-sm">
              Smart Alert: You've used {((totalExpenses / monthlyBudget) * 100).toFixed(0)}% of your budget! You have only {sym}{budgetRemaining.toFixed(2)} left.
            </p>
          </div>
        )}
        {budgetRemaining <= 0 && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3 text-red-800">
            <AlertCircle className="size-5" />
            <p className="font-medium text-sm">
              Budget Violated: You have exceeded your monthly budget by {sym}{Math.abs(budgetRemaining).toFixed(2)}!
            </p>
          </div>
        )}

        {/* Badges Section */}
        <BadgeGallery badges={badges} />

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title="Monthly Spending"
            value={`${sym}${totalExpenses.toFixed(2)}`}
            icon={TrendingUp}
            trend={{ value: "12% from last month", isPositive: false }}
            iconColor="bg-gradient-to-br from-blue-600 to-indigo-600"
          />
          <StatCard
            title="Monthly Budget"
            value={isEditingBudget ? (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  className="w-24 bg-transparent border-b border-blue-400 outline-none text-2xl font-bold"
                  defaultValue={monthlyBudget}
                  onBlur={(e) => handleUpdateSettings({ monthly_budget: Number(e.target.value) })}
                  autoFocus
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingBudget(true)}>
                <span>{sym}{monthlyBudget.toFixed(2)}</span>
                <Plus className="size-4 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            )}
            icon={Target}
            iconColor="bg-gradient-to-br from-blue-500 to-cyan-500"
          />
          <StatCard
            title="Budget Remaining"
            value={`${sym}${budgetRemaining.toFixed(2)}`}
            icon={Wallet}
            trend={{ value: `${((budgetRemaining / monthlyBudget) * 100).toFixed(0)}% left`, isPositive: budgetRemaining > monthlyBudget * 0.3 }}
            iconColor="bg-gradient-to-br from-emerald-500 to-teal-500"
          />
          <StatCard
            title="Potential Savings"
            value={`${sym}285.00`}
            icon={PiggyBank}
            trend={{ value: `Wellness Score: ${wellnessScore}`, isPositive: wellnessScore > 70 }}
            iconColor="bg-gradient-to-br from-purple-500 to-violet-500"
          />
        </div>

        {/* Spending Charts */}
        <SpendingCharts expenses={expenses} currencySymbol={sym} />

        {/* AI Savings Recommendations */}
        <AISavingsRecommendations expenses={expenses} monthlyBudget={monthlyBudget} currencySymbol={sym} />

        {/* Expense List */}
        <ExpenseList expenses={expenses} onDeleteExpense={handleDeleteExpense} currencySymbol={sym} />

        {/* Yearly Summary Section */}
        <YearlySummary records={yearSummary} currencySymbol={sym} />
      </div>

      {/* Expense Form Dialog */}
      <ExpenseForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onAddExpense={handleAddExpense}
        currencySymbol={sym}
      />
    </div>
  );
}