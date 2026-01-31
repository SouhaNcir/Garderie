"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { ExpenseCategory } from "@/types/finance";
import { ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";
import { financialApi } from "@/utils/api";

export default function NouvelleDepensePage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    name: "",
    amount: "",
    category: "other" as ExpenseCategory,
    notes: "",
    date: new Date().toISOString().split("T")[0],
    invoice: null as File | null,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const categories: { value: ExpenseCategory; label: string }[] = [
    { value: "supplies", label: "Fournitures" },
    { value: "salaries", label: "Salaires" },
    { value: "food", label: "Alimentation" },
    { value: "maintenance", label: "Maintenance" },
    { value: "utilities", label: "Utilitaires" },
    { value: "insurance", label: "Assurance" },
    { value: "rent", label: "Loyer" },
    { value: "equipment", label: "Équipement" },
    { value: "other", label: "Autre" },
  ];

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Le nom de la dépense est obligatoire";
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = "Le montant doit être supérieur à 0";
    }

    if (!formData.date) {
      newErrors.date = "La date est obligatoire";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      await financialApi.createExpense({
        name: formData.name,
        amount: parseFloat(formData.amount),
        category: formData.category,
        notes: formData.notes,
        date: formData.date,
        invoice: formData.invoice,
      });

      router.push("/finance");
    } catch (error) {
      console.error("Error creating expense:", error);
      setErrors({ submit: "Erreur lors de l'enregistrement de la dépense" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/finance"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Nouvelle Dépense
            </h1>
            <p className="text-slate-600 mt-1">
              Enregistrer une nouvelle dépense
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-2xl">
          {errors.submit && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
              <AlertCircle size={20} />
              <p>{errors.submit}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Nom de la dépense *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  setErrors({ ...errors, name: "" });
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                  errors.name ? "border-red-500" : "border-slate-300"
                }`}
                placeholder="Ex: Achat fournitures bureau"
              />
              {errors.name && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.name}
                </p>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Montant (DA) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => {
                  setFormData({ ...formData, amount: e.target.value });
                  setErrors({ ...errors, amount: "" });
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white text-lg ${
                  errors.amount ? "border-red-500" : "border-slate-300"
                }`}
                placeholder="0.00"
              />
              {errors.amount && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.amount}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Catégorie *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value as ExpenseCategory })
                }
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Notes
              </label>
              <textarea
                value={formData.notes}
                onChange={(e) => {
                  setFormData({ ...formData, notes: e.target.value });
                }}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Notes additionnelles (optionnel)..."
                rows={4}
              />
            </div>

            {/* Date */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Date *
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => {
                  setFormData({ ...formData, date: e.target.value });
                  setErrors({ ...errors, date: "" });
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                  errors.date ? "border-red-500" : "border-slate-300"
                }`}
              />
              {errors.date && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.date}
                </p>
              )}
            </div>

            {/* Invoice Upload */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Facture (optionnel)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setFormData({ ...formData, invoice: file });
                }}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
              />
              <p className="text-xs text-slate-500 mt-1">
                Formats acceptés: Images (JPG, PNG) ou PDF
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-6 border-t border-slate-200">
              <Link
                href="/finance"
                className="flex-1 px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition text-center"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Enregistrement..." : "Enregistrer la dépense"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
