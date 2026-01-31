"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { IncomeCategory } from "@/types/finance";
import { ArrowLeft, AlertCircle } from "lucide-react";
import Link from "next/link";
import { financialApi } from "@/utils/api";

export default function NouveauRevenuPage() {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    source: "",
    amount: "",
    category: "tuition" as IncomeCategory,
    notes: "",
    date: new Date().toISOString().split("T")[0],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const categories: { value: IncomeCategory; label: string }[] = [
    { value: "tuition", label: "Frais de scolarité" },
    { value: "grants", label: "Subventions" },
    { value: "donations", label: "Dons" },
    { value: "subsidies", label: "Subventions gouvernementales" },
    { value: "other", label: "Autre" },
  ];

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.source.trim()) {
      newErrors.source = "La source du revenu est obligatoire";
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
      await financialApi.createIncome({
        source: formData.source,
        amount: parseFloat(formData.amount),
        category: formData.category,
        notes: formData.notes,
        date: formData.date,
      });

      router.push("/finance");
    } catch (error) {
      console.error("Error creating income:", error);
      setErrors({ submit: "Erreur lors de l'enregistrement du revenu" });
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
              Nouveau Revenu
            </h1>
            <p className="text-slate-600 mt-1">
              Enregistrer un nouveau revenu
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
            {/* Source */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Source du revenu *
              </label>
              <input
                type="text"
                value={formData.source}
                onChange={(e) => {
                  setFormData({ ...formData, source: e.target.value });
                  setErrors({ ...errors, source: "" });
                }}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white ${
                  errors.source ? "border-red-500" : "border-slate-300"
                }`}
                placeholder="Ex: Frais de scolarité - Janvier"
              />
              {errors.source && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.source}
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
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white text-lg ${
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
                  setFormData({ ...formData, category: e.target.value as IncomeCategory })
                }
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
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
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white"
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
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white ${
                  errors.date ? "border-red-500" : "border-slate-300"
                }`}
              />
              {errors.date && (
                <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.date}
                </p>
              )}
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
                className="flex-1 px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Enregistrement..." : "Enregistrer le revenu"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
