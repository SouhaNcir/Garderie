"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import Stepper from "@/components/enrollement/stepper";
import StepHealth from "@/components/enrollement/StepHealth";
import StepGuardians from "@/components/enrollement/StepGuardians";
import { ArrowLeft, CheckCircle2, AlertCircle, Upload, X } from "lucide-react";
import Link from "next/link";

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
    nomParent: "",
    telephone: "",
    email: "",
    documents: [],
    emergencyContacts: [],
  });

  // Charger les données de l'enfant
  useEffect(() => {
    const storedEnfants = localStorage.getItem("enfants");
    if (storedEnfants) {
      const enfantsList = JSON.parse(storedEnfants);
      const enfant = enfantsList.find((e: any) => e.id === id);
      
      if (enfant) {
        setFormData({
          prenom: enfant.prenom || "",
          deuxiemePrenom: enfant.deuxiemePrenom || "",
          nom: enfant.nom || "",
          dateNaissance: enfant.dateNaissance || "",
          sexe: enfant.sexe || "",
          photoPreview: enfant.photoPreview || "",
          groupe: enfant.groupe || "",
          preferredStartDate: enfant.preferredStartDate || "",
          allergies: enfant.allergies || "",
          maladiesChroniques: enfant.maladiesChroniques || "",
          traitementsCours: enfant.traitementsCours || "",
          contactMedical: enfant.contactMedical || "",
          roleResponsable: enfant.roleResponsable || "",
          groupeSanguin: enfant.groupeSanguin || "",
          nomParent: enfant.parent || "",
          telephone: enfant.telephone || "",
          email: enfant.email || "",
          documents: [],
          health: enfant.health || undefined,
          emergencyContacts: enfant.emergencyContacts || [],
        });
      }
    }
    setLoading(false);
  }, [id]);

  const requiredFields: { [key: number]: string[] } = {
    1: ["prenom", "nom", "dateNaissance", "sexe"],
    2: [],
    3: [],
    4: [],
  };

  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {};
    const fields = requiredFields[step] || [];

    fields.forEach((field) => {
      if (!formData[field as keyof FormData]) {
        newErrors[field] = "Ce champ est requis";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setErrors({});
      window.scrollTo(0, 0);
    }
  };

  const handleSubmit = () => {
    const storedEnfants = localStorage.getItem("enfants");
    if (storedEnfants) {
      const enfantsList = JSON.parse(storedEnfants);
      const updatedList = enfantsList.map((e: any) =>
        e.id === id
          ? {
              ...e,
              prenom: formData.prenom,
              deuxiemePrenom: formData.deuxiemePrenom,
              nom: formData.nom,
              dateNaissance: formData.dateNaissance,
              sexe: formData.sexe,
              photoPreview: formData.photoPreview,
              groupe: formData.groupe,
              preferredStartDate: formData.preferredStartDate,
              allergies: formData.allergies,
              parent: formData.nomParent,
              telephone: formData.telephone,
              email: formData.email,
              health: formData.health,
              emergencyContacts: formData.emergencyContacts,
            }
          : e
      );
      localStorage.setItem("enfants", JSON.stringify(updatedList));
      setCurrentStep(5);

      setTimeout(() => {
        router.push("/enfants");
      }, 2000);
    }
  };

  const isFieldRequired = (fieldName: string): boolean => {
    return requiredFields[currentStep]?.includes(fieldName) || false;
  };

  const getInputClass = (fieldName: string): string => {
    const baseClass =
      "w-full px-4 py-3 border rounded-xl focus:ring-2 focus:border-transparent transition-all text-slate-900";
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
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Chargement...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-slate-50 p-8">
        {/* En-tête moderne */}
        <div className="max-w-7xl mx-auto mb-8">
          <Link
            href="/enfants"
            className="inline-flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-medium mb-6 transition-colors group"
          >
            <div className="p-2 rounded-lg group-hover:bg-emerald-100 transition-colors">
              <ArrowLeft size={20} />
            </div>
            Retour à la liste des enfants
          </Link>
          
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-emerald-100">
            <div className="flex items-center gap-6">
              <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-5 rounded-2xl shadow-lg">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div className="flex-1">
                <h1 className="text-4xl font-bold text-slate-900 mb-2">
                  Modifier un enfant
                </h1>
                <p className="text-slate-600 text-lg">
                  Mettez à jour les informations de{" "}
                  <span className="font-semibold text-emerald-600">
                    {formData.prenom} {formData.nom}
                  </span>
                </p>
              </div>
              <div className="hidden md:block">
                <div className="text-right">
                  <p className="text-sm text-slate-500 mb-1">Progression</p>
                  <p className="text-3xl font-bold text-emerald-600">{currentStep}/4</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contenu principal avec stepper latéral */}
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Stepper - Colonne gauche */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl shadow-xl p-6 sticky top-8 border border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  Étapes
                </h2>
                <Stepper step={currentStep} />
              </div>
            </div>

            {/* Formulaire - Colonne principale */}
            <div className="lg:col-span-9">
              {currentStep < 5 ? (
                <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
                  {/* En-tête coloré de l'étape */}
                  <div className="bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 p-8">
                    <div className="flex items-center gap-4">
                      <div className="bg-white bg-opacity-20 backdrop-blur-sm p-4 rounded-xl">
                        <span className="text-3xl font-bold text-white">{currentStep}</span>
                      </div>
                      <div className="flex-1">
                        <h2 className="text-3xl font-bold text-white mb-1">
                          {currentStep === 1 && "Informations personnelles"}
                          {currentStep === 2 && "Santé et bien-être"}
                          {currentStep === 3 && "Contacts d'urgence"}
                          {currentStep === 4 && "Documents et fichiers"}
                        </h2>
                        <p className="text-emerald-100">
                          {currentStep === 1 && "Renseignements de base sur l'enfant"}
                          {currentStep === 2 && "Informations médicales et allergies"}
                          {currentStep === 3 && "Personnes à contacter en cas d'urgence"}
                          {currentStep === 4 && "Documents administratifs"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contenu du formulaire */}
                  <div className="p-8">
                    {/* Step 1 */}
                    {currentStep === 1 && (
                      <div className="space-y-6">
                        {/* Photo Upload */}
                        <div className="bg-slate-50 rounded-xl p-6 border-2 border-dashed border-slate-300">
                          <label className="block text-sm font-semibold text-slate-800 mb-3">
                            Photo de l'enfant
                          </label>
                          <div className="flex items-center gap-6">
                            {formData.photoPreview ? (
                              <div className="relative">
                                <img
                                  src={formData.photoPreview}
                                  alt="Preview"
                                  className="w-24 h-24 rounded-xl object-cover border-4 border-white shadow-lg"
                                />
                                <button
                                  onClick={() =>
                                    setFormData({ ...formData, photoPreview: "", photo: undefined })
                                  }
                                  className="absolute -top-2 -right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition shadow-lg"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <div className="w-24 h-24 bg-slate-200 rounded-xl flex items-center justify-center">
                                <Upload size={32} className="text-slate-400" />
                              </div>
                            )}
                            <div className="flex-1">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handlePhotoChange}
                                className="hidden"
                                id="photo-upload"
                              />
                              <label
                                htmlFor="photo-upload"
                                className="inline-block px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium cursor-pointer transition-all shadow-md"
                              >
                                Choisir une photo
                              </label>
                              <p className="text-sm text-slate-500 mt-2">
                                Format JPG, PNG (max 5 MB)
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Nom et prénom */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                              placeholder="Prénom de l'enfant"
                            />
                            {errors.prenom && (
                              <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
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
                              placeholder="Deuxième prénom (optionnel)"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-sm font-semibold text-slate-800 mb-2">
                            Nom de famille *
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
                            <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                              <AlertCircle size={16} /> {errors.nom}
                            </p>
                          )}
                        </div>

                        {/* Date et sexe */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                              <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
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
                              <option value="Garçon">Garçon</option>
                              <option value="Fille">Fille</option>
                            </select>
                            {errors.sexe && (
                              <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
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
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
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

                        {/* Date de début */}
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
                            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900"
                          />
                        </div>
                      </div>
                    )}

                    {/* Step 2: Health */}
                    {currentStep === 2 && (
                      <StepHealth formData={formData} setFormData={setFormData} />
                    )}

                    {/* Step 3: Guardians */}
                    {currentStep === 3 && (
                      <StepGuardians formData={formData} setFormData={setFormData} />
                    )}

                    {/* Step 4: Documents */}
                    {currentStep === 4 && (
                      <div className="space-y-6">
                        <div className="text-center py-12">
                          <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <h3 className="text-2xl font-bold text-slate-900 mb-3">
                            Documents
                          </h3>
                          <p className="text-slate-600 max-w-md mx-auto">
                            💡 Les documents peuvent être ajoutés plus tard si nécessaire. 
                            Cette section sera disponible prochainement.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Boutons de navigation - Design amélioré */}
                  <div className="bg-slate-50 px-8 py-6 border-t border-slate-200">
                    <div className="flex justify-between items-center">
                      <button
                        onClick={handleBack}
                        className={`px-6 py-3 rounded-xl font-semibold transition-all flex items-center gap-2 ${
                          currentStep === 1
                            ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                            : "bg-white text-slate-700 hover:bg-slate-100 border-2 border-slate-300 shadow-sm"
                        }`}
                        disabled={currentStep === 1}
                      >
                        <ArrowLeft size={18} />
                        Précédent
                      </button>
                      
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`w-3 h-3 rounded-full transition-all ${
                              step === currentStep
                                ? "bg-emerald-600 w-8"
                                : step < currentStep
                                ? "bg-emerald-400"
                                : "bg-slate-300"
                            }`}
                          />
                        ))}
                      </div>

                      {currentStep < 4 ? (
                        <button
                          onClick={handleNext}
                          className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg flex items-center gap-2"
                        >
                          Suivant
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      ) : (
                        <button
                          onClick={handleSubmit}
                          className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white rounded-xl font-semibold hover:from-emerald-600 hover:to-emerald-700 transition-all shadow-lg flex items-center gap-2"
                        >
                          <CheckCircle2 size={20} />
                          Enregistrer les modifications
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* Success screen */
                <div className="bg-white rounded-2xl shadow-xl p-12 text-center border border-emerald-200">
                  <div className="bg-emerald-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 size={48} className="text-emerald-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900 mb-3">
                    Modification réussie !
                  </h2>
                  <p className="text-slate-600 text-lg mb-6">
                    Les informations de <span className="font-semibold text-emerald-600">{formData.prenom} {formData.nom}</span> ont été mises à jour avec succès.
                  </p>
                  <div className="animate-pulse text-sm text-slate-500">
                    Redirection en cours...
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
