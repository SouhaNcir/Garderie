"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, CheckCircle2, AlertCircle, Plus, Eye, Edit2, DollarSign } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface FormData {
  parentId: string;
  childId: string;
  amount: string;
  amountPaid: string;
  discount: string;
  paymentType: string;
  status: string;
  paymentMethod: string;
  dueDate: string;
  paymentDate: string;
  reference: string;
  notes: string;
}

interface FormErrors {
  [key: string]: string;
}

interface Parent {
  id: string;
  nom: string;
  prenom: string;
}

interface Enfant {
  id: string;
  nom: string;
  prenom: string;
  parentId?: string;
  parent?: string;
}

export default function NouveauPaiementPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [parents, setParents] = useState<Parent[]>([]);
  const [enfants, setEnfants] = useState<Enfant[]>([]);
  const [filteredEnfants, setFilteredEnfants] = useState<Enfant[]>([]);

  const [formData, setFormData] = useState<FormData>({
    parentId: "",
    childId: "",
    amount: "",
    amountPaid: "0",
    discount: "0",
    paymentType: "Tuition",
    status: "Pending",
    paymentMethod: "Cash",
    dueDate: "",
    paymentDate: "",
    reference: "",
    notes: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Charger les parents depuis l'API
        const parentsData = await api.get<any>("/parents/");
        const parentsList = Array.isArray(parentsData) ? parentsData : parentsData?.results || [];
        
        const mappedParents: Parent[] = parentsList.map((p: any) => ({
          id: String(p.id),
          nom: p.last_name || "",
          prenom: p.first_name || "",
        }));
        setParents(mappedParents);
        
        // Charger les enfants depuis l'API
        const childrenData = await api.get<any>("/children/");
        const childrenList = Array.isArray(childrenData) ? childrenData : childrenData?.results || [];
        
        const mappedChildren: Enfant[] = childrenList.map((c: any) => ({
          id: String(c.id),
          nom: c.last_name || "",
          prenom: c.first_name || "",
          parentId: c.parent ? String(c.parent) : undefined,
        }));
        setEnfants(mappedChildren);
      } catch (err: any) {
        console.error("Erreur lors du chargement:", err);
        setSubmitError("Impossible de charger les données. Vérifiez votre connexion.");
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  useEffect(() => {
    if (formData.parentId) {
      const filtered = enfants.filter((e) => e.parentId === formData.parentId);
      setFilteredEnfants(filtered);

      if (!filtered.find((e) => e.id === formData.childId)) {
        setFormData((prev) => ({ ...prev, childId: "" }));
      }
    } else {
      setFilteredEnfants([]);
      setFormData((prev) => ({ ...prev, childId: "" }));
    }
  }, [formData.parentId, parents, enfants]);

  // Charger le plan de paiement actif quand parent et enfant sont sélectionnés
  useEffect(() => {
    const fetchPaymentPlan = async () => {
      if (formData.parentId && formData.childId) {
        try {
          // Charger le plan de paiement actif pour ce parent et cet enfant
          const plansData = await api.get<any>(`/payments/plans/`);
          const plansList = Array.isArray(plansData) ? plansData : plansData?.results || [];
          
          // Filtrer les plans actifs pour ce parent et enfant
          const activePlan = plansList.find((plan: any) => 
            String(plan.parent) === formData.parentId && 
            String(plan.child) === formData.childId && 
            plan.is_active === true
          );
          
          if (activePlan) {
            console.log("Plan de paiement trouvé:", activePlan);
            setFormData((prev) => ({
              ...prev,
              amount: String(activePlan.amount || ""),
              paymentType: activePlan.payment_type ? 
                (activePlan.payment_type === 'tuition' ? 'Tuition' : 
                 activePlan.payment_type === 'event_fee' ? 'Event Fee' : 
                 activePlan.payment_type === 'activity_fee' ? 'Activity Fee' : 'Other') 
                : prev.paymentType,
            }));
          } else {
            console.log("Aucun plan actif trouvé pour ce parent et enfant");
          }
        } catch (err) {
          console.error("Erreur lors du chargement du plan:", err);
        }
      }
    };
    
    fetchPaymentPlan();
  }, [formData.parentId, formData.childId]);

  // Calculer automatiquement le statut selon le montant payé
  useEffect(() => {
    const amount = parseFloat(formData.amount || "0");
    const paid = parseFloat(formData.amountPaid || "0");
    const discount = parseFloat(formData.discount || "0");
    const finalAmount = amount - discount;
    
    if (paid >= finalAmount && finalAmount > 0) {
      setFormData((prev) => ({ ...prev, status: "Paid" }));
    } else if (paid > 0 && paid < finalAmount) {
      setFormData((prev) => ({ ...prev, status: "Partially Paid" }));
    } else {
      setFormData((prev) => ({ ...prev, status: "Pending" }));
    }
  }, [formData.amount, formData.amountPaid, formData.discount]);

  const finalAmount = parseFloat(formData.amount || "0") - parseFloat(formData.discount || "0");
  const remainingAmount = finalAmount - parseFloat(formData.amountPaid || "0");

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.parentId) newErrors.parentId = "Le parent est obligatoire";
    if (!formData.childId) newErrors.childId = "L'enfant est obligatoire";
    if (!formData.amount) newErrors.amount = "Le montant est obligatoire";
    if (parseFloat(formData.amount) <= 0) newErrors.amount = "Le montant doit être positif";
    if (parseFloat(formData.amountPaid) < 0) newErrors.amountPaid = "Le montant payé ne peut pas être négatif";
    if (parseFloat(formData.amountPaid) > parseFloat(formData.amount)) {
      newErrors.amountPaid = "Le montant payé ne peut pas dépasser le montant total";
    }
    if (!formData.dueDate) newErrors.dueDate = "La date d'échéance est obligatoire";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Mapping des types de paiement français -> anglais
    const paymentTypeMap: { [key: string]: string } = {
      "Tuition": "tuition",
      "Event Fee": "event_fee",
      "Activity Fee": "activity_fee",
      "Other": "other",
    };

    // Mapping des statuts français -> anglais
    const statusMap: { [key: string]: string } = {
      "Pending": "pending",
      "Paid": "paid",
      "Partially Paid": "partially_paid",
      "Overdue": "overdue",
    };

    // Mapping des méthodes de paiement français -> anglais
    const methodMap: { [key: string]: string } = {
      "Cash": "cash",
      "Card": "card",
      "Bank Transfer": "bank_transfer",
      "Check": "check",
      "Mobile Money": "mobile_money",
    };

    const payload = {
      parent: parseInt(formData.parentId),
      child: formData.childId ? parseInt(formData.childId) : null,
      amount: parseFloat(formData.amount),
      amount_paid: parseFloat(formData.amountPaid),
      payment_type: paymentTypeMap[formData.paymentType] || "tuition",
      status: statusMap[formData.status] || "pending",
      payment_method: methodMap[formData.paymentMethod] || "cash",
      due_date: formData.dueDate,
      payment_date: formData.paymentDate || null,
      reference_number: formData.reference || null,
      notes: formData.notes || null,
    };

    try {
      setSaving(true);
      setSubmitError(null);
      
      await api.post("/payments/", JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" },
        auth: true,
      });

      setSuccess(true);

      setTimeout(() => {
        router.push("/paiements");
      }, 1500);
    } catch (err: any) {
      console.error("Erreur lors de l'enregistrement:", err);
      setSubmitError(err.message || "Impossible d'enregistrer le paiement");
    } finally {
      setSaving(false);
    }
  };

  const getInputClass = (fieldName: string): string => {
    const baseClass =
      "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900";

    if (errors[fieldName]) {
      return `${baseClass} border-red-500 focus:ring-red-500 bg-red-50`;
    }

    if (formData[fieldName as keyof FormData]) {
      return `${baseClass} border-emerald-500 focus:ring-emerald-500 bg-emerald-50`;
    }

    return `${baseClass} border-slate-300 focus:ring-emerald-500`;
  };

  const isFieldDisabled = formData.status === "Paid";

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 flex items-center justify-center min-h-screen">
          <p className="text-slate-600">Chargement...</p>
        </div>
      </MainLayout>
    );
  }

  if (success) {
    return (
      <MainLayout>
        <div className="p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <CheckCircle2 size={64} className="mx-auto text-emerald-500 mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Paiement créé avec succès !
            </h2>
            <p className="text-slate-600">Redirection en cours...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-slate-50 p-8">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8">
          <Link
            href="/paiements"
            className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium mb-6 transition-colors group"
          >
            <div className="p-2 rounded-lg group-hover:bg-emerald-100 transition-colors">
              <ArrowLeft size={20} />
            </div>
            Retour aux paiements
          </Link>

          {submitError && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 flex items-start gap-2">
              <AlertCircle className="mt-0.5" size={18} />
              <div>
                <p className="font-semibold">Erreur</p>
                <p className="text-sm">{submitError}</p>
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
            <div className="flex items-center gap-6">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 rounded-2xl shadow-lg">
                <DollarSign size={40} className="text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-slate-900 mb-2">
                  Nouveau paiement
                </h1>
                <p className="text-slate-600 text-lg">
                  Enregistrer un nouveau paiement pour un parent
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form + Sidebar */}
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit}>
              <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                {/* Parent & Child Information */}
                <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6">
                  <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                    <span>👨‍👩‍👧</span> Informations Parent & Enfant
                  </h2>
                </div>

                <div className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Parent Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Parent *
                      </label>
                      <div className="flex gap-2">
                        <select
                          value={formData.parentId}
                          onChange={(e) =>
                            setFormData({ ...formData, parentId: e.target.value })
                          }
                          className={getInputClass("parentId")}
                          disabled={isFieldDisabled}
                        >
                          <option value="">Sélectionner un parent</option>
                          {parents.map((parent) => (
                            <option key={parent.id} value={parent.id}>
                              {parent.prenom} {parent.nom}
                            </option>
                          ))}
                        </select>
                        {!isFieldDisabled && (
                          <>
                            <Link
                              href="/parents/nouveau"
                              className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                              title="Ajouter un parent"
                            >
                              <Plus size={20} />
                            </Link>
                            {formData.parentId && (
                              <>
                                <Link
                                  href={`/parents/modifier/${formData.parentId}`}
                                  className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                                  title="Modifier"
                                >
                                  <Edit2 size={20} />
                                </Link>
                                <button
                                  type="button"
                                  className="p-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition"
                                  title="Voir"
                                >
                                  <Eye size={20} />
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </div>
                      {errors.parentId && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.parentId}
                        </p>
                      )}
                  </div>

                  {/* Child Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Enfant *
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={formData.childId}
                        onChange={(e) =>
                          setFormData({ ...formData, childId: e.target.value })
                        }
                        className={getInputClass("childId")}
                        disabled={!formData.parentId || isFieldDisabled}
                      >
                        <option value="">Sélectionner un enfant</option>
                        {filteredEnfants.map((enfant) => (
                          <option key={enfant.id} value={enfant.id}>
                            {enfant.prenom} {enfant.nom}
                          </option>
                        ))}
                      </select>
                      {formData.parentId && !isFieldDisabled && (
                        <>
                          <Link
                            href="/enfants/nouveau"
                            className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                            title="Ajouter un enfant"
                          >
                            <Plus size={20} />
                          </Link>
                          {formData.childId && (
                            <>
                              <Link
                                href={`/enfants/modifier/${formData.childId}`}
                                className="p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                                title="Modifier"
                              >
                                <Edit2 size={20} />
                              </Link>
                              <button
                                type="button"
                                className="p-3 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition"
                                title="Voir"
                              >
                                <Eye size={20} />
                              </button>
                            </>
                          )}
                        </>
                      )}
                    </div>
                    {errors.childId && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.childId}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>💰</span> Détails du paiement
                </h2>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Amount */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Montant total *
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        value={formData.amount}
                        onChange={(e) =>
                          setFormData({ ...formData, amount: e.target.value })
                        }
                        className={getInputClass("amount")}
                        placeholder="0.00"
                        disabled={isFieldDisabled}
                      />
                      {formData.amount && formData.parentId && formData.childId && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">
                            <DollarSign size={12} />
                            Plan actif
                          </span>
                        </div>
                      )}
                    </div>
                    {errors.amount && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.amount}
                      </p>
                    )}
                    {formData.amount && formData.parentId && formData.childId && (
                      <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                        <CheckCircle2 size={12} />
                        Montant chargé automatiquement depuis le plan de paiement
                      </p>
                    )}
                  </div>

                  {/* Amount Paid */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Montant payé
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.amountPaid}
                      onChange={(e) =>
                        setFormData({ ...formData, amountPaid: e.target.value })
                      }
                      className={getInputClass("amountPaid")}
                      placeholder="0.00"
                      disabled={isFieldDisabled}
                    />
                    {errors.amountPaid && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.amountPaid}
                      </p>
                    )}
                  </div>

                  {/* Discount */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Réduction
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({ ...formData, discount: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
                      placeholder="0.00"
                      disabled={isFieldDisabled}
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      Réduction appliquée au montant total
                    </p>
                  </div>
                </div>

                {/* Summary Display */}
                {formData.amount && (
                  <div className="p-4 bg-gradient-to-r from-blue-50 to-emerald-50 rounded-lg border border-blue-200">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Montant total:</span>
                        <span className="font-semibold text-slate-900">
                          {new Intl.NumberFormat("fr-FR", {
                            style: "currency",
                            currency: "EUR",
                          }).format(parseFloat(formData.amount || "0"))}
                        </span>
                      </div>
                      {parseFloat(formData.discount || "0") > 0 && (
                        <div className="flex justify-between items-center">
                          <span className="text-slate-600">Réduction:</span>
                          <span className="font-semibold text-red-600">
                            - {new Intl.NumberFormat("fr-FR", {
                              style: "currency",
                              currency: "EUR",
                            }).format(parseFloat(formData.discount || "0"))}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-2 border-t border-slate-300">
                        <span className="font-semibold text-slate-700">Montant final:</span>
                        <span className="text-lg font-bold text-blue-600">
                          {new Intl.NumberFormat("fr-FR", {
                            style: "currency",
                            currency: "EUR",
                          }).format(finalAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-600">Montant payé:</span>
                        <span className="font-semibold text-emerald-600">
                          {new Intl.NumberFormat("fr-FR", {
                            style: "currency",
                            currency: "EUR",
                          }).format(parseFloat(formData.amountPaid || "0"))}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2 border-t border-slate-300">
                        <span className="font-semibold text-slate-700">Montant restant:</span>
                        <span
                          className={`text-xl font-bold ${
                            remainingAmount > 0 ? "text-red-600" : "text-emerald-600"
                          }`}
                        >
                          {new Intl.NumberFormat("fr-FR", {
                            style: "currency",
                            currency: "EUR",
                          }).format(remainingAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-2">
                        <span className="font-semibold text-slate-700">Statut:</span>
                        <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          formData.status === "Paid" ? "bg-emerald-100 text-emerald-800" :
                          formData.status === "Partially Paid" ? "bg-blue-100 text-blue-800" :
                          "bg-amber-100 text-amber-800"
                        }`}>
                          {formData.status === "Paid" ? "Payé" : 
                           formData.status === "Partially Paid" ? "Partiellement payé" : 
                           "En attente"}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Payment Type */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Type de paiement *
                    </label>
                    <select
                      value={formData.paymentType}
                      onChange={(e) =>
                        setFormData({ ...formData, paymentType: e.target.value })
                      }
                      className={getInputClass("paymentType")}
                      disabled={isFieldDisabled}
                    >
                      <option value="Tuition">Frais de scolarité</option>
                      <option value="Extra">Activités extra</option>
                      <option value="Penalty">Pénalité</option>
                    </select>
                  </div>

                  {/* Status */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Statut *
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) =>
                        setFormData({ ...formData, status: e.target.value })
                      }
                      className={getInputClass("status")}
                    >
                      <option value="Pending">En attente</option>
                      <option value="Paid">Payé</option>
                      <option value="Partially Paid">Partiellement payé</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Payment Information */}
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>💳</span> Informations de paiement
                </h2>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Payment Method */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Méthode de paiement *
                    </label>
                    <select
                      value={formData.paymentMethod}
                      onChange={(e) =>
                        setFormData({ ...formData, paymentMethod: e.target.value })
                      }
                      className={getInputClass("paymentMethod")}
                      disabled={isFieldDisabled}
                    >
                      <option value="Cash">Espèces</option>
                      <option value="Bank Transfer">Virement bancaire</option>
                      <option value="Card">Carte bancaire</option>
                    </select>
                  </div>

                  {/* Due Date */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Date d'échéance *
                    </label>
                    <input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, dueDate: e.target.value })
                      }
                      className={getInputClass("dueDate")}
                      disabled={isFieldDisabled}
                    />
                    {errors.dueDate && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.dueDate}
                      </p>
                    )}
                  </div>

                  {/* Payment Date */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Date de paiement
                    </label>
                    <input
                      type="date"
                      value={formData.paymentDate}
                      onChange={(e) =>
                        setFormData({ ...formData, paymentDate: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-900"
                      disabled={isFieldDisabled}
                    />
                  </div>
                </div>

                {/* Reference Number */}
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Numéro de référence
                  </label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) =>
                      setFormData({ ...formData, reference: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-900"
                    placeholder="REF-12345"
                    disabled={isFieldDisabled}
                  />
                </div>
              </div>

              {/* Additional Information */}
              <div className="bg-gradient-to-r from-slate-500 to-slate-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>📝</span> Notes / Description
                </h2>
              </div>

              <div className="p-8">
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  rows={4}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all text-slate-900 resize-none"
                  placeholder="Notes ou détails supplémentaires..."
                  disabled={isFieldDisabled}
                />
              </div>

              {/* Submit Button */}
              <div className="bg-slate-50 px-8 py-6 border-t border-slate-200">
                <div className="flex justify-between items-center">
                  <Link
                    href="/paiements"
                    className="px-6 py-3 border-2 border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-100 transition-all"
                  >
                    Annuler
                  </Link>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 size={20} />
                    {saving ? "Enregistrement..." : "Créer le paiement"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm uppercase tracking-wide text-slate-500 font-semibold">
                  Progression
                </p>
                <p className="text-lg font-bold text-slate-900">Paiement</p>
              </div>
              <div className="w-16 h-16 rounded-full border-[6px] border-emerald-500 border-r-slate-200 flex items-center justify-center text-emerald-600 font-bold text-xl">
                33%
              </div>
            </div>
            <p className="text-sm text-slate-600 mb-4">1 sur 3 sections complétées</p>

            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Parent & Enfant</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <span role="img" aria-label="user">👤</span> Sélection obligatoire
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Montant</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <span role="img" aria-label="bag">👜</span> Saisir le total et le payé
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="w-8 h-8 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <p className="font-semibold text-slate-900">Accès</p>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <span role="img" aria-label="lock">🔒</span> Vérifier les droits
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-slate-900 text-white rounded-2xl shadow-lg p-5">
            <p className="text-lg font-semibold mb-2">Besoin d'aide ?</p>
            <p className="text-sm text-slate-200">
              Contactez l'administrateur pour plus d'informations.
            </p>
          </div>
        </div>
      </div>
      </div>
    </MainLayout>
  );
}
