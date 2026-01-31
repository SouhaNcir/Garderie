"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Calendar, 
  CheckCircle2, 
  XCircle,
  Edit2,
  Trash2
} from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface PaymentPlan {
  id: number;
  parent: number;
  parent_name?: string;
  child: number | null;
  child_name?: string;
  amount: number;
  frequency: string;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  description: string | null;
}

export default function PaymentPlansPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<PaymentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    try {
      setLoading(true);
      const data = await api.get<any>("/payments/plans/");
      const plansList = Array.isArray(data) ? data : data?.results || [];
      
      console.log("Plans chargés:", plansList);
      setPlans(plansList);
    } catch (err: any) {
      console.error("Erreur lors du chargement des plans:", err);
    } finally {
      setLoading(false);
    }
  };

  const getFrequencyLabel = (freq: string) => {
    const labels: { [key: string]: string } = {
      monthly: "Mensuel",
      quarterly: "Trimestriel",
      semi_annual: "Semestriel",
      annual: "Annuel",
    };
    return labels[freq] || freq;
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 2,
    })
      .format(amount)
      .replace("TND", "DT");

  const filteredPlans = plans.filter((plan) => {
    const matchesSearch =
      plan.parent_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.child_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      plan.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && plan.is_active) ||
      (statusFilter === "inactive" && !plan.is_active);

    return matchesSearch && matchesStatus;
  });

  const activePlans = plans.filter(p => p.is_active).length;
  const totalRevenue = plans
    .filter(p => p.is_active)
    .reduce((sum, p) => sum + Number(p.amount), 0);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 flex items-center justify-center min-h-screen">
          <p className="text-slate-600">Chargement des plans...</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 p-8">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <Link
            href="/paiements"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition-colors group"
          >
            <div className="p-2 rounded-lg group-hover:bg-blue-100 transition-colors">
              <ArrowLeft size={20} />
            </div>
            Retour aux paiements
          </Link>

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-2xl shadow-lg">
                  <Calendar size={40} className="text-white" />
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-slate-900 mb-2">
                    Plans de paiement
                  </h1>
                  <p className="text-slate-600 text-lg">
                    Gérez les plans de paiement récurrents
                  </p>
                </div>
              </div>
              <Link
                href="/paiements/plan/nouveau"
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all hover:shadow-xl"
              >
                <Plus size={20} />
                Nouveau plan
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="max-w-7xl mx-auto mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Total Plans</p>
                <p className="text-3xl font-bold text-slate-900">{plans.length}</p>
              </div>
              <Calendar className="text-blue-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Plans Actifs</p>
                <p className="text-3xl font-bold text-emerald-600">{activePlans}</p>
              </div>
              <CheckCircle2 className="text-emerald-500" size={32} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm font-medium mb-1">Revenu Mensuel</p>
                <p className="text-3xl font-bold text-blue-600">
                  {formatCurrency(totalRevenue)}
                </p>
              </div>
              <div className="text-blue-500 text-2xl">💰</div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="max-w-7xl mx-auto mb-6">
          <div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Rechercher par parent, enfant ou description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setStatusFilter("all")}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${
                    statusFilter === "all"
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Tous
                </button>
                <button
                  onClick={() => setStatusFilter("active")}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${
                    statusFilter === "active"
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Actifs
                </button>
                <button
                  onClick={() => setStatusFilter("inactive")}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition ${
                    statusFilter === "inactive"
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  Inactifs
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Plans List */}
        <div className="max-w-7xl mx-auto">
          {filteredPlans.length === 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center border border-slate-200">
              <Calendar className="mx-auto text-slate-300 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                Aucun plan de paiement
              </h3>
              <p className="text-slate-600 mb-6">
                {searchTerm || statusFilter !== "all"
                  ? "Aucun plan ne correspond à vos critères de recherche."
                  : "Commencez par créer votre premier plan de paiement."}
              </p>
              {!searchTerm && statusFilter === "all" && (
                <Link
                  href="/paiements/plan/nouveau"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                >
                  <Plus size={20} />
                  Créer un plan
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-slate-200">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-100 to-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Parent</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Enfant</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Montant</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Fréquence</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Période</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Statut</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredPlans.map((plan) => (
                    <tr key={plan.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4 text-slate-900 font-medium">
                        {plan.parent_name || `Parent #${plan.parent}`}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {plan.child_name || (plan.child ? `Enfant #${plan.child}` : "-")}
                      </td>
                      <td className="px-6 py-4 text-slate-900 font-semibold">
                        {formatCurrency(Number(plan.amount))}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {getFrequencyLabel(plan.frequency)}
                      </td>
                      <td className="px-6 py-4 text-slate-700 text-sm">
                        <div>{new Date(plan.start_date).toLocaleDateString()}</div>
                        {plan.end_date && (
                          <div className="text-slate-500">
                            → {new Date(plan.end_date).toLocaleDateString()}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {plan.is_active ? (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
                            <CheckCircle2 size={14} />
                            Actif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                            <XCircle size={14} />
                            Inactif
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                            title="Modifier"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition"
                            title="Supprimer"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
