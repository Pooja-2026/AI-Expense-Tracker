import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Calendar } from "lucide-react";

interface MonthlyRecord {
    id: number;
    month: string;
    total: number;
    budget: number;
    status: string;
}

interface YearlySummaryProps {
    records: MonthlyRecord[];
    currencySymbol?: string;
}

export function YearlySummary({ records, currencySymbol = '₹' }: YearlySummaryProps) {
    return (
        <Card className="p-8 mb-12 border-none shadow-2xl bg-white/50 backdrop-blur-md overflow-hidden relative group">
            {/* Decorative background element */}
            <div className="absolute -top-24 -right-24 size-64 bg-purple-100 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity" />
            <div className="absolute -bottom-24 -left-24 size-64 bg-blue-100 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition-opacity" />

            <div className="relative">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-lg shadow-indigo-200">
                        <Calendar className="size-6 text-white" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 bg-gradient-to-r from-indigo-900 to-purple-900 bg-clip-text text-transparent">
                            Yearly Financial Performance
                        </h2>
                        <p className="text-sm text-gray-500 font-medium">Monthly breakdown of your spending habits and budget adherence</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {records.map((record) => {
                        const utilization = (record.total / record.budget) * 100;
                        const isOverBudget = record.total > record.budget;
                        const isWarning = record.total > record.budget * 0.8 && !isOverBudget;

                        return (
                            <div
                                key={record.id}
                                className="relative p-5 rounded-2xl border border-gray-100 bg-white hover:border-indigo-200 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group/item"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <span className="text-xs font-bold text-indigo-500 uppercase tracking-widest">{record.month} 2026</span>
                                        <h3 className="text-xl font-bold text-gray-900 mt-1">{currencySymbol}{record.total.toLocaleString()}</h3>
                                    </div>
                                    <div className={`p-2 rounded-xl ${isOverBudget ? "bg-red-50 text-red-600" :
                                        isWarning ? "bg-amber-50 text-amber-600" :
                                            "bg-emerald-50 text-emerald-600"
                                        }`}>
                                        {isOverBudget ? <TrendingUp className="size-5" /> :
                                            isWarning ? <AlertCircle className="size-5" /> :
                                                <TrendingDown className="size-5" />}
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-xs font-semibold">
                                        <span className="text-gray-500">Utilization</span>
                                        <span className={isOverBudget ? "text-red-600" : isWarning ? "text-amber-600" : "text-emerald-600"}>
                                            {utilization.toFixed(0)}%
                                        </span>
                                    </div>

                                    {/* Progress Bar Container */}
                                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-1000 ${isOverBudget ? "bg-gradient-to-r from-red-500 to-rose-600" :
                                                isWarning ? "bg-gradient-to-r from-amber-400 to-orange-500" :
                                                    "bg-gradient-to-r from-emerald-400 to-teal-500"
                                                }`}
                                            style={{ width: `${Math.min(utilization, 100)}%` }}
                                        />
                                    </div>

                                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                                        <span className="text-[10px] text-gray-400 font-bold uppercase">Budget: {currencySymbol}{record.budget}</span>
                                        <div className="flex items-center gap-1">
                                            {isOverBudget ? (
                                                <AlertCircle className="size-3 text-red-500" />
                                            ) : (
                                                <CheckCircle2 className="size-3 text-emerald-500" />
                                            )}
                                            <span className={`text-[10px] font-bold ${isOverBudget ? "text-red-500" : "text-emerald-500"}`}>
                                                {isOverBudget ? "LIMIT EXCEEDED" : "ON TRACK"}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </Card>
    );
}
