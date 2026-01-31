"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, CheckCircle2, AlertCircle, Plus, Eye, Edit2, Calendar } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface FormData {
  parentId: string;
  childId: string;
  monthlyAmount: string;
  frequency: string;
  startDate: string;
  endDate: string;
  active: boolean;
  description: string;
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

export default function NouveauPlanPage() {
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
    monthlyAmount: "",
    frequency: "Monthly",
    startDate: "",
    endDate: "",
    active: true,
    description: "",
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

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.parentId) newErrors.parentId = "Le parent est obligatoire";
    if (!formData.childId) newErrors.childId = "L'enfant est obligatoire";
    if (!formData.monthlyAmount) newErrors.monthlyAmount = "Le montant est obligatoire";
    if (parseFloat(formData.monthlyAmount) <= 0) newErrors.monthlyAmount = "Le montant doit être positif";
    if (!formData.startDate) newErrors.startDate = "La date de début est obligatoire";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    // Mapping des fréquences français -> anglais
    const frequencyMap: { [key: string]: string } = {
      "Monthly": "monthly",
      "Quarterly": "quarterly",
      "Semi-Annual": "semi_annual",
      "Annual": "annual",
    };

    const payload = {
      parent: parseInt(formData.parentId),
      child: formData.childId ? parseInt(formData.childId) : null,
      amount: parseFloat(formData.monthlyAmount),
      frequency: frequencyMap[formData.frequency] || "monthly",
      start_date: formData.startDate,
      end_date: formData.endDate || null,
      is_active: formData.active,
      description: formData.description || null,
    };

    try {
      setSaving(true);
      setSubmitError(null);
      
      await api.post("/payments/plans/", JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" },
        auth: true,
      });

      setSuccess(true);

      setTimeout(() => {
        router.push("/paiements");
      }, 1500);
    } catch (err: any) {
      console.error("Erreur lors de l'enregistrement:", err);
      setSubmitError(err.message || "Impossible d'enregistrer le plan de paiement");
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

  const setToday = () => {
    const today = new Date().toISOString().split("T")[0];
    setFormData({ ...formData, startDate: today });
  };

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
              Plan créé avec succès !
            </h2>
            <p className="text-slate-600">
              Redirection en cours...
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 p-8">
        {/* Header */}
        <div className="max-w-4xl mx-auto mb-8">
          <Link
            href="/paiements"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-6 transition-colors group"
          >
            <div className="p-2 rounded-lg group-hover:bg-blue-100 transition-colors">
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

          <div className="bg-white rounded-2xl shadow-xl p-8 border border-blue-100">
            <div className="flex items-center gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-5 rounded-2xl shadow-lg">
                <Calendar size={40} className="text-white" />
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-slate-900 mb-2">
                  Nouveau plan de paiement
                </h1>
                <p className="text-slate-600 text-lg">
                  Créez un plan de paiement récurrent pour un parent
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
              {/* Parent & Child Information */}
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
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
                      >
                        <option value="">Sélectionner un parent</option>
                        {parents.map((parent) => (
                          <option key={parent.id} value={parent.id}>
                            {parent.prenom} {parent.nom}
                          </option>
                        ))}
                      </select>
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
                        disabled={!formData.parentId}
                      >
                        <option value="">Sélectionner un enfant</option>
                        {filteredEnfants.map((enfant) => (
                          <option key={enfant.id} value={enfant.id}>
                            {enfant.prenom} {enfant.nom}
                          </option>
                        ))}
                      </select>
                      {formData.parentId && (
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

              {/* Plan Details */}
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>💰</span> Détails du plan
                </h2>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Monthly Amount */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Montant mensuel *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.monthlyAmount}
                      onChange={(e) =>
                        setFormData({ ...formData, monthlyAmount: e.target.value })
                      }
                      className={getInputClass("monthlyAmount")}
                      placeholder="0.00"
                    />
                    {errors.monthlyAmount && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.monthlyAmount}
                      </p>
                    )}
                  </div>

                  {/* Frequency */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Fréquence *
                    </label>
                    <select
                      value={formData.frequency}
                      onChange={(e) =>
                        setFormData({ ...formData, frequency: e.target.value })
                      }
                      className={getInputClass("frequency")}
                    >
                      <option value="Monthly">Mensuel</option>
                      <option value="Quarterly">Trimestriel</option>
                      <option value="Yearly">Annuel</option>
                    </select>
                  </div>
                </div>

                {/* Active Checkbox */}
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    id="active"
                    checked={formData.active}
                    onChange={(e) =>
                      setFormData({ ...formData, active: e.target.checked })
                    }
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <label htmlFor="active" className="text-sm font-semibold text-slate-800">
                    Plan actif
                  </label>
                </div>
              </div>

              {/* Dates */}
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>📅</span> Dates
                </h2>
              </div>

              <div className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Start Date */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Date de début *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) =>
                          setFormData({ ...formData, startDate: e.target.value })
                        }
                        className={getInputClass("startDate")}
                      />
                      <button
                        type="button"
                        onClick={setToday}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
                      >
                        Aujourd'hui
                      </button>
                    </div>
                    {errors.startDate && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.startDate}
                      </p>
                    )}
                  </div>

                  {/* End Date */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Date de fin
                    </label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) =>
                        setFormData({ ...formData, endDate: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="bg-gradient-to-r from-slate-500 to-slate-600 p-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                  <span>📝</span> Informations supplémentaires
                </h2>
              </div>

              <div className="p-8">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={4}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all text-slate-900 resize-none"
                    placeholder="Notes ou détails supplémentaires..."
                  />
                </div>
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
                    className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle2 size={20} />
                    {saving ? "Enregistrement..." : "Créer le plan"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
