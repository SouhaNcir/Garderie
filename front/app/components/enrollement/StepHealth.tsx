import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface HealthFormData {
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

type StepHealthProps = {
  formData: any;
  setFormData: (updater: any) => void;
  onNext?: () => void;
  onBack?: () => void;
  hideNav?: boolean;
};

export default function StepHealth({ formData, setFormData, onNext, onBack, hideNav = false }: StepHealthProps) {
  const [healthData, setHealthData] = useState<HealthFormData>({
    dietaryRequirement: "",
    specificDietaryInstructions: "",
    allergyAlert: false,
    primaryTrigger: "",
    severityLevel: "Mild",
    reactionSymptoms: "",
    emergencyActionPlan: "",
    chronicConditions: "",
    medications: "",
    pediatricianName: "",
    clinicName: "",
    emergencyPhone: "",
  });

  const hydratedRef = useRef(false);

  // Hydrate when editing (prefill from parent formData.health)
  useEffect(() => {
    if (!hydratedRef.current && formData?.health) {
      setHealthData((prev) => ({
        ...prev,
        ...formData.health,
      }));
      hydratedRef.current = true;
    }
  }, [formData?.health]);

  // Keep parent formData in sync as user types
  useEffect(() => {
    setFormData((prev: any) => ({
      ...prev,
      health: healthData,
    }));
  }, [healthData, setFormData]);

  const handleHealthChange = (field: keyof HealthFormData, value: any) => {
    setHealthData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNextStep = () => {
    if (onNext) {
      onNext();
    }
  };

  return (
    <div className="space-y-8">
      {/* Section Exigences Alimentaires */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">🍽️</span>
          <h3 className="text-lg font-semibold text-slate-900">Exigences alimentaires</h3>
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Indiquez les restrictions ou préférences alimentaires nécessaires.
        </p>

        <div className="space-y-3">
          {[
            { value: "none", label: "Aucune restriction", desc: "Menu standard" },
            { value: "vegetarian", label: "Végétarien", desc: "Sans viande ni poisson" },
            { value: "halal", label: "Halal / Casher", desc: "Options alimentaires religieuses" },
            { value: "other", label: "Autre", desc: "Plan alimentaire personnalisé" },
          ].map((option) => (
            <label
              key={option.value}
              className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition ${
                healthData.dietaryRequirement === option.value
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-slate-300 bg-white hover:border-emerald-300"
              }`}
            >
              <input
                type="radio"
                name="dietary"
                value={option.value}
                checked={healthData.dietaryRequirement === option.value}
                onChange={(e) => handleHealthChange("dietaryRequirement", e.target.value)}
                className="w-4 h-4"
              />
              <div>
                <p className="font-semibold text-slate-900">{option.label}</p>
                <p className="text-xs text-slate-600">{option.desc}</p>
              </div>
            </label>
          ))}
        </div>

        {healthData.dietaryRequirement && (
          <div className="mt-4">
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Instructions alimentaires spécifiques
            </label>
            <textarea
              value={healthData.specificDietaryInstructions}
              onChange={(e) =>
                handleHealthChange("specificDietaryInstructions", e.target.value)
              }
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none text-slate-900"
              placeholder="Ex. sans produits laitiers, intolérant au lactose, sans gluten..."
              rows={3}
            />
          </div>
        )}
      </div>

      {/* Section Alerte Allergies */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-2">
          <AlertCircle className="text-red-600" size={24} />
          <h3 className="text-lg font-semibold text-slate-900">Alerte allergies</h3>
        </div>
        <p className="text-sm text-slate-600 mb-4">
          Votre enfant a-t-il des allergies connues ?
        </p>

        <div className="flex items-center gap-4 mb-6">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={healthData.allergyAlert}
              onChange={(e) => handleHealthChange("allergyAlert", e.target.checked)}
              className="w-5 h-5 rounded border-slate-300"
            />
            <span className="text-sm font-medium text-slate-800">
              L'enfant a des allergies connues
            </span>
          </label>
        </div>

        {healthData.allergyAlert && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Allergène principal
              </label>
              <select
                value={healthData.primaryTrigger}
                onChange={(e) => handleHealthChange("primaryTrigger", e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              >
                <option value="">Sélectionnez l'allergène principal</option>
                <option value="peanuts">Arachides</option>
                <option value="treenuts">Fruits à coque</option>
                <option value="dairy">Produits laitiers</option>
                <option value="shellfish">Crustacés</option>
                <option value="fish">Poisson</option>
                <option value="eggs">Oeufs</option>
                <option value="other">Autre</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Niveau de gravité
              </label>
              <div className="flex gap-3">
                {[
                  { value: "Mild", label: "Légère", color: "bg-yellow-100 border-yellow-300 text-yellow-800" },
                  { value: "Moderate", label: "Modérée", color: "bg-orange-100 border-orange-300 text-orange-800" },
                  {
                    value: "Severe / Anaphylaxis",
                    label: "Grave / Anaphylaxie",
                    color: "bg-red-100 border-red-300 text-red-800",
                  },
                ].map((level) => (
                  <button
                    key={level.value}
                    onClick={() => handleHealthChange("severityLevel", level.value)}
                    className={`px-4 py-2 border rounded font-semibold text-sm transition ${
                      healthData.severityLevel === level.value
                        ? `${level.color} border-2`
                        : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {level.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Symptômes de la réaction
              </label>
              <textarea
                value={healthData.reactionSymptoms}
                onChange={(e) => handleHealthChange("reactionSymptoms", e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none text-slate-900"
                placeholder="Ex. urticaire, difficultés respiratoires, gonflement..."
                rows={3}
              />
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 size={16} className="text-emerald-600" />
                <label className="block text-sm font-semibold text-slate-800">
                  Plan d'action d'urgence
                </label>
              </div>
              <textarea
                value={healthData.emergencyActionPlan}
                onChange={(e) => handleHealthChange("emergencyActionPlan", e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none text-slate-900"
                placeholder="Décrivez les étapes à suivre en cas de réaction..."
                rows={3}
              />
            </div>
          </div>
        )}
      </div>

      {/* Conditions médicales et médicaments */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">⚕️</span>
          <h3 className="text-lg font-semibold text-slate-900">Conditions médicales et médicaments</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Maladies chroniques
            </label>
            <textarea
              value={healthData.chronicConditions}
              onChange={(e) => handleHealthChange("chronicConditions", e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none text-slate-900"
              placeholder="Votre enfant a-t-il de l'asthme, du diabète ou d'autres affections ?"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Médicaments en cours
            </label>
            <textarea
              value={healthData.medications}
              onChange={(e) => handleHealthChange("medications", e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all resize-none text-slate-900"
              placeholder="Nom du médicament, dosage et fréquence"
              rows={3}
            />
          </div>
        </div>
      </div>

      {/* Médecin traitant */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl">👨‍⚕️</span>
          <h3 className="text-lg font-semibold text-slate-900">Médecin traitant</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Nom complet
            </label>
            <input
              type="text"
              value={healthData.pediatricianName}
              onChange={(e) => handleHealthChange("pediatricianName", e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              placeholder="Dr. Jane Smith"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Nom de la clinique
            </label>
            <input
              type="text"
              value={healthData.clinicName}
              onChange={(e) => handleHealthChange("clinicName", e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              placeholder="Pédiatrie Green Valley"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-800 mb-2">
              Numéro d'urgence
            </label>
            <input
              type="tel"
              value={healthData.emergencyPhone}
              onChange={(e) => handleHealthChange("emergencyPhone", e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              placeholder="(555) 000-0000"
            />
          </div>
        </div>
      </div>

      {!hideNav && (
        <div className="flex justify-between gap-4 pt-4">
          <button
            onClick={onBack}
            className="px-8 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-semibold"
          >
            ← Retour
          </button>
          <button
            onClick={handleNextStep}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md"
          >
            Continuer →
          </button>
        </div>
      )}
    </div>
  );
}
