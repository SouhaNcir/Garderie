"use client";

import { useState } from "react";
import MainLayout from "@/components/ui/MainLayout";
import Stepper from "@/components/enrollement/stepper";
import StepHealth from "@/components/enrollement/StepHealth";
import StepGuardians from "@/components/enrollement/StepGuardians";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/utils/api";

interface HealthData {
  dietaryRequirement: string;
  specificDietaryInstructions: string;
  allergyAlert: boolean;
  primaryTrigger: string;
  severityLevel: string;
  reactionSymptoms: string;
  emergencyActionPlan: string;
  chronicConditions: string;
  medications: string;
  pediatricianName: string;
  clinicName: string;
  emergencyPhone: string;
}

interface EmergencyContact {
  id: string;
  nom: string;
  role: string;
  telephone: string;
}

interface FormData {
  prenom: string;
  deuxiemePrenom: string;
  nom: string;
  dateNaissance: string;
  sexe: string;
  photo?: File;
  photoPreview?: string;
  groupe: string;
  preferredStartDate: string;
  allergies: string;
  maladiesChroniques: string;
  traitementsCours: string;
  contactMedical: string;
  roleResponsable: string;
  groupeSanguin: string;
  parentId: string;
  nomParent: string;
  telephone: string;
  email: string;
  documents: File[];
  health?: HealthData;
  emergencyContacts?: EmergencyContact[];
}

interface FormErrors {
  [key: string]: string;
}

export default function NouveauEnfantPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState<FormData>({
    prenom: "",
    deuxiemePrenom: "",
    nom: "",
    dateNaissance: "",
    sexe: "",
    photo: undefined,
    photoPreview: "",
    groupe: "",
    preferredStartDate: "",
    allergies: "",
    maladiesChroniques: "",
    traitementsCours: "",
    contactMedical: "",
    roleResponsable: "",
    groupeSanguin: "",
    parentId: "",
    nomParent: "",
    telephone: "",
    email: "",
    documents: [],
    emergencyContacts: [],
  });

  const requiredFields: { [key: number]: string[] } = {
    1: ["prenom", "nom", "dateNaissance", "sexe"],
    2: [],
    3: ["nomParent", "telephone", "parentId"],
    4: [],
  };

  const validateStep = (step: number): boolean => {
    const fields = requiredFields[step];
    const newErrors: FormErrors = {};

    fields.forEach((field) => {
      if (!formData[field as keyof FormData]) {
        newErrors[field] = "Ce champ est obligatoire";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      if (currentStep < 4) {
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

    // Le backend attend un parent existant (champ parent = id).
    if (!formData.parentId) {
      setErrors({ parentId: "Sélectionnez un parent (id requis)" });
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      const health = formData.health;
      const mapTrigger = (t?: string) => {
        switch (t) {
          case "peanuts":
          case "treenuts":
            return { trigger: "peanuts", other_trigger: undefined };
          case "dairy":
            return { trigger: "milk", other_trigger: undefined };
          case "shellfish":
          case "fish":
            return { trigger: "seafood", other_trigger: undefined };
          case "eggs":
            return { trigger: "eggs", other_trigger: undefined };
          case "other":
            return { trigger: "other", other_trigger: "Autre allergène" };
          default:
            return { trigger: "other", other_trigger: "Autre allergène" };
        }
      };

      const mapSeverity = (s?: string) => {
        if (s === "Moderate") return "moderate";
        if (s === "Severe / Anaphylaxis") return "severe";
        return "mild";
      };

      const hasAllergies = Boolean(health?.allergyAlert);
      const mappedTrigger = mapTrigger(health?.primaryTrigger);
      const allergiesPayload = hasAllergies
        ? [
            {
              trigger: mappedTrigger.trigger,
              other_trigger: mappedTrigger.other_trigger,
              severity: mapSeverity(health?.severityLevel),
              reaction_symptoms:
                health?.reactionSymptoms || "Symptômes non précisés par le parent",
              emergency_action_plan:
                health?.emergencyActionPlan ||
                "Suivre le plan d'urgence fourni par les parents",
            },
          ]
        : [];

      // Le backend accepte désormais JSON (JSONParser ajouté). On envoie en application/json
      const payload = {
        first_name: formData.prenom,
        last_name: formData.nom,
        birth_date: formData.dateNaissance,
        gender: formData.sexe as "M" | "F",
        parent: parseInt(formData.parentId, 10),
        group: formData.groupe,
        chronic_conditions: health?.chronicConditions || formData.maladiesChroniques,
        medical_notes: formData.traitementsCours,
        has_allergies: hasAllergies,
        allergies: allergiesPayload,
        emergency_contacts: (formData.emergencyContacts || []).map((c) => ({
          full_name: c.nom,
          // Normaliser le rôle pour matcher les choix du backend
          role: ["Mother", "Father", "Guardian", "Pediatrician", "Other"].includes(c.role)
            ? c.role
            : "Other",
          phone: c.telephone,
        })),
        pediatrician_name: health?.pediatricianName,
        pediatrician_clinic: health?.clinicName,
        pediatrician_phone: health?.emergencyPhone,
      };

      await api.post("/children/", JSON.stringify(payload), {
        auth: true,
        headers: { "Content-Type": "application/json" },
      });

      setCurrentStep(5);
      setTimeout(() => {
        router.push("/enfants");
      }, 2000);
    } catch (err: any) {
      setSubmitError(err.message || "Enregistrement impossible");
    } finally {
      setSubmitting(false);
    }
  };

  const isFieldRequired = (fieldName: string): boolean => {
    return requiredFields[currentStep]?.includes(fieldName) || false;
  };

  const isFieldValid = (fieldName: string): boolean => {
    if (!isFieldRequired(fieldName)) return true;
    return !errors[fieldName] && !!formData[fieldName as keyof FormData];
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

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/enfants"
            className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900 mb-6 transition font-medium"
          >
            <ArrowLeft size={20} />
            Retour aux enfants
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            Inscrire un nouvel enfant
          </h1>
          <p className="text-lg text-slate-700">
            Complétez les informations en 4 étapes simples
          </p>
        </div>

        {/* Success Screen */}
        {currentStep === 5 ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-12 text-center">
              <div className="mb-8 flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-600 rounded-full animate-pulse opacity-25" />
                  <CheckCircle2 size={80} className="text-emerald-600 relative" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">
                Inscription réussie !
              </h2>
              <p className="text-slate-700 mb-8 text-lg">
                L'enfant <span className="font-semibold text-slate-900">{formData.prenom} {formData.nom}</span> a été ajouté avec succès à votre garderie.
              </p>
              <div className="inline-block bg-emerald-50 px-6 py-3 rounded-lg border border-emerald-200">
                <p className="text-sm text-emerald-700 font-medium">
                  Redirection en cours...
                </p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Top Stepper */}
            <div className="mb-8">
              <Stepper step={currentStep} />
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Form */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                  <div className="p-8 md:p-12">
                  {/* Step 1: Information de l'enfant */}
                  {currentStep === 1 && (
                    <div>
                      <div className="mb-8 pb-8 border-b border-slate-200">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                          <span className="text-3xl">👶</span> Informations de l'enfant
                        </h2>
                        <p className="text-slate-700 mt-2 font-medium">
                          Veuillez remplir les informations personnelles de l'enfant
                        </p>
                      </div>

                      <div className="space-y-6">
                        {/* Prénoms and Nom */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Prénom
                              {isFieldRequired("prenom") && (
                                <span className="text-red-600 ml-1">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              value={formData.prenom}
                              onChange={(e) => {
                                setFormData({
                                  ...formData,
                                  prenom: e.target.value,
                                });
                                if (errors.prenom && e.target.value) {
                                  setErrors({
                                    ...errors,
                                    prenom: "",
                                  });
                                }
                              }}
                              className={getInputClass("prenom")}
                              placeholder="Jean"
                            />
                            {errors.prenom && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.prenom}
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              2ème Prénom
                            </label>
                            <input
                              type="text"
                              value={formData.deuxiemePrenom}
                              onChange={(e) =>
                                setFormData({
                                  ...formData,
                                  deuxiemePrenom: e.target.value,
                                })
                              }
                              className={getInputClass("deuxiemePrenom")}
                              placeholder="(Optionnel)"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Nom
                              {isFieldRequired("nom") && (
                                <span className="text-red-600 ml-1">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              value={formData.nom}
                              onChange={(e) => {
                                setFormData({
                                  ...formData,
                                  nom: e.target.value,
                                });
                                if (errors.nom && e.target.value) {
                                  setErrors({
                                    ...errors,
                                    nom: "",
                                  });
                                }
                              }}
                              className={getInputClass("nom")}
                              placeholder="Dupont"
                            />
                            {errors.nom && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.nom}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Date de naissance and Sexe */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Date de naissance
                              {isFieldRequired("dateNaissance") && (
                                <span className="text-red-600 ml-1">*</span>
                              )}
                            </label>
                            <input
                              type="date"
                              value={formData.dateNaissance}
                              onChange={(e) => {
                                setFormData({
                                  ...formData,
                                  dateNaissance: e.target.value,
                                });
                                if (errors.dateNaissance && e.target.value) {
                                  setErrors({
                                    ...errors,
                                    dateNaissance: "",
                                  });
                                }
                              }}
                              className={getInputClass("dateNaissance")}
                            />
                            {errors.dateNaissance && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.dateNaissance}
                              </div>
                            )}
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Sexe
                              {isFieldRequired("sexe") && (
                                <span className="text-red-600 ml-1">*</span>
                              )}
                            </label>
                            <select
                              value={formData.sexe}
                              onChange={(e) => {
                                setFormData({
                                  ...formData,
                                  sexe: e.target.value,
                                });
                                if (errors.sexe && e.target.value) {
                                  setErrors({
                                    ...errors,
                                    sexe: "",
                                  });
                                }
                              }}
                              className={getInputClass("sexe")}
                            >
                              <option value="">Sélectionner</option>
                              <option value="M">Garçon</option>
                              <option value="F">Fille</option>
                            </select>
                            {errors.sexe && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.sexe}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Photo Upload */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-2">
                            Photo de l'enfant
                          </label>
                          <div className="flex gap-4">
                            <div className="flex-1">
                              <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-emerald-400 transition cursor-pointer">
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      const reader = new FileReader();
                                      reader.onloadend = () => {
                                        setFormData({
                                          ...formData,
                                          photo: file,
                                          photoPreview: reader.result as string,
                                        });
                                      };
                                      reader.readAsDataURL(file);
                                    }
                                  }}
                                  className="hidden"
                                  id="photoUpload"
                                />
                                <label htmlFor="photoUpload" className="cursor-pointer">
                                  <div className="text-3xl mb-2">📷</div>
                                  <p className="text-sm font-semibold text-slate-700">
                                    Cliquez pour uploader
                                  </p>
                                  <p className="text-xs text-slate-500 mt-1">
                                    PNG, JPG (Max 5MB)
                                  </p>
                                </label>
                              </div>
                            </div>
                            {formData.photoPreview && (
                              <div className="w-24 h-24 rounded-lg overflow-hidden border-2 border-emerald-200">
                                <img
                                  src={formData.photoPreview}
                                  alt="Aperçu"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Groupe */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-2">
                            Groupe/Classe
                          </label>
                          <select
                            value={formData.groupe}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                groupe: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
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
                        </div>

                        {/* Preferred Start Date */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-2">
                            Date de début préférée
                          </label>
                          <input
                            type="date"
                            value={formData.preferredStartDate}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                preferredStartDate: e.target.value,
                              })
                            }
                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
                            min={new Date().toISOString().split('T')[0]}
                          />
                        </div>
                      </div>

                      <div className="flex justify-end mt-8 gap-4 pt-8 border-t border-slate-200">
                        <button
                          onClick={handleNext}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md flex items-center gap-2"
                        >
                          Continuer →
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Informations de santé */}
                  {currentStep === 2 && (
                    <div>
                      <div className="mb-8 pb-8 border-b border-slate-200">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                          <span className="text-3xl">⚕️</span> Health & Safety Information
                        </h2>
                        <p className="text-slate-700 mt-2 font-medium">
                          Your child's safety is our priority. Please provide comprehensive medical information.
                        </p>
                      </div>

                      <StepHealth 
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                      />
                    </div>
                  )}

                  {/* Step 3: Responsables légaux */}
                  {currentStep === 3 && (
                    <div>
                      <div className="mb-8 pb-8 border-b border-slate-200">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                          <span className="text-3xl">👨‍👩‍👧</span> Responsables légaux
                        </h2>
                        <p className="text-slate-700 mt-2 font-medium">
                          Sélectionnez un parent existant ou ajoutez un nouveau responsable
                        </p>
                      </div>

                      <StepGuardians 
                        formData={formData}
                        setFormData={setFormData}
                        onNext={handleNext}
                        onBack={handleBack}
                      />
                    </div>
                  )}

                  {/* Step 4: Documents */}
                  {currentStep === 4 && (
                    <div>
                      <div className="mb-8 pb-8 border-b border-slate-200">
                        <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                          <span className="text-3xl">📄</span> Documents requis
                        </h2>
                        <p className="text-slate-700 mt-2 font-medium">
                          Téléchargez les documents nécessaires pour l'inscription
                        </p>
                      </div>

                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-8 flex items-start gap-3">
                        <span className="text-2xl">ℹ️</span>
                        <div>
                          <p className="text-sm font-semibold text-blue-900 mb-1">
                            Documents demandés
                          </p>
                          <p className="text-sm text-blue-800">
                            Certificat de naissance, carnet de vaccination, assurance maladie
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        {/* Certificat de naissance */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-3">
                            Certificat de naissance / Pièce d'identité
                          </label>
                          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-emerald-400 transition cursor-pointer">
                            <input
                              type="file"
                              onChange={(e) => {
                                const files = e.target.files;
                                if (files) {
                                  setFormData({
                                    ...formData,
                                    documents: [...formData.documents, files[0]],
                                  });
                                }
                              }}
                              className="hidden"
                              id="doc1"
                            />
                            <label htmlFor="doc1" className="cursor-pointer">
                              <div className="text-3xl mb-2">📄</div>
                              <p className="text-sm font-semibold text-slate-700">
                                Cliquez pour uploader
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                PDF, PNG ou JPG (Max 10MB)
                              </p>
                            </label>
                          </div>
                        </div>

                        {/* Carnet de vaccination */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-3">
                            Carnet de vaccination
                          </label>
                          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-emerald-400 transition cursor-pointer">
                            <input
                              type="file"
                              onChange={(e) => {
                                const files = e.target.files;
                                if (files) {
                                  setFormData({
                                    ...formData,
                                    documents: [...formData.documents, files[0]],
                                  });
                                }
                              }}
                              className="hidden"
                              id="doc2"
                            />
                            <label htmlFor="doc2" className="cursor-pointer">
                              <div className="text-3xl mb-2">💉</div>
                              <p className="text-sm font-semibold text-slate-700">
                                Cliquez pour uploader
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                PDF, PNG ou JPG (Max 10MB)
                              </p>
                            </label>
                          </div>
                        </div>

                        {/* Assurance maladie */}
                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-3">
                            Assurance maladie
                          </label>
                          <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-emerald-400 transition cursor-pointer">
                            <input
                              type="file"
                              onChange={(e) => {
                                const files = e.target.files;
                                if (files) {
                                  setFormData({
                                    ...formData,
                                    documents: [...formData.documents, files[0]],
                                  });
                                }
                              }}
                              className="hidden"
                              id="doc3"
                            />
                            <label htmlFor="doc3" className="cursor-pointer">
                              <div className="text-3xl mb-2">🏥</div>
                              <p className="text-sm font-semibold text-slate-700">
                                Cliquez pour uploader
                              </p>
                              <p className="text-xs text-slate-500 mt-1">
                                PDF, PNG ou JPG (Max 10MB)
                              </p>
                            </label>
                          </div>
                        </div>
                      </div>

                      <div className="flex justify-between mt-8 gap-4 pt-8 border-t border-slate-200">
                        <button
                          onClick={handleBack}
                          className="px-8 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-semibold"
                        >
                          ← Retour
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={submitting}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md flex items-center gap-2"
                        >
                          {submitting ? "Enregistrement..." : "✓ Terminer l'inscription"}
                        </button>
                      </div>
                      {submitError && (
                        <p className="text-red-600 text-sm mt-3">{submitError}</p>
                      )}
                    </div>
                  )}
                </div>
              </div>
              </div>

              {/* Right Column: Progress Sidebar */}
              <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-4">
                  {/* Progress Card */}
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                    <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                      <span>📊</span> Progression de l'inscription
                    </h3>
                    
                    {/* Circular Progress */}
                    <div className="flex justify-center mb-6">
                      <div className="relative w-32 h-32">
                        <svg className="transform -rotate-90 w-32 h-32">
                          <circle
                            cx="64"
                            cy="64"
                            r="60"
                            stroke="#e2e8f0"
                            strokeWidth="8"
                            fill="none"
                          />
                          <circle
                            cx="64"
                            cy="64"
                            r="60"
                            stroke="#10b981"
                            strokeWidth="8"
                            fill="none"
                            strokeDasharray={`${(currentStep / 4) * 377} 377`}
                            className="transition-all duration-500"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="text-center">
                            <p className="text-3xl font-bold text-emerald-600">
                              {Math.round((currentStep / 4) * 100)}%
                            </p>
                            <p className="text-xs text-slate-700 mt-1 font-medium">
                              Complété
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700 text-center font-medium">
                      {currentStep} sur 4 sections complétées
                    </p>
                  </div>

                  {/* Steps List */}
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide mb-4">
                      Étapes
                    </h3>
                    {[
                      { num: 1, label: "Infos enfant", icon: "👶" },
                      { num: 2, label: "Santé", icon: "⚕️" },
                      { num: 3, label: "Responsables", icon: "👨‍👩‍👧" },
                      { num: 4, label: "Documents", icon: "📄" },
                    ].map((step) => (
                      <div
                        key={step.num}
                        className={`flex items-center gap-3 p-3 rounded-lg transition ${
                          currentStep === step.num
                            ? "bg-emerald-50 border border-emerald-200"
                            : currentStep > step.num
                            ? "bg-emerald-50"
                            : "bg-slate-50"
                        }`}
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm flex-shrink-0 ${
                            currentStep > step.num
                              ? "bg-emerald-600 text-white"
                              : currentStep === step.num
                              ? "bg-emerald-500 text-white ring-2 ring-emerald-200"
                              : "bg-slate-300 text-slate-600"
                          }`}
                        >
                          {currentStep > step.num ? "✓" : step.num}
                        </div>
                        <div className="flex-1">
                          <p
                            className={`text-sm font-semibold ${
                              currentStep === step.num
                                ? "text-emerald-700"
                                : "text-slate-800"
                            }`}
                          >
                            {step.label}
                          </p>
                          <p className="text-xs text-slate-500">
                            {step.icon}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Support Card */}
                  <div className="bg-slate-900 rounded-2xl shadow-lg p-6 text-white">
                    <h4 className="font-bold mb-2">Besoin d'aide ?</h4>
                    <p className="text-sm text-slate-300 mb-4">
                      Notre équipe d'assistance est disponible du lundi au vendredi, de 8h à 17h.
                    </p>
                    <button className="w-full bg-white text-slate-900 py-2 rounded-lg font-semibold hover:bg-slate-100 transition">
                      Contacter le support
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}
