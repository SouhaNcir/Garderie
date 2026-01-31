// Types pour le module Finance

export type TransactionType = "Income" | "Expense";
export type ExpenseCategory = 
  | "supplies"
  | "salaries" 
  | "food"
  | "maintenance"
  | "utilities"
  | "rent"
  | "insurance"
  | "transportation"
  | "equipment"
  | "training"
  | "other";

export type IncomeCategory = 
  | "tuition"
  | "grants"
  | "donations"
  | "subsidies"
  | "other";

export interface Expense {
  id: number;
  name: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  category_display: string;
  other_category?: string;
  invoice?: string;
  invoice_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
}

export interface Income {
  id: number;
  source: string;
  amount: number;
  date: string;
  category: IncomeCategory;
  category_display: string;
  other_category?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  created_by_name?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: ExpenseCategory | IncomeCategory;
  description: string;
  date: string; // ISO date
  reference?: string;
  paymentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  profit: number;
  profitPercentage: number;
}

export interface MonthlyFinancials {
  month: string; // Format: "2026-01"
  income: number;
  expenses: number;
  profit: number;
}

export interface ExpenseFormData {
  name: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  other_category?: string;
  invoice?: File;
  notes?: string;
}

export interface IncomeFormData {
  source: string;
  amount: number;
  date: string;
  category: IncomeCategory;
  other_category?: string;
  notes?: string;
}
