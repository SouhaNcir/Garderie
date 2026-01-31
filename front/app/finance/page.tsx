"use client";

import { useState, useEffect } from "react";
import MainLayout from "@/components/ui/MainLayout";
import { Expense, Income, FinancialSummary, MonthlyFinancials } from "@/types/finance";
import { financialApi } from "@/utils/api";
import { TrendingUp, TrendingDown, DollarSign, Plus, Calendar, Filter } from "lucide-react";
import Link from "next/link";

export default function FinancePage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [summary, setSummary] = useState<FinancialSummary>({
    totalIncome: 0,
    totalExpenses: 0,
    profit: 0,
    profitPercentage: 0,
  });
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"All" | "Income" | "Expense">("All");
  const [selectedMonth, setSelectedMonth] = useState<string>(new Date().toISOString().slice(0, 7));

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    try {
      const [expensesData, incomeData] = await Promise.all([
        financialApi.getAllExpenses(),
        financialApi.getAllIncome(),
      ]);
      
      console.log("Raw Expenses Response:", expensesData);
      console.log("Raw Income Response:", incomeData);
      
      // Handle both array and paginated response formats
      const expensesArray = Array.isArray(expensesData) 
        ? expensesData 
        : (Array.isArray((expensesData as any)?.results) ? (expensesData as any).results : []);
      
      const incomeArray = Array.isArray(incomeData) 
        ? incomeData 
        : (Array.isArray((incomeData as any)?.results) ? (incomeData as any).results : []);
      
      console.log("Processed Expenses:", expensesArray);
      console.log("Processed Income:", incomeArray);
      
      setExpenses(expensesArray);
      setIncome(incomeArray);
      calculateSummary(expensesArray, incomeArray);
    } catch (error) {
      console.error("Error loading financial data:", error);
      setExpenses([]);
      setIncome([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = (expensesData: Expense[], incomeData: Income[]) => {
    const totalIncome = incomeData.reduce((sum, i) => sum + Number(i.amount), 0);
    const totalExpenses = expensesData.reduce((sum, e) => sum + Number(e.amount), 0);
    const profit = totalIncome - totalExpenses;
    const profitPercentage = totalIncome > 0 ? (profit / totalIncome) * 100 : 0;

    setSummary({
      totalIncome,
      totalExpenses,
      profit,
      profitPercentage,
    });
  };

  // Combiner les dépenses et revenus pour affichage
  const getCombinedTransactions = () => {
    const expenseTransactions = expenses.map(e => ({
      id: `expense-${e.id}`,
      type: 'Expense' as const,
      amount: Number(e.amount),
      description: e.name,
      category: e.category_display,
      date: e.date,
      created_at: e.created_at,
    }));

    const incomeTransactions = income.map(i => ({
      id: `income-${i.id}`,
      type: 'Income' as const,
      amount: Number(i.amount),
      description: i.source,
      category: i.category_display,
      date: i.date,
      created_at: i.created_at,
    }));

    let combined = [...expenseTransactions, ...incomeTransactions];

    if (filterType !== "All") {
      combined = combined.filter((t) => t.type === filterType);
    }

    if (selectedMonth) {
      combined = combined.filter((t) => t.date.startsWith(selectedMonth));
    }

    return combined.sort((a, b) => b.date.localeCompare(a.date));
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 2,
    })
      .format(amount)
      .replace("TND", "DT");

  const filteredTransactions = getCombinedTransactions();
  
  console.log("Filtered Transactions:", filteredTransactions);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 text-center">
          <p className="text-slate-600">Chargement...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">💰 Finance</h1>
            <p className="text-slate-600 mt-1">
              Gestion des revenus, dépenses et profits
            </p>
          </div>

          <div className="flex gap-3">
            <Link
              href="/finance/revenu/nouveau"
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition shadow-md flex items-center gap-2"
            >
              <Plus size={20} />
              Nouveau Revenu
            </Link>
            <Link
              href="/finance/depense/nouveau"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition shadow-md flex items-center gap-2"
            >
              <Plus size={20} />
              Nouvelle Dépense
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {/* Total Income */}
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingUp size={32} className="opacity-80" />
              <div className="text-sm opacity-90">Revenus</div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {formatCurrency(summary.totalIncome)}
            </div>
            <div className="text-sm opacity-80">Total des revenus</div>
          </div>

          {/* Total Expenses */}
          <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <TrendingDown size={32} className="opacity-80" />
              <div className="text-sm opacity-90">Dépenses</div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {formatCurrency(summary.totalExpenses)}
            </div>
            <div className="text-sm opacity-80">Total des dépenses</div>
          </div>

          {/* Profit */}
          <div className={`bg-gradient-to-br ${
            summary.profit >= 0 
              ? "from-blue-500 to-blue-600" 
              : "from-orange-500 to-orange-600"
          } rounded-xl shadow-lg p-6 text-white`}>
            <div className="flex items-center justify-between mb-2">
              <DollarSign size={32} className="opacity-80" />
              <div className="text-sm opacity-90">Profit</div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {formatCurrency(summary.profit)}
            </div>
            <div className="text-sm opacity-80">
              {summary.profit >= 0 ? "Bénéfice" : "Perte"}
            </div>
          </div>

          {/* Profit Percentage */}
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
            <div className="flex items-center justify-between mb-2">
              <Calendar size={32} className="opacity-80" />
              <div className="text-sm opacity-90">Marge</div>
            </div>
            <div className="text-3xl font-bold mb-1">
              {summary.profitPercentage.toFixed(1)}%
            </div>
            <div className="text-sm opacity-80">Taux de profit</div>
          </div>
        </div>

        {/* Monthly Overview - Temporarily hidden while using API */}
        {/* TODO: Implement monthly summary API endpoint */}

        {/* Filters and Transactions */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              📝 Transactions
            </h2>

            <div className="flex gap-3">
              {/* Month Filter */}
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-slate-600" />
                <input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white"
                />
              </div>

              {/* Type Filter */}
              <div className="flex items-center gap-2">
                <Filter size={18} className="text-slate-600" />
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as any)}
                  className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white"
                >
                  <option value="All">Tout</option>
                  <option value="Income">Revenus</option>
                  <option value="Expense">Dépenses</option>
                </select>
              </div>
            </div>
          </div>

          {/* Transactions List */}
          {filteredTransactions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-500 text-lg">Aucune transaction trouvée</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                    transaction.type === "Income"
                      ? "bg-green-50 border-green-200"
                      : "bg-red-50 border-red-200"
                  }`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        transaction.type === "Income"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {transaction.type === "Income" ? "Revenu" : "Dépense"}
                      </span>
                      <h3 className="font-semibold text-slate-900">
                        {transaction.category}
                      </h3>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      {transaction.description}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {new Date(transaction.date).toLocaleDateString("fr-FR")}
                    </p>
                  </div>

                  <div className={`text-2xl font-bold ${
                    transaction.type === "Income" ? "text-green-600" : "text-red-600"
                  }`}>
                    {transaction.type === "Income" ? "+" : "-"}
                    {formatCurrency(transaction.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
