"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface FormData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  rue: string;
  ville: string;
  province: string;
  codePostal: string;
  enfant: string;
  enfantsSelectionnes: string[];
}

interface FormErrors {
  [key: string]: string;
}

export default function NouveauParentPage() {
  const router = useRouter();
  const [errors, setErrors] = useState<FormErrors>({});
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    rue: "",
    ville: "",
    province: "",
    codePostal: "",
    enfant: "",
    enfantsSelectionnes: [],
  });
  const [childrenOptions, setChildrenOptions] = useState<{ id: string; label: string; parent?: number | null }[]>([]);
  const [loadingChildren, setLoadingChildren] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.nom) newErrors.nom = "Le nom est obligatoire";
    if (!formData.prenom) newErrors.prenom = "Le prénom est obligatoire";
    if (!formData.telephone) newErrors.telephone = "Le téléphone est obligatoire";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Charger la liste des enfants pour permettre la sélection
  useEffect(() => {
    (async () => {
      try {
        setLoadingChildren(true);
        const data = await api.get<any>("/children/");
        const list = Array.isArray(data) ? data : data?.results || [];
        setChildrenOptions(
          list.map((c: any) => ({
            id: String(c.id),
            label: `${c.first_name || ""} ${c.last_name || ""}`.trim() || `Enfant ${c.id}`,
            parent: c.parent || c.parent_id || null,
          }))
        );
      } catch (err) {
        // silencieux, on n'empêche pas la création du parent
      } finally {
        setLoadingChildren(false);
      }
    })();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      try {
        const createdParent = await api.post<any>("/parents/", JSON.stringify({
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone_number: formData.telephone,
          address: [formData.rue, formData.ville, formData.province, formData.codePostal].filter(Boolean).join(", "),
        }), {
          headers: { "Content-Type": "application/json" },
          auth: true,
        });

        // Si des enfants sont sélectionnés, les rattacher à ce parent
        try {
          const parentId = createdParent?.id as number | undefined;
          if (parentId && formData.enfantsSelectionnes.length > 0) {
            await Promise.all(
              formData.enfantsSelectionnes.map((childId) =>
                api.patch(
                  `/children/${childId}/`,
                  JSON.stringify({ parent: parentId }),
                  { headers: { "Content-Type": "application/json" }, auth: true }
                )
              )
            );
          }
        } catch (patchErr) {
          // Ne bloque pas la création du parent; message d'avertissement léger
          setErrors((prev) => ({ ...prev, api: "Parent créé, mais l'association des enfants a échoué." }));
        }
        setSuccess(true);
        setTimeout(() => {
          router.push("/parents");
        }, 2000);
      } catch (err: any) {
        setErrors({ api: err.message || "Création impossible" });
      }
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

  if (success) {
    return (
      <MainLayout>
        <div className="p-8 flex items-center justify-center min-h-screen">
          <div className="text-center">
            <CheckCircle2 size={64} className="mx-auto text-emerald-500 mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              Parent ajouté avec succès!
            </h2>
            <p className="text-slate-600">
              Le parent a été enregistré avec succès.
            </p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/parents"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Ajouter un parent
            </h1>
            <p className="text-slate-600 mt-2">
              Ajoutez un nouveau parent ou tuteur légal
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="max-w-3xl mx-auto">
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                👤 Informations du parent
              </h2>

              {errors.api && (
                <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
                  {errors.api}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Prénom *
                  </label>
                  <input
                    type="text"
                    value={formData.prenom}
                    onChange={(e) =>
                      setFormData({ ...formData, prenom: e.target.value })
                    }
                    className={getInputClass("prenom")}
                    placeholder="Prénom"
                  />
                  {errors.prenom && (
                    <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle size={16} /> {errors.prenom}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                    Nom *
                  </label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) =>
                      setFormData({ ...formData, nom: e.target.value })
                    }
                    className={getInputClass("nom")}
                    placeholder="Nom"
                  />
                  {errors.nom && (
                    <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle size={16} /> {errors.nom}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className={getInputClass("email")}
                  placeholder="email@example.com"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-2">
                  Téléphone *
                </label>
                <input
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) =>
                    setFormData({ ...formData, telephone: e.target.value })
                  }
                  className={getInputClass("telephone")}
                  placeholder="Numéro de téléphone"
                />
                {errors.telephone && (
                  <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                    <AlertCircle size={16} /> {errors.telephone}
                  </p>
                )}
              </div>

              {/* Adresse résidentielle */}
              <div className="pt-4">
                <div className="flex items-center gap-2 mb-4">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <h3 className="text-lg font-bold text-slate-900">Adresse résidentielle</h3>
                </div>

                <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
                  {/* Rue */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Rue
                    </label>
                    <input
                      type="text"
                      value={formData.rue}
                      onChange={(e) =>
                        setFormData({ ...formData, rue: e.target.value })
                      }
                      className={getInputClass("rue")}
                      placeholder="123 Education Lane"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Ville */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Ville
                      </label>
                      <input
                        type="text"
                        value={formData.ville}
                        onChange={(e) =>
                          setFormData({ ...formData, ville: e.target.value })
                        }
                        className={getInputClass("ville")}
                        placeholder="Springfield"
                      />
                    </div>

                    {/* Province/État */}
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Province/État
                      </label>
                      <input
                        type="text"
                        value={formData.province}
                        onChange={(e) =>
                          setFormData({ ...formData, province: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 bg-white"
                        placeholder="Illinois"
                      />
                    </div>
                  </div>

                  {/* Code postal */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Code postal
                    </label>
                    <input
                      type="text"
                      value={formData.codePostal}
                      onChange={(e) =>
                        setFormData({ ...formData, codePostal: e.target.value })
                      }
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 bg-white"
                      placeholder="62704"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-slate-800">
                    Enfant(s) à lier
                  </label>
                  <Link
                    href="/enfants/nouveau"
                    className="text-emerald-600 text-sm font-semibold hover:underline"
                  >
                    + Ajouter un enfant
                  </Link>
                </div>
                <select
                  multiple
                  value={formData.enfantsSelectionnes}
                  onChange={(e) => {
                    const values = Array.from(e.target.selectedOptions).map((o) => o.value);
                    setFormData({ ...formData, enfantsSelectionnes: values });
                  }}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 min-h-[140px]"
                >
                  {loadingChildren && <option>Chargement...</option>}
                  {!loadingChildren && childrenOptions.length === 0 && (
                    <option>Aucun enfant disponible</option>
                  )}
                  {!loadingChildren &&
                    childrenOptions.map((child) => (
                      <option key={child.id} value={child.id}>
                        {child.label} {child.parent ? "(déjà lié)" : ""}
                      </option>
                    ))}
                </select>
                <p className="text-xs text-slate-500">
                  Vous pouvez sélectionner plusieurs enfants (Ctrl/Cmd+clic). Les enfants déjà liés apparaissent indiqués mais peuvent être rattachés à ce parent.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex gap-4 pt-6 border-t border-slate-200">
                <Link
                  href="/parents"
                  className="px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition text-center"
                >
                  Annuler
                </Link>
                <button
                  type="submit"
                  className="ml-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
                >
                  Ajouter le parent
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
