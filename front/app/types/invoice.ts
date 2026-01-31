// Invoice types aligned with backend model

export type InvoiceStatus = "Draft" | "Paid" | "Partially Paid" | "Overdue";

export type PaymentMethod = "Espèces" | "Chèque" | "Virement" | "Carte bancaire" | "Autre";

export interface InvoiceLineItem {
  id: string;
  reference: string;
  designation: string;
  quantity: number;
  unit_price: number; // Prix unitaire TTC
  discount: number; // Remise en %
  tax_rate: number; // TVA en %
  total: number; // Total TTC calculé
}

export interface Invoice {
  issue_date: string | number | Date;
  id: string;
  invoice_number: string; // Auto-generated or from backend
  status: InvoiceStatus;
  
  // Client Information
  client_name: string; // Nom du service/agence/client
  client_email?: string;
  client_phone?: string;
  client_address?: string;
  
  // Invoice Details
  invoice_date: string; // Date de facture (ISO format)
  payment_terms?: string; // Conditions de règlement
  object?: string; // Objet de la facture
  payment_method?: PaymentMethod; // Mode de paiement
  
  // Line Items
  line_items: InvoiceLineItem[];
  
  // Amounts
  subtotal_ht: number; // Sous-total HT (auto-calculated)
  total_tax: number; // Total TVA (auto-calculated)
  total_discount: number; // Total remise (auto-calculated)
  global_discount: number; // Remise globale en %
  total_amount: number; // Montant total TTC (auto-calculated)
  paid_amount: number;
  remaining_amount: number; // Auto-calculated: total_amount - paid_amount
  
  // Additional fields
  notes?: string;
  
  // Metadata
  created_at?: string;
  updated_at?: string;
}

export interface InvoiceFormData {
  client_name: string;
  client_email?: string;
  client_phone?: string;
  client_address?: string;
  invoice_date: string;
  payment_terms?: string;
  object?: string;
  payment_method?: PaymentMethod;
  line_items: InvoiceLineItem[];
  global_discount: number;
  paid_amount: number;
  notes?: string;
}

export interface InvoiceCalculations {
  subtotal_ht: number;
  total_tax: number;
  total_discount: number;
  total_amount: number;
  remaining_amount: number;
  status: InvoiceStatus;
}

// Helper to calculate line item total
export function calculateLineItemTotal(
  quantity: number,
  unitPrice: number,
  discount: number,
  taxRate: number
): number {
  const priceBeforeDiscount = quantity * unitPrice;
  const discountAmount = (priceBeforeDiscount * discount) / 100;
  const priceAfterDiscount = priceBeforeDiscount - discountAmount;
  return parseFloat(priceAfterDiscount.toFixed(2));
}
