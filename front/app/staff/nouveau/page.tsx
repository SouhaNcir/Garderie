"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import MainLayout from "@/components/ui/MainLayout";
import Stepper from "@/components/enrollement/stepper";
import { api } from "@/utils/api";

interface FormData {
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  numCIN: string;
  passport: string;
  rue: string;
  ville: string;
  province: string;
  codePostal: string;
  poste: string;
  dateEmbauche: string;
  tauxHoraire: string;
  groupe: string;
  login: string;
  password: string;
  confirmPassword: string;
  cvFile?: File;
  cvPreview?: string;
  certificatFile?: File;
  certificatPreview?: string;
}

interface FormErrors {
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
  numCIN?: string;
  passport?: string;
  rue?: string;
  ville?: string;
  province?: string;
  codePostal?: string;
  poste?: string;
  dateEmbauche?: string;
  tauxHoraire?: string;
  groupe?: string;
  login?: string;
  password?: string;
  confirmPassword?: string;
  cvFile?: string;
  cvPreview?: string;
  certificatFile?: string;
  certificatPreview?: string;
  api?: string;
}

export default function NouveauStaffPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    prenom: "",
    nom: "",
    email: "",
    telephone: "",
    numCIN: "",
    passport: "",
    rue: "",
    ville: "",
    province: "",
    codePostal: "",
    poste: "",
    dateEmbauche: "",
    tauxHoraire: "",
    groupe: "",
    login: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  const requiredFields: Record<number, (keyof FormData)[]> = {
    1: ["prenom", "nom", "email", "telephone", "numCIN", "rue", "ville"],
    2: ["poste", "dateEmbauche", "tauxHoraire"],
    3: ["login", "password", "confirmPassword"],
  };

  const sideSteps = [
    { number: 1, label: "Informations personnelles", description: "Nom, contact, adresse", icon: "👤" },
    { number: 2, label: "Détails d'emploi", description: "Poste, embauche, salaire", icon: "💼" },
    { number: 3, label: "Accès", description: "Identifiants de connexion", icon: "🔐" },
  ];

  const progressPercent = Math.round((Math.min(currentStep, 3) / 3) * 100);

  const validateStep = (step: number) => {
    const newErrors: FormErrors = {};
    const fieldsToCheck = [...requiredFields[step]];

    if (step === 2 && formData.poste === "Éducateur") {
      fieldsToCheck.push("groupe");
    }

    fieldsToCheck.forEach((field) => {
      if (!formData[field]) {
        newErrors[field as keyof FormErrors] = "Ce champ est obligatoire";
      }
    });

    if (step === 3) {
      if (formData.password && formData.password.length < 6) {
        newErrors.password = "Minimum 6 caractères";
      }
      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Les mots de passe ne correspondent pas";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 4));
    }
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const mapRole = (poste: string) => {
    if (poste === "Directeur") return "director";
    if (poste === "Éducateur") return "educator";
    // Par défaut, rattacher aux assistants (les seuls rôles valides sont director/educator/assistant)
    return "assistant";
  };

  const handleSubmit = async () => {
    if (!validateStep(3)) return;

    setSaving(true);
    setErrors({});

    try {
      const payload = new FormData();
      payload.append("first_name", formData.prenom);
      payload.append("last_name", formData.nom);
      payload.append("email", formData.email);
      payload.append("phone_number", formData.telephone);
      payload.append("cin_card", formData.numCIN);
      payload.append("passport_number", formData.passport);
      payload.append("street_address", formData.rue);
      payload.append("city", formData.ville);
      payload.append("state", formData.province);
      payload.append("postal_code", formData.codePostal);
      // Salaire mensuel attendu par l'API (monthly_salary)
      if (formData.tauxHoraire) {
        // envoyer en chaîne numérique (ex: "2500.00") attendu par DecimalField
        payload.append("monthly_salary", String(formData.tauxHoraire));
      }
      payload.append("hire_date", formData.dateEmbauche);
      payload.append("role", mapRole(formData.poste));
      payload.append("username", formData.login);
      payload.append("password", formData.password);

      if (formData.poste === "Éducateur") {
        payload.append("group", formData.groupe);
      }

      if (formData.cvFile) {
        payload.append("cv", formData.cvFile);
      }
      if (formData.certificatFile) {
        payload.append("certificate", formData.certificatFile);
      }

      // Ne pas fixer Content-Type pour laisser le navigateur gérer la boundary multipart
      await api.post("/staff/", payload);

      setCurrentStep(4);
      setTimeout(() => router.push("/staff"), 1200);
    } catch (error: any) {
      // api helper renvoie Error(message) avec la réponse texte si JSON parse réussi
      const apiData = error?.response?.data;
      let message = error?.message || "Une erreur est survenue lors de l'enregistrement.";

      // Si axios-like avec data détaillé
      if (apiData) {
        message = apiData.detail || apiData.message || message;
        if (apiData && typeof apiData === "object" && !apiData.detail && !apiData.message) {
          const firstKey = Object.keys(apiData)[0];
          const firstVal = apiData[firstKey];
          if (firstKey) {
            message = `${firstKey}: ${Array.isArray(firstVal) ? firstVal.join(", ") : String(firstVal)}`;
          }
        }
      }

      console.error("Staff creation error", apiData || error);
      setErrors({ api: message });
    } finally {
      setSaving(false);
    }
  };

  const getInputClass = (fieldName: keyof FormData) => {
    const baseClass =
      "w-full px-4 py-3 rounded-lg border transition focus:outline-none focus:ring-2 text-slate-900 bg-white";

    if (errors[fieldName]) return `${baseClass} border-red-500 focus:ring-red-500 bg-red-50`;
    if (formData[fieldName]) return `${baseClass} border-emerald-500 focus:ring-emerald-500 bg-emerald-50`;
    return `${baseClass} border-slate-300 focus:ring-emerald-500`;
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        <div className="mb-8">
          <Link
            href="/staff"
            className="inline-flex items-center gap-2 text-slate-700 hover:text-slate-900 mb-6 transition font-medium"
          >
            <ArrowLeft size={20} />
            Retour aux staff
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            Ajouter un nouveau personnel
          </h1>
          <p className="text-lg text-slate-700">
            Complétez les informations en 3 étapes simples
          </p>
        </div>

        {currentStep === 4 ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-12 text-center">
              <div className="mb-8 flex justify-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-600 rounded-full animate-pulse opacity-25" />
                  <CheckCircle2 size={80} className="text-emerald-600 relative" />
                </div>
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">
                Personnel ajouté avec succès !
              </h2>
              <p className="text-slate-700 mb-8 text-lg">
                Le personnel <span className="font-semibold text-slate-900">{formData.prenom} {formData.nom}</span> a été enregistré avec succès.
              </p>
              <div className="inline-block bg-emerald-50 px-6 py-3 rounded-lg border border-emerald-200">
                <p className="text-sm text-emerald-700 font-medium">Redirection en cours...</p>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-8">
              <Stepper
                step={currentStep}
                steps={[
                  { number: 1, label: "Personnel", icon: "👤" },
                  { number: 2, label: "Emploi", icon: "💼" },
                  { number: 3, label: "Accès", icon: "🔐" },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                  <div className="p-8 md:p-12">
                    {currentStep === 1 && (
                      <div>
                        <div className="mb-8 pb-8 border-b border-slate-200">
                          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
                            <span className="text-3xl">👤</span> Informations personnelles
                          </h2>
                          <p className="text-slate-700 mt-2 font-medium">Veuillez remplir les informations du personnel</p>
                        </div>

                        {errors.api && (
                          <div className="p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm mb-4">{errors.api}</div>
                        )}

                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Prénom
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="text"
                                value={formData.prenom}
                                onChange={(e) => {
                                  setFormData({ ...formData, prenom: e.target.value });
                                  if (errors.prenom && e.target.value) setErrors({ ...errors, prenom: "" });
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
                                Nom
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="text"
                                value={formData.nom}
                                onChange={(e) => {
                                  setFormData({ ...formData, nom: e.target.value });
                                  if (errors.nom && e.target.value) setErrors({ ...errors, nom: "" });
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

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Email
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => {
                                  setFormData({ ...formData, email: e.target.value });
                                  if (errors.email && e.target.value) setErrors({ ...errors, email: "" });
                                }}
                                className={getInputClass("email")}
                                placeholder="email@exemple.fr"
                              />
                              {errors.email && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.email}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Téléphone
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="tel"
                                value={formData.telephone}
                                onChange={(e) => {
                                  setFormData({ ...formData, telephone: e.target.value });
                                  if (errors.telephone && e.target.value) setErrors({ ...errors, telephone: "" });
                                }}
                                className={getInputClass("telephone")}
                                placeholder="+33 6 12 34 56 78"
                              />
                              {errors.telephone && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.telephone}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Numéro CIN/ID
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="text"
                                value={formData.numCIN}
                                onChange={(e) => {
                                  setFormData({ ...formData, numCIN: e.target.value });
                                  if (errors.numCIN && e.target.value) setErrors({ ...errors, numCIN: "" });
                                }}
                                className={getInputClass("numCIN")}
                                placeholder="123456789"
                              />
                              {errors.numCIN && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.numCIN}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Numéro Passport
                              </label>
                              <input
                                type="text"
                                value={formData.passport}
                                onChange={(e) => setFormData({ ...formData, passport: e.target.value })}
                                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
                                placeholder="ABC123456"
                              />
                            </div>
                          </div>

                          <div className="pt-6">
                            <div className="flex items-center gap-2 mb-4">
                              <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                              </svg>
                              <h3 className="text-lg font-bold text-slate-900">Adresse résidentielle</h3>
                            </div>

                            <div className="space-y-4 bg-slate-50 p-6 rounded-xl border border-slate-200">
                              <div>
                                <label className="block text-sm font-semibold text-slate-800 mb-2">
                                  Rue
                                  <span className="text-red-600 ml-1">*</span>
                                </label>
                                <input
                                  type="text"
                                  value={formData.rue}
                                  onChange={(e) => {
                                    setFormData({ ...formData, rue: e.target.value });
                                    if (errors.rue && e.target.value) setErrors({ ...errors, rue: "" });
                                  }}
                                  className={getInputClass("rue")}
                                  placeholder="123 Education Lane"
                                />
                                {errors.rue && (
                                  <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                    <AlertCircle size={16} />
                                    {errors.rue}
                                  </div>
                                )}
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                                    Ville
                                    <span className="text-red-600 ml-1">*</span>
                                  </label>
                                  <input
                                    type="text"
                                    value={formData.ville}
                                    onChange={(e) => {
                                      setFormData({ ...formData, ville: e.target.value });
                                      if (errors.ville && e.target.value) setErrors({ ...errors, ville: "" });
                                    }}
                                    className={getInputClass("ville")}
                                    placeholder="Springfield"
                                  />
                                  {errors.ville && (
                                    <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                      <AlertCircle size={16} />
                                      {errors.ville}
                                    </div>
                                  )}
                                </div>

                                <div>
                                  <label className="block text-sm font-semibold text-slate-800 mb-2">
                                    Province/État
                                  </label>
                                  <input
                                    type="text"
                                    value={formData.province}
                                    onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 bg-white"
                                    placeholder="Illinois"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-sm font-semibold text-slate-800 mb-2">
                                  Code postal
                                </label>
                                <input
                                  type="text"
                                  value={formData.codePostal}
                                  onChange={(e) => setFormData({ ...formData, codePostal: e.target.value })}
                                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900 bg-white"
                                  placeholder="62704"
                                />
                              </div>
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">CV</label>
                            <div className="flex gap-4">
                              <div className="flex-1">
                                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-emerald-400 transition cursor-pointer">
                                  <input
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) setFormData({ ...formData, cvFile: file, cvPreview: file.name });
                                    }}
                                    className="hidden"
                                    id="cvUpload"
                                  />
                                  <label htmlFor="cvUpload" className="cursor-pointer">
                                    <div className="text-3xl mb-2">📄</div>
                                    <p className="text-sm font-semibold text-slate-700">Cliquez pour uploader</p>
                                    <p className="text-xs text-slate-500 mt-1">PDF, DOC, DOCX (Max 10MB)</p>
                                  </label>
                                </div>
                              </div>
                              {formData.cvPreview && (
                                <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200 flex items-center">
                                  <div className="text-center">
                                    <p className="text-2xl mb-1">✓</p>
                                    <p className="text-xs font-semibold text-emerald-700 truncate max-w-[100px]">{formData.cvPreview}</p>
                                  </div>
                                </div>
                              )}
                            </div>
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

                    {currentStep === 2 && (
                      <div>
                        <div className="mb-8 pb-8 border-b border-slate-200">
                          <h2 className="text-2xl font-bold text-slate-900 flex items center gap-3">
                            <span className="text-3l">💼</span> Détails d'emploi
                          </h2>
                          <p className="text-slate-700 mt-2 font-medium">Veuillez remplir les informations d'emploi</p>
                        </div>

                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Poste
                              <span className="text-red-600 ml-1">*</span>
                            </label>
                            <select
                              value={formData.poste}
                              onChange={(e) => {
                                setFormData({ ...formData, poste: e.target.value });
                                if (errors.poste && e.target.value) setErrors({ ...errors, poste: "" });
                              }}
                              className={getInputClass("poste")}
                            >
                              <option value="">Sélectionner un poste</option>
                              <option value="Éducateur">Éducateur</option>
                              <option value="Directeur">Directeur</option>
                              <option value="Assistant">Assistant</option>
                            </select>
                            {errors.poste && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.poste}
                              </div>
                            )}
                          </div>

                          {formData.poste === "Éducateur" && (
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Groupe d'éducateurs
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <select
                                value={formData.groupe}
                                onChange={(e) => {
                                  setFormData({ ...formData, groupe: e.target.value });
                                  if (errors.groupe && e.target.value) setErrors({ ...errors, groupe: "" });
                                }}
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
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.groupe}
                                </div>
                              )}
                            </div>
                          )}

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Date d'embauche
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="date"
                                value={formData.dateEmbauche}
                                onChange={(e) => {
                                  setFormData({ ...formData, dateEmbauche: e.target.value });
                                  if (errors.dateEmbauche && e.target.value) setErrors({ ...errors, dateEmbauche: "" });
                                }}
                                className={getInputClass("dateEmbauche")}
                              />
                              {errors.dateEmbauche && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.dateEmbauche}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Taux horaire (USD)
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="number"
                                value={formData.tauxHoraire}
                                onChange={(e) => {
                                  setFormData({ ...formData, tauxHoraire: e.target.value });
                                  if (errors.tauxHoraire && e.target.value) setErrors({ ...errors, tauxHoraire: "" });
                                }}
                                className={getInputClass("tauxHoraire")}
                                placeholder="25.00"
                                step="0.01"
                              />
                              {errors.tauxHoraire && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.tauxHoraire}
                                </div>
                              )}
                            </div>
                          </div>

                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">Certificat/Diplôme</label>
                            <div className="flex gap-4">
                              <div className="flex-1">
                                <div className="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center hover:border-emerald-400 transition cursor-pointer">
                                  <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (file) setFormData({ ...formData, certificatFile: file, certificatPreview: file.name });
                                    }}
                                    className="hidden"
                                    id="certificatUpload"
                                  />
                                  <label htmlFor="certificatUpload" className="cursor-pointer">
                                    <div className="text-3l mb-2">🏆</div>
                                    <p className="text-sm font-semibold text-slate-700">Cliquez pour uploader</p>
                                    <p className="text-xs text-slate-500 mt-1">PDF, JPG, PNG (Max 10MB)</p>
                                  </label>
                                </div>
                              </div>
                              {formData.certificatPreview && (
                                <div className="bg-emerald-50 p-3 rounded-lg border border-emerald-200 flex items-center">
                                  <div className="text-center">
                                    <p className="text-2l mb-1">✓</p>
                                    <p className="text-xs font-semibold text-emerald-700 truncate max-w-[100px]">{formData.certificatPreview}</p>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between mt-8 gap-4 pt-8 border-t border-slate-200">
                          <button
                            onClick={handleBack}
                            className="px-8 py-3 border border-slate-300 text-slate-700 rounded-lg hover bg-slate-50 transition font-semibold"
                          >
                            ← Retour
                          </button>
                          <button
                            onClick={handleNext}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md"
                          >
                            Continuer →
                          </button>
                        </div>
                      </div>
                    )}

                    {currentStep === 3 && (
                      <div>
                        <div className="mb-8 pb-8 border-b border-slate-200">
                          <h2 className="text-2l font-bold text-slate-900 flex items-center gap-3">
                            <span className="text-3l">🔐</span> Identifiants de connexion
                          </h2>
                          <p className="text-slate-700 mt-2 font-medium">Configurez l'accès au système</p>
                        </div>

                        {errors.api && (
                          <div className="mb-6 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm flex items-center gap-2">
                            <AlertCircle size={16} /> {errors.api}
                          </div>
                        )}

                        <div className="space-y-6">
                          <div>
                            <label className="block text-sm font-semibold text-slate-800 mb-2">
                              Nom d'utilisateur
                              <span className="text-red-600 ml-1">*</span>
                            </label>
                            <input
                              type="text"
                              value={formData.login}
                              onChange={(e) => {
                                setFormData({ ...formData, login: e.target.value });
                                if (errors.login && e.target.value) setErrors({ ...errors, login: "" });
                              }}
                              className={getInputClass("login")}
                              placeholder="jean.dupont"
                            />
                            {errors.login && (
                              <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                <AlertCircle size={16} />
                                {errors.login}
                              </div>
                            )}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Mot de passe
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="password"
                                value={formData.password}
                                onChange={(e) => {
                                  setFormData({ ...formData, password: e.target.value });
                                  if (errors.password && e.target.value) setErrors({ ...errors, password: "" });
                                }}
                                className={getInputClass("password")}
                                placeholder="••••••••"
                              />
                              {errors.password && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.password}
                                </div>
                              )}
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-slate-800 mb-2">
                                Confirmer le mot de passe
                                <span className="text-red-600 ml-1">*</span>
                              </label>
                              <input
                                type="password"
                                value={formData.confirmPassword}
                                onChange={(e) => {
                                  setFormData({ ...formData, confirmPassword: e.target.value });
                                  if (errors.confirmPassword && e.target.value) setErrors({ ...errors, confirmPassword: "" });
                                }}
                                className={getInputClass("confirmPassword")}
                                placeholder="••••••••"
                              />
                              {errors.confirmPassword && (
                                <div className="flex items-center gap-1 mt-2 text-red-600 text-sm">
                                  <AlertCircle size={16} />
                                  {errors.confirmPassword}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <h3 className="font-semibold text-blue-900 mb-2">Exigences du mot de passe:</h3>
                            <ul className="text-sm text-blue-800 space-y-1">
                              <li>✓ Minimum 6 caractères</li>
                              <li>✓ Les mots de passe doivent correspondre</li>
                            </ul>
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
                            disabled={saving}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {saving ? "Enregistrement..." : "✓ Enregistrer le personnel"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-4">
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
                    <p className="text-sm font-semibold text-slate-700 flex items-center gap-2 mb-3">
                      <span role="img" aria-label="chart">📊</span> Progression de l'inscription
                    </p>
                    <div className="flex justify-center mb-4">
                      <div
                        className="relative w-32 h-32 rounded-full"
                        style={{ background: `conic-gradient(#10b981 ${progressPercent * 3.6}deg, #e2e8f0 0deg)` }}
                      >
                        <div className="absolute inset-2 rounded-full bg-white border border-slate-100 flex items-center justify-center text-center">
                          <div>
                            <p className="text-3xl font-bold text-emerald-600">{progressPercent}%</p>
                            <p className="text-xs text-slate-600">Complété</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 text-center font-medium">{currentStep} sur 3 sections complétées</p>
                  </div>

                  <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6 space-y-3">
                    <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wide mb-2">Étapes</h3>
                    {sideSteps.map((step) => {
                      const isDone = currentStep > step.number;
                      const isActive = currentStep === step.number;
                      const base = "flex items-center gap-3 p-3 rounded-xl border";
                      const colors = isActive
                        ? "bg-emerald-50 border-emerald-200"
                        : isDone
                        ? "bg-emerald-50 border-emerald-100"
                        : "bg-slate-50 border-slate-200";
                      const badge = isActive
                        ? "bg-emerald-600 text-white"
                        : isDone
                        ? "bg-emerald-500 text-white"
                        : "bg-slate-200 text-slate-600";

                      return (
                        <div key={step.number} className={`${base} ${colors}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${badge}`}>
                            {isDone ? "✓" : step.number}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 flex items-center gap-2">
                              <span>{step.icon}</span> {step.label}
                            </p>
                            <p className="text-xs text-slate-500">{step.description}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-slate-900 text-white rounded-2xl shadow-lg p-6">
                    <h4 className="font-bold mb-2">Besoin d'aide ?</h4>
                    <p className="text-sm text-slate-300">Contactez l'administrateur pour plus d'informations.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

