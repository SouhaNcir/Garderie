"use client";

import { useState, useEffect, useCallback } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { Baby, Plus, Trash2, Edit2, Eye } from "lucide-react";
import Link from "next/link";
import { api, ApiChild } from "@/utils/api";

type ApiAllergy = {
  trigger?: string;
  other_trigger?: string;
  severity?: string;
};

interface UiChild {
  id: number;
  fullName: string;
  birthDate: string;
  parentName?: string | null;
  parentPhone?: string | null;
  group?: string;
  gender: "M" | "F";
  hasAllergies?: boolean;
  allergies?: ApiAllergy[];
}

const triggerLabels: Record<string, string> = {
  peanuts: "Arachides / fruits à coque",
  milk: "Produits laitiers",
  eggs: "Oeufs",
  gluten: "Gluten",
  pollen: "Pollen",
  dust: "Poussière",
  seafood: "Fruits de mer",
  other: "Autre",
};

const severityMeta: Record<string, { label: string; style: string }> = {
  mild: { label: "Légère", style: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  moderate: { label: "Modérée", style: "bg-amber-100 text-amber-800 border-amber-200" },
  severe: { label: "Grave / Anaphylaxie", style: "bg-red-100 text-red-800 border-red-200" },
};

export default function EnfantsPage() {
  const [enfants, setEnfants] = useState<UiChild[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Récupère la liste depuis le backend (remplace le localStorage).
  const fetchChildren = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get<
        (ApiChild & {
          parent_phone?: string;
          has_allergies?: boolean;
          allergies?: ApiAllergy[];
        })[] | {
          results?: (ApiChild & {
            parent_phone?: string;
            has_allergies?: boolean;
            allergies?: ApiAllergy[];
          })[];
        }
      >("/children/");

      const list: (ApiChild & { allergies?: ApiAllergy[]; has_allergies?: boolean; parent_phone?: string })[] = Array.isArray(data)
        ? data
        : data?.results || [];

      if (!Array.isArray(list)) {
        throw new Error("Réponse inattendue de l'API enfants");
      }

      const mapped: UiChild[] = list.map((c: any) => ({
        id: c.id,
        fullName: `${c.first_name} ${c.last_name}`,
        birthDate: c.birth_date,
        parentName: c.parent_name,
        parentPhone: c.parent_phone,
        group: c.group,
        gender: c.gender,
        hasAllergies: c.has_allergies,
        allergies: c.allergies || [],
      }));
      setEnfants(mapped);
    } catch (err: any) {
      setError(err.message || "Impossible de charger les enfants");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const handleDelete = async (id: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet enfant ?")) return;
    try {
      await api.delete(`/children/${id}/`);
      await fetchChildren();
    } catch (err: any) {
      alert(err.message || "Suppression impossible");
    }
  };

  const handleEdit = (id: number) => {
    window.location.href = `/enfants/modifier/${id}`;
  };

  const handlePreview = (id: number) => {
    window.location.href = `/enfants/${id}`;
  };

  const filteredEnfants = enfants.filter((enfant) =>
    enfant.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">Chargement...</div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">👶 Enfants</h1>
            <p className="text-slate-700 font-medium">
              Gérez les enfants inscrits à la garderie
            </p>
          </div>
          <Link
            href="/enfants/nouveau"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={20} />
            Ajouter un enfant
          </Link>
        </div>

        {/* Search Bar */}
        {enfants.length > 0 && (
          <div className="mb-6">
            <input
              type="text"
              placeholder="🔍 Rechercher par nom ou prénom..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900"
            />
          </div>
        )}

        {/* Content */}
        {error ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 text-red-700">
            {error}
          </div>
        ) : enfants.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
            <EmptyState
              icon={<Baby size={64} className="mx-auto" />}
              title="Aucun enfant pour le moment"
              description="Commencez par ajouter les enfants inscrits à votre garderie."
              buttonText="Ajouter un enfant"
              onAddClick={() => (window.location.href = "/enfants/nouveau")}
            />
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Nom & Prénom
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Date de naissance
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Parent
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Téléphone
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Groupe d'étude
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                      Allergies
                    </th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-900">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredEnfants.map((enfant) => (
                    <tr
                      key={enfant.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 text-slate-900 font-medium">
                        {enfant.fullName}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {new Date(enfant.birthDate).toLocaleDateString("fr-FR")}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {enfant.parentName || "-"}
                      </td>
                      <td className="px-6 py-4 text-slate-700">
                        {enfant.parentPhone || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                          {enfant.group || "-"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {enfant.allergies && enfant.allergies.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {enfant.allergies.map((allergy, idx) => {
                              const triggerLabel =
                                triggerLabels[allergy.trigger || ""] || allergy.other_trigger || "Autre";
                              const severity = allergy.severity ? severityMeta[allergy.severity] : undefined;
                              const pillStyle = severity?.style || "bg-emerald-50 text-emerald-800 border-emerald-200";
                              return (
                                <span
                                  key={`${enfant.id}-allergy-${idx}`}
                                  className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border ${pillStyle}`}
                                >
                                  <span>{triggerLabel}</span>
                                  {severity && (
                                    <span className="text-[11px] font-normal opacity-80">• {severity.label}</span>
                                  )}
                                </span>
                              );
                            })}
                          </div>
                        ) : enfant.hasAllergies ? (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-amber-50 text-amber-800 border-amber-200">
                            Allergies déclarées (détails manquants)
                          </span>
                        ) : (
                          <span className="text-slate-500 text-sm italic">Aucune</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handlePreview(enfant.id)}
                            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            title="Aperçu"
                          >
                            <Eye size={18} />
                          </button>
                          <button
                            onClick={() => handleEdit(enfant.id)}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                            title="Modifier"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => handleDelete(enfant.id)}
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

            {/* Results info */}
            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 text-sm text-slate-700">
              Affichage de <span className="font-semibold">{filteredEnfants.length}</span> sur{" "}
              <span className="font-semibold">{enfants.length}</span> enfants
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
