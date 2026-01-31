// Invoice utility functions and helpers

import { Invoice, InvoiceStatus } from "@/types/invoice";

/**
 * Calculate automatic invoice status based on payment information
 */
export function calculateInvoiceStatus(
  totalAmount: number,
  paidAmount: number,
  dueDate: string
): InvoiceStatus {
  if (paidAmount >= totalAmount && paidAmount > 0) {
    return "Paid";
  } else if (paidAmount > 0 && paidAmount < totalAmount) {
    return "Partially Paid";
  } else if (new Date(dueDate) < new Date() && totalAmount > paidAmount) {
    return "Overdue";
  }
  return "Draft";
}

/**
 * Calculate tax amount based on subtotal and tax rate
 */
export function calculateTaxAmount(subtotal: number, taxRate: number): number {
  return parseFloat(((subtotal * taxRate) / 100).toFixed(2));
}

/**
 * Calculate total amount (subtotal + tax)
 */
export function calculateTotalAmount(subtotal: number, taxAmount: number): number {
  return parseFloat((subtotal + taxAmount).toFixed(2));
}

/**
 * Calculate remaining amount
 */
export function calculateRemainingAmount(totalAmount: number, paidAmount: number): number {
  return parseFloat((totalAmount - paidAmount).toFixed(2));
}

/**
 * Format currency in DT (Tunisian Dinar)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency: "TND",
    minimumFractionDigits: 2,
  })
    .format(amount)
    .replace("TND", "DT");
}

/**
 * Format date to French locale
 */
export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("fr-FR");
}

/**
 * Format datetime to French locale
 */
export function formatDateTime(dateString: string): string {
  return new Date(dateString).toLocaleString("fr-FR");
}

/**
 * Validate invoice data before submission
 */
export interface ValidationErrors {
  [key: string]: string;
}

export function validateInvoiceData(data: {
  parent: string;
  child: string;
  issue_date: string;
  due_date: string;
  payment_date?: string;
  subtotal: number;
  tax_rate: number;
  paid_amount: number;
  total_amount: number;
  status: InvoiceStatus;
}): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!data.parent) {
    errors.parent = "Le parent est obligatoire";
  }

  if (!data.child) {
    errors.child = "L'enfant est obligatoire";
  }

  if (!data.issue_date) {
    errors.issue_date = "La date d'émission est obligatoire";
  }

  if (!data.due_date) {
    errors.due_date = "La date d'échéance est obligatoire";
  }

  if (data.due_date && data.issue_date && data.due_date < data.issue_date) {
    errors.due_date = "La date d'échéance doit être >= à la date d'émission";
  }

  if (data.subtotal <= 0) {
    errors.subtotal = "Le sous-total doit être supérieur à 0";
  }

  if (data.tax_rate < 0 || data.tax_rate > 100) {
    errors.tax_rate = "Le taux de TVA doit être entre 0 et 100";
  }

  if (data.paid_amount < 0) {
    errors.paid_amount = "Le montant payé ne peut pas être négatif";
  }

  if (data.paid_amount > data.total_amount) {
    errors.paid_amount = "Le montant payé ne peut pas dépasser le montant total";
  }

  // Payment date validation
  if ((data.status === "Paid" || data.status === "Partially Paid") && !data.payment_date) {
    errors.payment_date = "La date de paiement est requise pour les factures payées";
  }

  return errors;
}

/**
 * Generate invoice number (can be customized to match backend logic)
 */
export function generateInvoiceNumber(prefix: string = "FAC"): string {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000);
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Get status color class for UI
 */
export function getStatusColorClass(status: InvoiceStatus): string {
  switch (status) {
    case "Paid":
      return "bg-green-100 text-green-700 border border-green-300";
    case "Partially Paid":
      return "bg-blue-100 text-blue-700 border border-blue-300";
    case "Overdue":
      return "bg-red-100 text-red-700 border border-red-300";
    case "Draft":
    default:
      return "bg-slate-100 text-slate-700 border border-slate-300";
  }
}

/**
 * Get status label in French
 */
export function getStatusLabel(status: InvoiceStatus): string {
  switch (status) {
    case "Paid":
      return "Payée";
    case "Partially Paid":
      return "Partiellement Payée";
    case "Overdue":
      return "En Retard";
    case "Draft":
    default:
      return "Brouillon";
  }
}

/**
 * Filter invoices by various criteria
 */
export function filterInvoices(
  invoices: Invoice[],
  filters: {
    searchTerm?: string;
    status?: InvoiceStatus;
    parentId?: string;
    childId?: string;
    startDate?: string;
    endDate?: string;
  }
): Invoice[] {
  let filtered = [...invoices];

  if (filters.searchTerm) {
    const search = filters.searchTerm.toLowerCase();
    filtered = filtered.filter(
      (inv) =>
        inv.invoice_number.toLowerCase().includes(search) ||
        inv.description?.toLowerCase().includes(search)
    );
  }

  if (filters.status) {
    filtered = filtered.filter((inv) => inv.status === filters.status);
  }

  if (filters.parentId) {
    filtered = filtered.filter((inv) => inv.parent === filters.parentId);
  }

  if (filters.childId) {
    filtered = filtered.filter((inv) => inv.child === filters.childId);
  }

  if (filters.startDate) {
    filtered = filtered.filter((inv) => inv.issue_date >= filters.startDate!);
  }

  if (filters.endDate) {
    filtered = filtered.filter((inv) => inv.issue_date <= filters.endDate!);
  }

  return filtered;
}

/**
 * Sort invoices by various criteria
 */
export function sortInvoices(
  invoices: Invoice[],
  sortBy: "date" | "number" | "amount" | "status",
  order: "asc" | "desc" = "desc"
): Invoice[] {
  const sorted = [...invoices];

  sorted.sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case "date":
        comparison = new Date(a.issue_date).getTime() - new Date(b.issue_date).getTime();
        break;
      case "number":
        comparison = a.invoice_number.localeCompare(b.invoice_number);
        break;
      case "amount":
        comparison = a.total_amount - b.total_amount;
        break;
      case "status":
        comparison = a.status.localeCompare(b.status);
        break;
    }

    return order === "asc" ? comparison : -comparison;
  });

  return sorted;
}

/**
 * Calculate invoice statistics
 */
export interface InvoiceStats {
  total: number;
  paid: number;
  remaining: number;
  countPaid: number;
  countPartiallyPaid: number;
  countOverdue: number;
  countDraft: number;
  totalInvoices: number;
}

export function calculateInvoiceStats(invoices: Invoice[]): InvoiceStats {
  return {
    total: invoices.reduce((sum, inv) => sum + inv.total_amount, 0),
    paid: invoices.reduce((sum, inv) => sum + inv.paid_amount, 0),
    remaining: invoices.reduce((sum, inv) => sum + inv.remaining_amount, 0),
    countPaid: invoices.filter((inv) => inv.status === "Paid").length,
    countPartiallyPaid: invoices.filter((inv) => inv.status === "Partially Paid").length,
    countOverdue: invoices.filter((inv) => inv.status === "Overdue").length,
    countDraft: invoices.filter((inv) => inv.status === "Draft").length,
    totalInvoices: invoices.length,
  };
}
