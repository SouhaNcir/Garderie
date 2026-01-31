"use client";

import { useState, useEffect, useCallback } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { CreditCard, Plus, Eye, Edit2, Trash2, Calendar, DollarSign, Search, Filter, Download, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface PaymentPlan {
  id: string;
  parentId: string;
  parentName: string;
  childId: string;
  childName: string;
  monthlyAmount: number;
  frequency: string;
  startDate: string;
  endDate: string;
  active: boolean;
  description: string;
}

interface Payment {
  id: string;
  parentId: string;
  parentName: string;
  childId: string;
  childName: string;
  amount: number;
  amountPaid: number;
  paymentType: string;
  status: string;
  paymentMethod: string;
  dueDate: string;
  paymentDate: string;
  reference: string;
  notes: string;
}

export default function PaiementsPage() {
  const [activeTab, setActiveTab] = useState<"plans" | "payments">("payments");
  const [paymentPlans, setPaymentPlans] = useState<PaymentPlan[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterType, setFilterType] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "amount" | "status">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  
  // États pour la modale de paiement partiel
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [partialAmount, setPartialAmount] = useState("");
  const [partialMethod, setPartialMethod] = useState("cash");
  const [processingPayment, setProcessingPayment] = useState(false);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Vérifier l'authentification
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!token) {
        setError("Vous devez être connecté pour voir les paiements");
        setLoading(false);
        return;
      }
      
      // Charger les paiements
      const paymentsData = await api.get<any>("/payments/");
      const paymentsList = Array.isArray(paymentsData) ? paymentsData : paymentsData?.results || [];
      
      // Mapping statut anglais -> français
      const statusMap: { [key: string]: string } = {
        "paid": "Paid",
        "pending": "Pending",
        "partially_paid": "Partially Paid",
        "overdue": "Overdue",
        "cancelled": "Cancelled",
      };
      
      // Mapping type anglais -> français
      const typeMap: { [key: string]: string } = {
        "tuition": "Tuition",
        "event_fee": "Event Fee",
        "activity_fee": "Activity Fee",
        "other": "Other",
      };
      
      // Mapping méthode anglais -> français
      const methodMap: { [key: string]: string } = {
        "cash": "Cash",
        "card": "Card",
        "bank_transfer": "Bank Transfer",
        "check": "Check",
        "mobile_money": "Mobile Money",
      };
      
      const mappedPayments: Payment[] = paymentsList.map((p: any) => ({
        id: String(p.id),
        parentId: String(p.parent),
        parentName: p.parent_name || "",
        childId: p.child ? String(p.child) : "",
        childName: p.child_name || "",
        amount: parseFloat(p.amount),
        amountPaid: parseFloat(p.amount_paid),
        paymentType: typeMap[p.payment_type] || p.payment_type,
        status: statusMap[p.status] || p.status,
        paymentMethod: methodMap[p.payment_method] || p.payment_method || "",
        dueDate: p.due_date || "",
        paymentDate: p.payment_date || "",
        reference: p.reference_number || "",
        notes: p.notes || "",
      }));
      
      setPayments(mappedPayments);
      
      // Charger les plans (si disponible)
      try {
        const plansData = await api.get<any>("/payments/plans/");
        const plansList = Array.isArray(plansData) ? plansData : plansData?.results || [];
        
        const mappedPlans: PaymentPlan[] = plansList.map((p: any) => ({
          id: String(p.id),
          parentId: String(p.parent),
          parentName: p.parent_name || "",
          childId: p.child ? String(p.child) : "",
          childName: p.child_name || "",
          monthlyAmount: parseFloat(p.amount),
          frequency: p.frequency || "",
          startDate: p.start_date || "",
          endDate: p.end_date || "",
          active: p.is_active || false,
          description: p.description || "",
        }));
        
        setPaymentPlans(mappedPlans);
      } catch (err) {
        console.log("Plans non disponibles");
      }
    } catch (err: any) {
      console.error("Erreur lors du chargement:", err);
      if (err.message?.includes("Authentication") || err.message?.includes("credentials") || err.message?.includes("401")) {
        setError("Vous devez être connecté pour voir les paiements");
      } else {
        setError(err?.message || "Impossible de charger les paiements");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDeletePlan = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce plan ?")) return;
    try {
      await api.delete(`/payments/plans/${id}/`);
      fetchPayments();
    } catch (err: any) {
      alert(err.message || "Suppression impossible");
    }
  };

  const handleDeletePayment = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce paiement ?")) return;
    try {
      await api.delete(`/payments/${id}/`);
      fetchPayments();
    } catch (err: any) {
      alert(err.message || "Suppression impossible");
    }
  };

  const openPaymentModal = (payment: Payment) => {
    setSelectedPayment(payment);
    setPartialAmount("");
    setPartialMethod(payment.paymentMethod || "cash");
    setShowPaymentModal(true);
  };

  const handlePartialPayment = async () => {
    if (!selectedPayment || !partialAmount) {
      return;
    }

    const amount = parseFloat(partialAmount);
    const balance = selectedPayment.amount - selectedPayment.amountPaid;

    if (amount <= 0 || amount > balance) {
      return;
    }

    setProcessingPayment(true);

    try {
      const token = localStorage.getItem("accessToken");
      if (!token) {
        setProcessingPayment(false);
        return;
      }

      const response = await fetch("http://localhost:8000/api/payments/record_payment/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          payment_id: selectedPayment.id,
          amount_paid: amount,
          payment_method: partialMethod,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Erreur serveur' }));
        throw new Error(errorData.error || 'Erreur lors de l\'enregistrement');
      }

      setShowPaymentModal(false);
      setSelectedPayment(null);
      setPartialAmount("");
      await fetchPayments();
      
      // Toast de succès plus professionnel
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-emerald-600 text-white px-6 py-4 rounded-lg shadow-lg z-50 flex items-center gap-3 animate-slide-in';
      toast.innerHTML = `
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <div>
          <div class="font-semibold">Paiement enregistré</div>
          <div class="text-sm opacity-90">${formatCurrency(amount)} ajouté avec succès</div>
        </div>
      `;
      document.body.appendChild(toast);
      setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    } catch (err: any) {
      console.error("Erreur lors de l'enregistrement du paiement:", err);
    } finally {
      setProcessingPayment(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      Paid: { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-200", icon: <CheckCircle2 size={14} /> },
      Pending: { bg: "bg-amber-100", text: "text-amber-800", border: "border-amber-200", icon: <Clock size={14} /> },
      "Partially Paid": { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200", icon: <Clock size={14} /> },
      Overdue: { bg: "bg-red-100", text: "text-red-800", border: "border-red-200", icon: <AlertCircle size={14} /> },
      Cancelled: { bg: "bg-slate-100", text: "text-slate-600", border: "border-slate-200", icon: <AlertCircle size={14} /> },
    };

    const style = styles[status as keyof typeof styles] || { bg: "bg-slate-100", text: "text-slate-800", border: "border-slate-200", icon: null };

    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}>
        {style.icon}
        {status}
      </span>
    );
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
    }).format(amount).replace("TND", "DT");
  };

  // Filtrage et tri des paiements
  const filteredAndSortedPayments = () => {
    let filtered = [...payments];

    // Recherche
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.parentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.childName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.reference.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtre par statut
    if (filterStatus !== "all") {
      filtered = filtered.filter(p => p.status === filterStatus);
    }

    // Filtre par type
    if (filterType !== "all") {
      filtered = filtered.filter(p => p.paymentType === filterType);
    }

    // Tri
    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortBy === "date") {
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortBy === "amount") {
        comparison = a.amount - b.amount;
      } else if (sortBy === "status") {
        comparison = a.status.localeCompare(b.status);
      }
      return sortOrder === "asc" ? comparison : -comparison;
    });

    return filtered;
  };

  const calculateStats = () => {
    const total = payments.reduce((sum, p) => sum + p.amount, 0);
    const paid = payments.reduce((sum, p) => sum + p.amountPaid, 0);
    const pending = total - paid;
    const paidCount = payments.filter(p => p.status === "Paid").length;
    const overdueCount = payments.filter(p => p.status === "Overdue").length;

    return { total, paid, pending, paidCount, overdueCount, totalCount: payments.length };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">
          <div className="text-center">Chargement...</div>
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
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Paiements</h1>
            <p className="text-slate-600">
              Gérez les plans de paiement et les transactions
            </p>
          </div>
        </div>

        {/* Message d'erreur */}
        {error && (
          <div className="mb-6 rounded-xl border-2 border-red-300 bg-red-50 p-5 shadow-sm">
            <div className="flex items-start gap-3">
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={24} />
              <div className="flex-1">
                <p className="font-bold text-red-900 mb-1">⚠️ Erreur de connexion</p>
                <p className="text-sm text-red-800">{error}</p>
                {error.includes("connecté") && (
                  <Link 
                    href="/login"
                    className="mt-3 inline-block px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-medium"
                  >
                    Se connecter
                  </Link>
                )}
                {error.includes("serveur") && (
                  <div className="mt-3 p-3 bg-white rounded border border-red-200">
                    <p className="text-xs text-slate-600 mb-1">💡 <strong>Solution:</strong></p>
                    <p className="text-xs text-slate-700">
                      Assurez-vous que le serveur Django est démarré:<br/>
                      <code className="bg-slate-100 px-2 py-1 rounded text-emerald-600">
                        cd back/garderie-app && python manage.py runserver
                      </code>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 border-b border-slate-200">
          <div className="flex gap-1">
            <button
              onClick={() => setActiveTab("payments")}
              className={`px-6 py-3 font-semibold transition-all relative ${
                activeTab === "payments"
                  ? "text-emerald-600 border-b-2 border-emerald-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              💳 Paiements
              {payments.length > 0 && (
                <span className="ml-2 bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs">
                  {payments.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("plans")}
              className={`px-6 py-3 font-semibold transition-all relative ${
                activeTab === "plans"
                  ? "text-emerald-600 border-b-2 border-emerald-600"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              📅 Plans de paiement
              {paymentPlans.length > 0 && (
                <span className="ml-2 bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full text-xs">
                  {paymentPlans.length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div>
            {/* Statistiques */}
            {payments.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white shadow-lg">
                  <div className="text-sm opacity-90 mb-1">Total Paiements</div>
                  <div className="text-2xl font-bold">{stats.totalCount}</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white shadow-lg">
                  <div className="text-sm opacity-90 mb-1">Montant Total</div>
                  <div className="text-2xl font-bold">{formatCurrency(stats.total)}</div>
                </div>
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white shadow-lg">
                  <div className="text-sm opacity-90 mb-1">Payé</div>
                  <div className="text-2xl font-bold">{formatCurrency(stats.paid)}</div>
                </div>
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl p-4 text-white shadow-lg">
                  <div className="text-sm opacity-90 mb-1">En Attente</div>
                  <div className="text-2xl font-bold">{formatCurrency(stats.pending)}</div>
                </div>
                <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-xl p-4 text-white shadow-lg">
                  <div className="text-sm opacity-90 mb-1">En Retard</div>
                  <div className="text-2xl font-bold">{stats.overdueCount}</div>
                </div>
              </div>
            )}

            {/* Barre d'outils */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6">
              <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
                <div className="flex-1 w-full lg:w-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                      type="text"
                      placeholder="Rechercher par parent, enfant ou référence..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                    />
                  </div>
                </div>

                <div className="flex gap-3 w-full lg:w-auto">
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Tous les statuts</option>
                    <option value="Paid">Payé</option>
                    <option value="Pending">En attente</option>
                    <option value="Partially Paid">Partiellement payé</option>
                    <option value="Overdue">En retard</option>
                    <option value="Cancelled">Annulé</option>
                  </select>

                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-4 py-2.5 border border-slate-300 rounded-lg text-slate-900 bg-white focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  >
                    <option value="all">Tous les types</option>
                    <option value="Tuition">Scolarité</option>
                    <option value="Event Fee">Événement</option>
                    <option value="Activity Fee">Activité</option>
                    <option value="Other">Autre</option>
                  </select>

                  <Link
                    href="/paiements/nouveau"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-lg font-medium transition-all shadow-md flex items-center gap-2 whitespace-nowrap"
                  >
                    <Plus size={20} />
                    Nouveau
                  </Link>
                </div>
              </div>
            </div>

            {payments.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                <EmptyState
                  icon={<CreditCard size={64} className="mx-auto" />}
                  title="Aucun paiement enregistré"
                  description="Commencez par ajouter un nouveau paiement."
                  buttonText="Nouveau paiement"
                  onAddClick={() => (window.location.href = "/paiements/nouveau")}
                />
              </div>
            ) : filteredAndSortedPayments().length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-center">
                <Search size={48} className="mx-auto text-slate-400 mb-4" />
                <h3 className="text-xl font-semibold text-slate-700 mb-2">Aucun résultat</h3>
                <p className="text-slate-500">Aucun paiement ne correspond à vos critères de recherche.</p>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-slate-200">
                      <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Parent / Enfant
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Type
                        </th>
                        <th 
                          className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-200 transition"
                          onClick={() => {
                            if (sortBy === "amount") {
                              setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                            } else {
                              setSortBy("amount");
                              setSortOrder("desc");
                            }
                          }}
                        >
                          Montant {sortBy === "amount" && (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Payé
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Reste
                        </th>
                        <th 
                          className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-200 transition"
                          onClick={() => {
                            if (sortBy === "date") {
                              setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                            } else {
                              setSortBy("date");
                              setSortOrder("desc");
                            }
                          }}
                        >
                          Échéance {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th 
                          className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider cursor-pointer hover:bg-slate-200 transition"
                          onClick={() => {
                            if (sortBy === "status") {
                              setSortOrder(sortOrder === "asc" ? "desc" : "asc");
                            } else {
                              setSortBy("status");
                              setSortOrder("desc");
                            }
                          }}
                        >
                          Statut {sortBy === "status" && (sortOrder === "asc" ? "↑" : "↓")}
                        </th>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Méthode
                        </th>
                        <th className="px-6 py-4 text-center text-xs font-bold text-slate-700 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {filteredAndSortedPayments().map((payment, index) => (
                        <tr
                          key={payment.id}
                          className={`hover:bg-slate-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
                        >
                          <td className="px-6 py-4">
                            <div>
                              <div className="font-semibold text-slate-900">{payment.parentName}</div>
                              <div className="text-sm text-slate-600">{payment.childName}</div>
                              {payment.reference && (
                                <div className="text-xs text-slate-500 mt-0.5">Réf: {payment.reference}</div>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="text-sm text-slate-700">{payment.paymentType}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-slate-900">{formatCurrency(payment.amount)}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-semibold text-emerald-600">{formatCurrency(payment.amountPaid)}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`font-semibold ${payment.amount - payment.amountPaid > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                              {formatCurrency(payment.amount - payment.amountPaid)}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2 text-sm text-slate-700">
                              <Calendar size={14} className="text-slate-400" />
                              {new Date(payment.dueDate).toLocaleDateString("fr-FR")}
                            </div>
                            {payment.paymentDate && (
                              <div className="text-xs text-emerald-600 mt-1">
                                Payé le {new Date(payment.paymentDate).toLocaleDateString("fr-FR")}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            {getStatusBadge(payment.status)}
                          </td>
                          <td className="px-6 py-4">
                            {payment.paymentMethod && (
                              <div className="flex items-center gap-1.5 text-sm text-slate-600">
                                <DollarSign size={14} className="text-slate-400" />
                                {payment.paymentMethod}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-2">
                              {payment.amount - payment.amountPaid > 0 && (
                                <button
                                  onClick={() => openPaymentModal(payment)}
                                  className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition border border-emerald-200"
                                  title="Payer une tranche"
                                >
                                  <DollarSign size={18} />
                                </button>
                              )}
                              <Link
                                href={`/paiements/recu/${payment.id}`}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition border border-blue-200"
                                title="Voir le reçu"
                              >
                                <Eye size={18} />
                              </Link>
                              <button
                                onClick={() => handleDeletePayment(payment.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition border border-red-200"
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

                {/* Footer du tableau */}
                <div className="bg-slate-50 px-6 py-3 border-t border-slate-200">
                  <div className="flex justify-between items-center text-sm text-slate-600">
                    <span>
                      Affichage de <span className="font-semibold text-slate-900">{filteredAndSortedPayments().length}</span> paiement(s)
                      {filteredAndSortedPayments().length !== payments.length && (
                        <span> sur <span className="font-semibold text-slate-900">{payments.length}</span> total</span>
                      )}
                    </span>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition">
                      <Download size={16} />
                      Exporter
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Payment Plans Tab */}
        {activeTab === "plans" && (
          <div>
            <div className="flex justify-end mb-6">
              <Link
                href="/paiements/plan/nouveau"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
              >
                <Plus size={20} />
                Nouveau plan
              </Link>
            </div>

            {paymentPlans.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
                <EmptyState
                  icon={<Calendar size={64} className="mx-auto" />}
                  title="Aucun plan de paiement"
                  description="Créez un plan de paiement récurrent pour un parent."
                  buttonText="Nouveau plan"
                  onAddClick={() => (window.location.href = "/paiements/plan/nouveau")}
                />
              </div>
            ) : (
              <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Parent / Enfant
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Montant
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Fréquence
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Période
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Statut
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentPlans.map((plan) => (
                      <tr
                        key={plan.id}
                        className="border-b border-slate-200 hover:bg-slate-50 transition"
                      >
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-900">
                            {plan.parentName}
                          </p>
                          <p className="text-sm text-slate-600">{plan.childName}</p>
                        </td>
                        <td className="px-6 py-4 font-semibold text-slate-900">
                          {formatCurrency(plan.monthlyAmount)}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          {plan.frequency}
                        </td>
                        <td className="px-6 py-4 text-slate-600">
                          <div className="text-sm">
                            <div>{plan.startDate}</div>
                            <div className="text-xs text-slate-500">→ {plan.endDate}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {plan.active ? (
                            <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-semibold border border-emerald-200">
                              Actif
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-semibold border border-slate-200">
                              Inactif
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleDeletePlan(plan.id)}
                              className="p-2 text-slate-500 hover:text-red-600 transition"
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
        )}
      </div>

      {/* Modale de paiement partiel */}
      {showPaymentModal && selectedPayment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 text-white">
              <h3 className="text-xl font-bold">Enregistrer un paiement</h3>
              <p className="text-sm opacity-90 mt-1">Paiement partiel par tranche</p>
            </div>

            {/* Content */}
            <div className="p-6 space-y-4">
              {/* Info du paiement */}
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-slate-600">Parent:</span>
                    <p className="font-semibold text-slate-900">{selectedPayment.parentName}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Enfant:</span>
                    <p className="font-semibold text-slate-900">{selectedPayment.childName}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Montant total:</span>
                    <p className="font-bold text-slate-900">{formatCurrency(selectedPayment.amount)}</p>
                  </div>
                  <div>
                    <span className="text-slate-600">Déjà payé:</span>
                    <p className="font-semibold text-emerald-600">{formatCurrency(selectedPayment.amountPaid)}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-300">
                  <span className="text-slate-600 text-sm">Reste à payer:</span>
                  <p className="font-bold text-2xl text-red-600">
                    {formatCurrency(selectedPayment.amount - selectedPayment.amountPaid)}
                  </p>
                </div>
              </div>

              {/* Montant du paiement */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Montant de la tranche *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max={selectedPayment.amount - selectedPayment.amountPaid}
                  value={partialAmount}
                  onChange={(e) => setPartialAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white text-lg font-semibold"
                  placeholder="0.00"
                  autoFocus
                />
                <p className="text-xs text-slate-500 mt-1">
                  Maximum: {formatCurrency(selectedPayment.amount - selectedPayment.amountPaid)}
                </p>
              </div>

              {/* Méthode de paiement */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Méthode de paiement
                </label>
                <select
                  value={partialMethod}
                  onChange={(e) => setPartialMethod(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                >
                  <option value="cash">Espèces</option>
                  <option value="card">Carte bancaire</option>
                  <option value="bank_transfer">Virement bancaire</option>
                  <option value="check">Chèque</option>
                  <option value="mobile_money">Mobile Money</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowPaymentModal(false);
                    setSelectedPayment(null);
                    setPartialAmount("");
                  }}
                  disabled={processingPayment}
                  className="flex-1 px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Annuler
                </button>
                <button
                  onClick={handlePartialPayment}
                  disabled={processingPayment || !partialAmount || parseFloat(partialAmount) <= 0}
                  className="flex-1 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {processingPayment ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Traitement...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={20} />
                      Enregistrer
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}
