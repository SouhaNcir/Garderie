"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import Stepper from "@/components/enrollement/stepper";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface FormData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  numCIN: string;
  passport: string;
  rue: string;
  ville: string;
  province: string;
  codePostal: string;
  cvFile?: File;
  cvPreview?: string;
  poste: string;
  groupe: string;
  dateEmbauche: string;
  tauxHoraire: string;
  certificatFile?: File;
  certificatPreview?: string;
  login: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  [key: string]: string;
}

// Mapping des rôles français vers anglais pour l'API
const roleToBackend: { [key: string]: string } = {
  "Éducateur": "educator",
  "Directeur": "director",
  "Aide-éducateur": "assistant",
  "Infirmier": "nurse",
  "Gestionnaire": "manager",
};

// Mapping inverse pour afficher les rôles en français
const roleToFrench: { [key: string]: string } = {
  "educator": "Éducateur",
  "director": "Directeur",
  "assistant": "Aide-éducateur",
  "nurse": "Infirmier",
  "manager": "Gestionnaire",
};

export default function ModifierStaffPage() {
  const router = useRouter();
  const params = useParams();
  // Gérer le cas où params.id peut être un tableau
  const rawId = params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  
  console.log("ID reçu de l'URL:", id, "Type:", typeof id, "Raw:", rawId);
  
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    numCIN: "",
    passport: "",
    rue: "",
    ville: "",
    province: "",
    codePostal: "",
    cvFile: undefined,
    cvPreview: "",
    poste: "",
    groupe: "",
    dateEmbauche: "",
    tauxHoraire: "",
    certificatFile: undefined,
    certificatPreview: "",
    login: "",
    password: "",
    confirmPassword: "",
  });

  // Charger les données du staff depuis l'API
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setSubmitError(null);
        const data = await api.get<any>(`/staff/${id}/`);
        setFormData({
          nom: data.last_name || "",
          prenom: data.first_name || "",
          email: data.email || "",
          telephone: data.phone_number || "",
          numCIN: data.cin_card || "",
          passport: data.passport_number || "",
          rue: data.street_address || "",
          ville: data.city || "",
          province: data.state || "",
          codePostal: data.postal_code || "",
          cvPreview: "",
          poste: roleToFrench[data.role] || data.role || "",
          groupe: Array.isArray(data.groups) && data.groups.length ? data.groups.map((g: any) => g.name).join(", ") : "",
          dateEmbauche: data.hire_date || "",
          tauxHoraire: data.monthly_salary || "",
          certificatPreview: "",
          login: data.user || "",
          password: "",
          confirmPassword: "",
        });
      } catch (err: any) {
        setSubmitError(err.message || "Chargement impossible");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const requiredFields: { [key: number]: string[] } = {
    1: ["nom", "prenom", "email", "telephone", "numCIN", "rue", "ville"],
    2: ["poste", "dateEmbauche", "tauxHoraire"],
    3: [],
  };

  const validateStep = (step: number): boolean => {
    const fields = requiredFields[step];
    const newErrors: FormErrors = {};

    fields.forEach((field) => {
      if (!formData[field as keyof FormData]) {
        newErrors[field] = "Ce champ est obligatoire";
      }
    });

    // Groupe requis uniquement pour les éducateurs
    if (step === 2 && formData.poste === "Éducateur" && !formData.groupe) {
      newErrors.groupe = "Le groupe est obligatoire pour un éducateur";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1);
        setErrors({});
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
    }
  };

  const handleSubmit = async () => {
    if (!validateStep(currentStep)) return;

    const payload = {
      last_name: formData.nom,
      first_name: formData.prenom,
      email: formData.email,
      phone_number: formData.telephone,
      cin_card: formData.numCIN,
      passport_number: formData.passport,
      street_address: formData.rue,
      city: formData.ville,
      state: formData.province,
      postal_code: formData.codePostal,
      role: roleToBackend[formData.poste] || "educator",
      monthly_salary: formData.tauxHoraire ? Number(formData.tauxHoraire) : undefined,
      hire_date: formData.dateEmbauche,
      is_active: true,
    };

    try {
      setSaving(true);
      setSubmitError(null);
      await api.put(`/staff/${id}/`, JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" },
        auth: true,
      });
      setCurrentStep(4);
      setTimeout(() => {
        router.push("/staff");
      }, 1500);
    } catch (err: any) {
      setSubmitError(err.message || "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  const isFieldRequired = (fieldName: string): boolean => {
    return requiredFields[currentStep]?.includes(fieldName) || false;
  };

  const getInputClass = (fieldName: string): string => {
    const baseClass =
      "w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900";
    if (!isFieldRequired(fieldName))
      return `${baseClass} border-slate-300 focus:ring-emerald-500`;

    if (errors[fieldName]) {
      return `${baseClass} border-red-500 focus:ring-red-500 bg-red-50`;
    }

    if (formData[fieldName as keyof FormData]) {
      return `${baseClass} border-emerald-500 focus:ring-emerald-500 bg-emerald-50`;
    }

    return `${baseClass} border-slate-300 focus:ring-emerald-500`;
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

  const steps = [
    { number: 1, label: "Infos personnelles", icon: "👤" },
    { number: 2, label: "Emploi", icon: "💼" },
    { number: 3, label: "Accès", icon: "🔐" },
  ];

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/staff"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">Modifier un membre du staff</h1>
            <p className="text-slate-600 mt-2">Modifiez les informations du personnel</p>
          </div>
        </div>

        {submitError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 flex items-start gap-2">
            <AlertCircle className="mt-0.5" size={18} />
            <div>
              <p className="font-semibold">Enregistrement impossible</p>
              <p className="text-sm">{submitError}</p>
            </div>
          </div>
        )}

        <div className="max-w-5xl mx-auto">
          {/* Form */}
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
              {/* Step 1: Personal Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    📋 Informations Personnelles
                  </h2>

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
                      Email *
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
                    {errors.email && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.email}
                      </p>
                    )}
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

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Numéro CIN *
                      </label>
                      <input
                        type="text"
                        value={formData.numCIN}
                        onChange={(e) =>
                          setFormData({ ...formData, numCIN: e.target.value })
                        }
                        className={getInputClass("numCIN")}
                        placeholder="Numéro CIN"
                      />
                      {errors.numCIN && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.numCIN}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Passeport
                      </label>
                      <input
                        type="text"
                        value={formData.passport}
                        onChange={(e) =>
                          setFormData({ ...formData, passport: e.target.value })
                        }
                        className={getInputClass("passport")}
                        placeholder="Numéro passeport"
                      />
                    </div>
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
                          Rue *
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
                        {errors.rue && (
                          <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                            <AlertCircle size={16} /> {errors.rue}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        {/* Ville */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-2">
                            Ville *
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
                          {errors.ville && (
                            <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                              <AlertCircle size={16} /> {errors.ville}
                            </p>
                          )}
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
                </div>
              )}

              {/* Step 2: Employment Details */}
              {currentStep === 2 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    💼 Détails d'emploi
                  </h2>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Poste *
                      </label>
                      <select
                        value={formData.poste}
                        onChange={(e) =>
                          setFormData({ ...formData, poste: e.target.value })
                        }
                        className={getInputClass("poste")}
                      >
                        <option value="">Sélectionner un poste</option>
                        <option value="Éducateur">Éducateur</option>
                        <option value="Directeur">Directeur</option>
                        <option value="Aide-éducateur">Aide-éducateur</option>
                        <option value="Infirmier">Infirmier</option>
                        <option value="Gestionnaire">Gestionnaire</option>
                      </select>
                      {errors.poste && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.poste}
                        </p>
                      )}
                    </div>
                    {formData.poste === "Éducateur" && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Groupe d'éducateurs *
                      </label>
                      <select
                        value={formData.groupe}
                        onChange={(e) =>
                          setFormData({ ...formData, groupe: e.target.value })
                        }
                        className={getInputClass("groupe")}
                      >
                        <option value="">Sélectionner un groupe</option>
                        <optgroup label="Avant l'école">
                          <option value="Bébés">Bébés (0-18 mois)</option>
                          <option value="Petits">Petits (18-36 mois)</option>
                          <option value="Moyens">Moyens (3-4 ans)</option>
                          <option value="Grands">Grands (4-6 ans)</option>
                        </optgroup>
                        <optgroup label="Enfants d'école">
                          <option value="1er">Groupe 1</option>
                          <option value="2eme">Groupe 2</option>
                          <option value="3eme">Groupe 3</option>
                          <option value="4eme">Groupe 4</option>
                          <option value="5eme">Groupe 5</option>
                          <option value="6eme">Groupe 6</option>
                        </optgroup>
                      </select>
                      {errors.groupe && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.groupe}
                        </p>
                      )}
                    </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Date d'embauche *
                      </label>
                      <input
                        type="date"
                        value={formData.dateEmbauche}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            dateEmbauche: e.target.value,
                          })
                        }
                        className={getInputClass("dateEmbauche")}
                      />
                      {errors.dateEmbauche && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.dateEmbauche}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Taux horaire *
                      </label>
                      <input
                        type="number"
                        value={formData.tauxHoraire}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            tauxHoraire: e.target.value,
                          })
                        }
                        className={getInputClass("tauxHoraire")}
                        placeholder="Taux horaire"
                        step="0.01"
                      />
                      {errors.tauxHoraire && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.tauxHoraire}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Login & Security */}
              {currentStep === 3 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900">
                    🔐 Identifiants d'accès
                  </h2>

                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Login *
                    </label>
                    <input
                      type="text"
                      value={formData.login}
                      onChange={(e) =>
                        setFormData({ ...formData, login: e.target.value })
                      }
                      className={getInputClass("login")}
                      placeholder="Nom d'utilisateur"
                    />
                    {errors.login && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.login}
                      </p>
                    )}
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800 text-sm">
                      💡 Laisser le mot de passe vide pour garder le mot de passe existant
                    </p>
                  </div>
                </div>
              )}

              {/* Success Step */}
              {currentStep === 4 && (
                <div className="text-center py-12">
                  <CheckCircle2 size={64} className="mx-auto text-emerald-500 mb-4" />
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Modification réussie!
                  </h2>
                  <p className="text-slate-600">
                    Les modifications ont été enregistrées avec succès.
                  </p>
                </div>
              )}

              {/* Navigation Buttons */}
              {currentStep < 4 && (
                <div className="flex gap-4 mt-8 pt-6 border-t border-slate-200">
                  <button
                    onClick={handleBack}
                    disabled={currentStep === 1 || saving}
                    className="px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Précédent
                  </button>
                  {currentStep < 3 ? (
                    <button
                      onClick={handleNext}
                      disabled={saving}
                      className="ml-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? "Enregistrement..." : "Suivant"}
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={saving}
                      className="ml-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {saving ? "Enregistrement..." : "Enregistrer les modifications"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
    </MainLayout>
  );
}
