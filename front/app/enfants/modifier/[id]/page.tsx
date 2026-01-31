"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import Stepper from "@/components/enrollement/stepper";
import StepHealth from "@/components/enrollement/StepHealth";
import StepGuardians from "@/components/enrollement/StepGuardians";
import { ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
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

export default function ModifierEnfantPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  
  const [currentStep, setCurrentStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(true);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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

  // Charger les données de l'enfant depuis l'API
  useEffect(() => {
    let active = true;

    const mapTriggerFromApi = (t?: string) => {
      switch (t) {
        case "peanuts":
          return "peanuts";
        case "milk":
          return "dairy";
        case "eggs":
          return "eggs";
        case "seafood":
          return "shellfish";
        case "treenuts":
          return "peanuts";
        default:
          return "other";
      }
    };

    const mapSeverityFromApi = (s?: string) => {
      if (s === "moderate") return "Moderate";
      if (s === "severe") return "Severe / Anaphylaxis";
      return "Mild";
    };

    const mapDietaryFromApi = (d?: string) => {
      if (d === "vegetarian") return "vegetarian";
      if (d === "halal_kosher") return "halal";
      if (d === "other") return "other";
      return "none";
    };

    const load = async () => {
      try {
        setLoading(true);
        setSubmitError(null);
        const data = await api.get<any>(`/children/${id}/`);
        if (!active) return;

        const firstAllergy = Array.isArray(data.allergies) ? data.allergies[0] : undefined;
        const dietaryRequirement = mapDietaryFromApi(data.dietary_preference);
        const meds = Array.isArray(data.medications)
          ? data.medications
              .map((m: any) => m.name)
              .filter(Boolean)
              .join(", ")
          : data.medications || "";

        const health: HealthData = {
          dietaryRequirement,
          specificDietaryInstructions: data.dietary_instructions || "",
          allergyAlert: Boolean(data.has_allergies),
          primaryTrigger: mapTriggerFromApi(firstAllergy?.trigger),
          severityLevel: mapSeverityFromApi(firstAllergy?.severity),
          reactionSymptoms: firstAllergy?.reaction_symptoms || "",
          emergencyActionPlan: firstAllergy?.emergency_action_plan || "",
          chronicConditions: data.chronic_conditions || "",
          medications: meds,
          pediatricianName: data.pediatrician_name || "",
          clinicName: data.pediatrician_clinic || "",
          emergencyPhone: data.pediatrician_phone || "",
        };

        const emergencyContacts = Array.isArray(data.emergency_contacts)
          ? data.emergency_contacts.map((c: any, idx: number) => ({
              id: `${idx}`,
              nom: c.full_name,
              role: c.role,
              telephone: c.phone,
            }))
          : [];

        setFormData({
          prenom: data.first_name || "",
          deuxiemePrenom: "",
          nom: data.last_name || "",
          dateNaissance: data.birth_date || "",
          sexe: data.gender || "",
          photoPreview: data.photo || "",
          groupe: data.group || "",
          preferredStartDate: "",
          allergies: firstAllergy?.other_trigger || "",
          maladiesChroniques: data.chronic_conditions || "",
          traitementsCours: data.medical_notes || "",
          contactMedical: "",
          roleResponsable: "",
          groupeSanguin: "",
          parentId: data.parent ? String(data.parent) : "",
          nomParent: data.parent_name || "",
          telephone: data.parent_phone || "",
          email: "",
          documents: [],
          health,
          emergencyContacts,
        });
      } catch (err: any) {
        if (active) {
          setSubmitError(err.message || "Chargement impossible");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [id]);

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
    if (!formData.parentId) {
      setErrors({ parentId: "Sélectionnez un parent" });
      return;
    }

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
          return { trigger: "other", other_trigger: health?.reactionSymptoms || "Autre allergène" };
        default:
          return { trigger: "other", other_trigger: "Autre allergène" };
      }
    };

    const mapSeverity = (s?: string) => {
      if (s === "Moderate") return "moderate";
      if (s === "Severe / Anaphylaxis") return "severe";
      return "mild";
    };

    const mapDietaryToApi = (d?: string) => {
      if (d === "vegetarian") return "vegetarian";
      if (d === "halal") return "halal_kosher";
      if (d === "other") return "other";
      return "no_restriction";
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
        role: ["Mother", "Father", "Guardian", "Pediatrician", "Other"].includes(c.role)
          ? c.role
          : "Other",
        phone: c.telephone,
      })),
      pediatrician_name: health?.pediatricianName,
      pediatrician_clinic: health?.clinicName,
      pediatrician_phone: health?.emergencyPhone,
      dietary_preference: mapDietaryToApi(health?.dietaryRequirement),
      dietary_instructions: health?.specificDietaryInstructions,
    };

    try {
      setSaving(true);
      setSubmitError(null);
      await api.put(`/children/${id}/`, JSON.stringify(payload), {
        headers: { "Content-Type": "application/json" },
        auth: true,
      });
      setCurrentStep(5);
      setTimeout(() => {
        router.push("/enfants");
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

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, photo: file });
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData((prev) => ({
          ...prev,
          photoPreview: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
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

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/enfants"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Modifier un enfant
            </h1>
            <p className="text-slate-600 mt-2">
              Modifiez les informations de l'enfant
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Stepper */}
          <div className="lg:col-span-1">
            <Stepper step={currentStep} orientation="vertical" />
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
              {/* Step 1: Child Information */}
              {currentStep === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    👶 Informations de l'enfant
                  </h2>

                  {/* Photo Upload */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Photo de l'enfant
                    </label>
                    <div className="flex items-center gap-4">
                      {formData.photoPreview && (
                        <img
                          src={formData.photoPreview}
                          alt="Preview"
                          className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="text-sm text-slate-600"
                      />
                    </div>
                  </div>

                  {/* Name fields */}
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
                        Deuxième prénom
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
                        placeholder="Deuxième prénom"
                      />
                    </div>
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
                      placeholder="Nom de famille"
                    />
                    {errors.nom && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={16} /> {errors.nom}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Date de naissance *
                      </label>
                      <input
                        type="date"
                        value={formData.dateNaissance}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            dateNaissance: e.target.value,
                          })
                        }
                        className={getInputClass("dateNaissance")}
                      />
                      {errors.dateNaissance && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.dateNaissance}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-slate-800 mb-2">
                        Sexe *
                      </label>
                      <select
                        value={formData.sexe}
                        onChange={(e) =>
                          setFormData({ ...formData, sexe: e.target.value })
                        }
                        className={getInputClass("sexe")}
                      >
                        <option value="">Sélectionner</option>
                        <option value="M">Garçon</option>
                        <option value="F">Fille</option>
                      </select>
                      {errors.sexe && (
                        <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                          <AlertCircle size={16} /> {errors.sexe}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Groupe */}
                  <div>
                    <label className="block text-sm font-semibold text-slate-800 mb-2">
                      Groupe d'étude
                    </label>
                    <select
                      value={formData.groupe}
                      onChange={(e) =>
                        setFormData({ ...formData, groupe: e.target.value })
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
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Step 2: Health */}
              {currentStep === 2 && (
                <StepHealth
                  formData={formData}
                  setFormData={setFormData}
                  onNext={handleNext}
                  onBack={handleBack}
                  hideNav
                />
              )}

              {/* Step 3: Guardians */}
              {currentStep === 3 && (
                <StepGuardians
                  formData={formData}
                  setFormData={setFormData}
                  onNext={handleNext}
                  onBack={handleBack}
                />
              )}

              {/* Step 4: Documents */}
              {currentStep === 4 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-slate-900 mb-6">
                    📄 Documents
                  </h2>
                  <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-blue-800">
                      💡 Les documents peuvent être ajoutés plus tard si nécessaire.
                    </p>
                  </div>
                </div>
              )}

              {/* Success Step */}
              {currentStep === 5 && (
                <div className="text-center py-12">
                  <CheckCircle2
                    size={64}
                    className="mx-auto text-emerald-500 mb-4"
                  />
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Modification réussie!
                  </h2>
                  <p className="text-slate-600">
                    Les modifications ont été enregistrées avec succès.
                  </p>
                </div>
              )}

              {submitError && (
                <div className="mt-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
                  {submitError}
                </div>
              )}

              {/* Navigation Buttons */}
              {currentStep < 5 && (
                <div className="flex gap-4 mt-8 pt-6 border-t border-slate-200">
                  <button
                    onClick={handleBack}
                    disabled={currentStep === 1 || saving}
                    className="px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Précédent
                  </button>
                  {currentStep < 4 ? (
                    <button
                      onClick={handleNext}
                      disabled={saving}
                      className="ml-auto px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Suivant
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
      </div>
    </MainLayout>
  );
}
