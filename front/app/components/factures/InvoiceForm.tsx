"use client";

import { useState, useMemo } from "react";
import { Invoice, InvoiceFormData, InvoiceStatus, InvoiceLineItem, PaymentMethod, calculateLineItemTotal } from "@/types/invoice";
import { X, AlertCircle, Plus, Trash2 } from "lucide-react";

interface InvoiceFormProps {
  invoice?: Invoice | null;
  onSave: (invoice: Invoice) => void;
  onCancel: () => void;
}

export default function InvoiceForm({ invoice, onSave, onCancel }: InvoiceFormProps) {
  const isEditing = !!invoice;
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Form state
  const [formData, setFormData] = useState<InvoiceFormData>({
    client_name: invoice?.client_name || "",
    client_email: invoice?.client_email || "",
    client_phone: invoice?.client_phone || "",
    client_address: invoice?.client_address || "",
    invoice_date: invoice?.invoice_date || new Date().toISOString().split("T")[0],
    payment_terms: invoice?.payment_terms || "",
    object: invoice?.object || "",
    payment_method: invoice?.payment_method,
    line_items: invoice?.line_items || [],
    global_discount: invoice?.global_discount || 0,
    paid_amount: invoice?.paid_amount || 0,
    notes: invoice?.notes || "",
  });

  // Add new line item
  const handleAddLine = () => {
    const newLine: InvoiceLineItem = {
      id: `line-${Date.now()}`,
      reference: "",
      designation: "",
      quantity: 1,
      unit_price: 0,
      discount: 0,
      tax_rate: 20,
      total: 0,
    };
    setFormData({
      ...formData,
      line_items: [...formData.line_items, newLine],
    });
  };

  // Remove line item
  const handleRemoveLine = (id: string) => {
    setFormData({
      ...formData,
      line_items: formData.line_items.filter(line => line.id !== id),
    });
  };

  // Update line item
  const handleLineChange = (id: string, field: keyof InvoiceLineItem, value: any) => {
    setFormData({
      ...formData,
      line_items: formData.line_items.map(line => {
        if (line.id === id) {
          const updated = { ...line, [field]: value };
          // Recalculate total for this line
          updated.total = calculateLineItemTotal(
            updated.quantity,
            updated.unit_price,
            updated.discount,
            updated.tax_rate
          );
          return updated;
        }
        return line;
      }),
    });
  };

  // Auto-calculations
  const calculations = useMemo(() => {
    // Calculate subtotals
    let subtotal_ht = 0;
    let total_tax = 0;
    let total_discount = 0;

    formData.line_items.forEach(line => {
      const lineTotal = line.quantity * line.unit_price;
      const lineDiscount = (lineTotal * line.discount) / 100;
      const lineSubtotal = lineTotal - lineDiscount;
      const lineTax = (lineSubtotal * line.tax_rate) / 100;
      
      subtotal_ht += lineSubtotal;
      total_tax += lineTax;
      total_discount += lineDiscount;
    });

    // Apply global discount
    const globalDiscountAmount = (subtotal_ht * formData.global_discount) / 100;
    subtotal_ht -= globalDiscountAmount;
    total_discount += globalDiscountAmount;

    const total_amount = subtotal_ht + total_tax;
    const remaining_amount = total_amount - formData.paid_amount;
    
    // Auto-determine status
    let status: InvoiceStatus = "Draft";
    if (formData.paid_amount >= total_amount && formData.paid_amount > 0) {
      status = "Paid";
    } else if (formData.paid_amount > 0 && formData.paid_amount < total_amount) {
      status = "Partially Paid";
    }
    
    return {
      subtotal_ht: parseFloat(subtotal_ht.toFixed(2)),
      total_tax: parseFloat(total_tax.toFixed(2)),
      total_discount: parseFloat(total_discount.toFixed(2)),
      total_amount: parseFloat(total_amount.toFixed(2)),
      remaining_amount: parseFloat(remaining_amount.toFixed(2)),
      status,
    };
  }, [formData.line_items, formData.global_discount, formData.paid_amount]);

  // Validation
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.client_name.trim()) {
      newErrors.client_name = "Le nom du client est obligatoire";
    }
    
    if (!formData.invoice_date) {
      newErrors.invoice_date = "La date de facture est obligatoire";
    }
    
    if (formData.line_items.length === 0) {
      newErrors.line_items = "Ajoutez au moins une ligne de facturation";
    }
    
    formData.line_items.forEach((line, index) => {
      if (!line.designation.trim()) {
        newErrors[`line_${index}_designation`] = "La désignation est obligatoire";
      }
    });
    
    if (formData.paid_amount < 0) {
      newErrors.paid_amount = "Le montant payé ne peut pas être négatif";
    }
    
    if (formData.paid_amount > calculations.total_amount) {
      newErrors.paid_amount = "Le montant payé ne peut pas dépasser le montant total";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    const invoiceData: Invoice = {
      id: invoice?.id || `INV-${Date.now()}`,
      invoice_number: invoice?.invoice_number || `FAC-${Date.now()}`,
      status: calculations.status,
      client_name: formData.client_name,
      client_email: formData.client_email,
      client_phone: formData.client_phone,
      client_address: formData.client_address,
      invoice_date: formData.invoice_date,
      issue_date: formData.invoice_date,
      payment_terms: formData.payment_terms,
      object: formData.object,
      payment_method: formData.payment_method,
      line_items: formData.line_items,
      subtotal_ht: calculations.subtotal_ht,
      total_tax: calculations.total_tax,
      total_discount: calculations.total_discount,
      global_discount: formData.global_discount,
      total_amount: calculations.total_amount,
      paid_amount: formData.paid_amount,
      remaining_amount: calculations.remaining_amount,
      notes: formData.notes,
      created_at: invoice?.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    
    onSave(invoiceData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header Section */}
      <div className="bg-slate-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">📄 Informations de la Facture</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Invoice Number (Read-only) */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Numéro de Facture
            </label>
            <input
              type="text"
              value={invoice?.invoice_number || "Numérotation automatique"}
              disabled
              className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-100 text-slate-600 cursor-not-allowed"
            />
          </div>
          
          {/* Invoice Date */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Date facture *
            </label>
            <input
              type="date"
              value={formData.invoice_date}
              onChange={(e) => {
                setFormData({ ...formData, invoice_date: e.target.value });
                setErrors({ ...errors, invoice_date: "" });
              }}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                errors.invoice_date ? "border-red-500" : "border-slate-300"
              }`}
              required
            />
            {errors.invoice_date && (
              <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.invoice_date}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Client Information Section */}
      <div className="bg-blue-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">👤 Client</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Nom du service/agence/client *
            </label>
            <input
              type="text"
              value={formData.client_name}
              onChange={(e) => {
                setFormData({ ...formData, client_name: e.target.value });
                setErrors({ ...errors, client_name: "" });
              }}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                errors.client_name ? "border-red-500" : "border-slate-300"
              }`}
              placeholder="Ex: Agence de Communication XYZ"
              required
            />
            {errors.client_name && (
              <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                <AlertCircle size={14} /> {errors.client_name}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.client_email}
                onChange={(e) => setFormData({ ...formData, client_email: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="client@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.client_phone}
                onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="0XXX XX XX XX"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Adresse
              </label>
              <input
                type="text"
                value={formData.client_address}
                onChange={(e) => setFormData({ ...formData, client_address: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Adresse complète"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-green-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">📋 Détails</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Conditions de règlement
            </label>
            <input
              type="text"
              value={formData.payment_terms}
              onChange={(e) => setFormData({ ...formData, payment_terms: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
              placeholder="Ex: Paiement à 30 jours"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Objet
            </label>
            <input
              type="text"
              value={formData.object}
              onChange={(e) => setFormData({ ...formData, object: e.target.value })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
              placeholder="Objet de la facture"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Mode de paiement
            </label>
            <select
              value={formData.payment_method || ""}
              onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as PaymentMethod })}
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
            >
              <option value="">Sélectionner</option>
              <option value="Espèces">Espèces</option>
              <option value="Chèque">Chèque</option>
              <option value="Virement">Virement</option>
              <option value="Carte bancaire">Carte bancaire</option>
              <option value="Autre">Autre</option>
            </select>
          </div>
        </div>
      </div>

      {/* Line Items Section */}
      <div className="bg-amber-50 p-6 rounded-lg">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-slate-900">📦 Lignes de facturation</h3>
          <button
            type="button"
            onClick={handleAddLine}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            <Plus size={18} />
            Ajouter une ligne
          </button>
        </div>

        {errors.line_items && (
          <p className="text-red-600 text-sm mb-4 flex items-center gap-1">
            <AlertCircle size={14} /> {errors.line_items}
          </p>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b-2 border-amber-300">
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">Réf.</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">Désignation *</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">Qté</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">PU TTC</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">Remise %</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">% TVA</th>
                <th className="px-2 py-2 text-left text-sm font-semibold text-slate-900">Total TTC</th>
                <th className="px-2 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {formData.line_items.map((line, index) => (
                <tr key={line.id} className="border-b border-amber-200">
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={line.reference}
                      onChange={(e) => handleLineChange(line.id, 'reference', e.target.value)}
                      className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-slate-900 bg-white"
                      placeholder="REF"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      value={line.designation}
                      onChange={(e) => handleLineChange(line.id, 'designation', e.target.value)}
                      className={`w-full px-2 py-1 border rounded text-sm text-slate-900 bg-white ${
                        errors[`line_${index}_designation`] ? "border-red-500" : "border-slate-300"
                      }`}
                      placeholder="Description du service/produit"
                      required
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={line.quantity}
                      onChange={(e) => handleLineChange(line.id, 'quantity', parseFloat(e.target.value) || 0)}
                      className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-slate-900 bg-white"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={line.unit_price}
                      onChange={(e) => handleLineChange(line.id, 'unit_price', parseFloat(e.target.value) || 0)}
                      className="w-24 px-2 py-1 border border-slate-300 rounded text-sm text-slate-900 bg-white"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={line.discount}
                      onChange={(e) => handleLineChange(line.id, 'discount', parseFloat(e.target.value) || 0)}
                      className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-slate-900 bg-white"
                      placeholder="0"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={line.tax_rate}
                      onChange={(e) => handleLineChange(line.id, 'tax_rate', parseFloat(e.target.value) || 0)}
                      className="w-20 px-2 py-1 border border-slate-300 rounded text-sm text-slate-900 bg-white"
                      placeholder="20"
                    />
                  </td>
                  <td className="px-2 py-2">
                    <span className="font-semibold text-slate-900">
                      {line.total.toFixed(2)} DA
                    </span>
                  </td>
                  <td className="px-2 py-2">
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(line.id)}
                      className="p-1 text-red-500 hover:text-red-700 transition"
                      title="Supprimer"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Totals Section */}
      <div className="bg-white border-2 border-slate-200 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">💰 Totaux</h3>
        
        <div className="space-y-3 max-w-md ml-auto">
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-700">Sous-total HT:</span>
            <span className="font-semibold text-slate-900">
              {calculations.subtotal_ht.toFixed(2)} DA
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-700">Total TVA:</span>
            <span className="font-semibold text-slate-900">
              {calculations.total_tax.toFixed(2)} DA
            </span>
          </div>

          <div className="flex justify-between items-center py-2">
            <span className="text-slate-700">Remise globale (%):</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={formData.global_discount}
              onChange={(e) => setFormData({ ...formData, global_discount: parseFloat(e.target.value) || 0 })}
              className="w-24 px-2 py-1 border border-slate-300 rounded text-right text-slate-900 bg-white"
              placeholder="0"
            />
          </div>
          
          <div className="flex justify-between items-center py-3 border-t-2 border-slate-300">
            <span className="text-lg font-bold text-slate-900">Total TTC:</span>
            <span className="text-2xl font-bold text-emerald-700">
              {calculations.total_amount.toFixed(2)} DA
            </span>
          </div>
          
          <div className="flex justify-between items-center py-2 bg-green-100 px-4 rounded">
            <span className="text-green-800 font-medium">Montant payé:</span>
            <input
              type="number"
              step="0.01"
              min="0"
              max={calculations.total_amount}
              value={formData.paid_amount}
              onChange={(e) => {
                setFormData({ ...formData, paid_amount: parseFloat(e.target.value) || 0 });
                setErrors({ ...errors, paid_amount: "" });
              }}
              className={`w-32 px-2 py-1 border rounded text-right text-slate-900 bg-white ${
                errors.paid_amount ? "border-red-500" : "border-slate-300"
              }`}
              placeholder="0.00"
            />
          </div>
          {errors.paid_amount && (
            <p className="text-red-600 text-sm flex items-center gap-1">
              <AlertCircle size={14} /> {errors.paid_amount}
            </p>
          )}
          
          <div className="flex justify-between items-center py-2 bg-red-100 px-4 rounded">
            <span className={`font-medium ${calculations.remaining_amount > 0 ? 'text-red-800' : 'text-green-800'}`}>
              Montant restant:
            </span>
            <span className={`font-bold text-xl ${calculations.remaining_amount > 0 ? 'text-red-800' : 'text-green-800'}`}>
              {calculations.remaining_amount.toFixed(2)} DA
            </span>
          </div>

          <div className="flex justify-between items-center py-2">
            <span className="text-slate-700">Statut:</span>
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(calculations.status)}`}>
              {calculations.status}
            </span>
          </div>
        </div>
      </div>

      {/* Notes */}
      <div className="bg-slate-50 p-6 rounded-lg">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">📝 Notes</h3>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
          placeholder="Notes internes..."
          rows={3}
        />
      </div>

      {/* Form Actions */}
      <div className="flex gap-4 pt-4 border-t border-slate-200">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition"
        >
          Annuler
        </button>
        <button
          type="submit"
          className="flex-1 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition shadow-md"
        >
          {isEditing ? "Enregistrer les modifications" : "Créer la facture"}
        </button>
      </div>
    </form>
  );
}

// Helper function for status colors
function getStatusColor(status: InvoiceStatus): string {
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
