"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MainLayout from "@/components/ui/MainLayout";
import { 
  ArrowLeft, Phone, Mail, User, Calendar, Users, 
  FileText, Download, AlertCircle, Heart, Utensils,
  MapPin, Edit, Pill, Stethoscope, Shield
} from "lucide-react";
import { api } from "@/utils/api";

interface ChildDetail {
  id: number;
  first_name: string;
  last_name: string;
  gender?: string;
  gender_display?: string;
  birth_date?: string;
  group?: string;
  parent?: { id: number; first_name: string; last_name: string; phone_number?: string; email?: string } | number;
  parent_name?: string;
  parent_phone?: string;
  educator?: { id: number; first_name: string; last_name: string } | number;
  educator_name?: string;
  allergies?: any[];
  medications?: any[];
  emergency_contacts?: any[];
  photo?: string | null;
  birth_certificate?: string | null;
  vaccination_record?: string | null;
  health_insurance_document?: string | null;
  pediatrician_name?: string;
  pediatrician_clinic?: string;
  pediatrician_phone?: string;
  chronic_conditions?: string;
  medical_notes?: string;
  dietary_preference?: string;
  dietary_instructions?: string;
  registration_date?: string;
  is_active?: boolean;
}

export default function EnfantPreviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<ChildDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await api.get<ChildDetail>(`/children/${id}/`);
        setData(detail as any);
      } catch (err: any) {
        setError(err.message || "Impossible de charger l'enfant");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">Chargement...</div>
      </MainLayout>
    );
  }

  if (error || !data) {
    return (
      <MainLayout>
        <div className="p-8 space-y-4">
          <div className="flex items-center gap-3">
            <Link href="/enfants" className="p-2 hover:bg-slate-100 rounded-lg transition">
              <ArrowLeft size={22} className="text-slate-600" />
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Enfant</h1>
          </div>
          <div className="text-red-700 bg-red-50 border border-red-200 rounded-lg p-4">
            {error || "Enfant introuvable"}
          </div>
        </div>
      </MainLayout>
    );
  }

  const getAge = (birthDate: string) => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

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

  const severityLabels: Record<string, string> = {
    mild: "Légère",
    moderate: "Modérée",
    severe: "Grave / Anaphylaxie",
  };

  const dietaryLabels: Record<string, string> = {
    no_restriction: "Aucune restriction",
    vegetarian: "Végétarien",
    halal_kosher: "Halal / Casher",
    other: "Autre",
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/enfants" className="p-2 hover:bg-slate-100 rounded-lg transition">
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              Fiche de renseignements
            </h1>
            <p className="text-slate-600 mt-1">Informations complètes de l'enfant</p>
          </div>
          <button
            onClick={() => router.push(`/enfants/modifier/${data.id}`)}
            className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition shadow-md flex items-center gap-2"
          >
            <Edit size={18} />
            Modifier
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carte identité avec photo */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-white">
                <div className="flex items-start gap-6">
                  <div className="w-32 h-32 rounded-xl bg-white shadow-lg overflow-hidden flex-shrink-0">
                    {data.photo ? (
                      <img
                        src={data.photo}
                        alt={`${data.first_name} ${data.last_name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
                        <User size={48} />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {data.first_name} {data.last_name}
                    </h2>
                    <div className="space-y-1 text-emerald-50">
                      <p className="flex items-center gap-2">
                        <Calendar size={16} />
                        {data.birth_date ? (
                          <>
                            {new Date(data.birth_date).toLocaleDateString("fr-FR")} 
                            <span className="ml-2 px-2 py-0.5 bg-white/20 rounded text-xs">
                              {getAge(data.birth_date)} ans
                            </span>
                          </>
                        ) : "-"}
                      </p>
                      <p className="flex items-center gap-2">
                        <User size={16} />
                        {data.gender_display || data.gender || "-"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Users size={16} />
                        Groupe: {data.group || "-"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      data.is_active ? "bg-green-400 text-green-900" : "bg-slate-300 text-slate-700"
                    }`}>
                      {data.is_active ? "Actif" : "Inactif"}
                    </div>
                    {data.registration_date && (
                      <p className="text-xs text-emerald-100 mt-2">
                        Inscrit le {new Date(data.registration_date).toLocaleDateString("fr-FR")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Informations médicales */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Heart size={20} className="text-red-500" />
                <h3 className="text-xl font-bold text-slate-900">Informations médicales</h3>
              </div>

              {/* Allergies */}
              {Array.isArray(data.allergies) && data.allergies.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={18} className="text-amber-600" />
                    <h4 className="font-semibold text-slate-900">Allergies</h4>
                  </div>
                  <div className="space-y-3">
                    {data.allergies.map((a: any, idx: number) => (
                      <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="font-semibold text-red-900">
                            {triggerLabels[a.trigger] || a.other_trigger || a.trigger || "Allergie"}
                          </div>
                          {a.severity && (
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              a.severity === "severe" ? "bg-red-600 text-white" :
                              a.severity === "moderate" ? "bg-amber-500 text-white" :
                              "bg-yellow-400 text-yellow-900"
                            }`}>
                              {severityLabels[a.severity] || a.severity}
                            </span>
                          )}
                        </div>
                        {a.reaction_symptoms && (
                          <p className="text-sm text-slate-700 mb-2">
                            <span className="font-semibold">Symptômes :</span> {a.reaction_symptoms}
                          </p>
                        )}
                        {a.emergency_action_plan && (
                          <div className="bg-white border border-red-300 rounded p-2 text-sm">
                            <span className="font-semibold text-red-900">Plan d'action :</span>
                            <p className="text-slate-700 mt-1">{a.emergency_action_plan}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-slate-600 bg-slate-50 p-3 rounded-lg">
                  <AlertCircle size={16} />
                  <span>Aucune allergie déclarée</span>
                </div>
              )}

              {/* Médicaments */}
              {Array.isArray(data.medications) && data.medications.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Pill size={18} className="text-blue-600" />
                    <h4 className="font-semibold text-slate-900">Médicaments</h4>
                  </div>
                  <div className="space-y-2">
                    {data.medications.map((m: any, idx: number) => (
                      <div key={idx} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="font-semibold text-blue-900">{m.name || "Médicament"}</p>
                        {m.dosage && <p className="text-sm text-slate-700">Dosage : {m.dosage}</p>}
                        {m.frequency && <p className="text-sm text-slate-700">Fréquence : {m.frequency}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Conditions chroniques */}
              {data.chronic_conditions && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Stethoscope size={18} className="text-purple-600" />
                    <h4 className="font-semibold text-slate-900">Conditions chroniques</h4>
                  </div>
                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                    <p className="text-slate-700">{data.chronic_conditions}</p>
                  </div>
                </div>
              )}

              {/* Notes médicales */}
              {data.medical_notes && (
                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-900">Notes médicales</h4>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <p className="text-slate-700">{data.medical_notes}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Alimentation */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Utensils size={20} className="text-orange-500" />
                <h3 className="text-xl font-bold text-slate-900">Régime alimentaire</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <span className="font-semibold text-slate-900">Préférence : </span>
                  <span className="text-slate-700">
                    {data.dietary_preference ? dietaryLabels[data.dietary_preference] || data.dietary_preference : "Non spécifié"}
                  </span>
                </div>
                {data.dietary_instructions && (
                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                    <p className="text-sm font-semibold text-orange-900 mb-1">Instructions spécifiques :</p>
                    <p className="text-slate-700">{data.dietary_instructions}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Contacts d'urgence */}
            {Array.isArray(data.emergency_contacts) && data.emergency_contacts.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <Shield size={20} className="text-indigo-600" />
                  <h3 className="text-xl font-bold text-slate-900">Contacts d'urgence</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {data.emergency_contacts.map((c: any, idx: number) => (
                    <div key={idx} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                      <p className="font-semibold text-indigo-900 mb-2">{c.full_name || "Contact"}</p>
                      <p className="text-sm text-slate-700 flex items-center gap-2">
                        <User size={14} />
                        {c.role || "-"}
                      </p>
                      <p className="text-sm text-slate-700 flex items-center gap-2">
                        <Phone size={14} />
                        {c.phone || "-"}
                      </p>
                      {c.notes && (
                        <p className="text-xs text-slate-600 mt-2 italic">{c.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            {/* Parent */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Users size={20} className="text-emerald-600" />
                <h3 className="text-lg font-bold text-slate-900">Parent / Tuteur</h3>
              </div>
              {typeof data.parent === "object" ? (
                <div className="space-y-3">
                  <p className="text-lg font-semibold text-slate-900">
                    {data.parent.first_name} {data.parent.last_name}
                  </p>
                  <div className="space-y-2 text-sm">
                    <p className="text-slate-700 flex items-center gap-2">
                      <Phone size={14} className="text-emerald-600" />
                      {data.parent.phone_number || data.parent_phone || "-"}
                    </p>
                    <p className="text-slate-700 flex items-center gap-2">
                      <Mail size={14} className="text-emerald-600" />
                      {data.parent.email || "-"}
                    </p>
                  </div>
                  <Link
                    href={`/parents/${data.parent.id}`}
                    className="inline-block mt-3 text-emerald-600 text-sm font-semibold hover:underline"
                  >
                    Voir la fiche parent →
                  </Link>
                </div>
              ) : (
                <p className="text-slate-700">{data.parent_name || "Non spécifié"}</p>
              )}
            </div>

            {/* Éducateur */}
            {(data.educator || data.educator_name) && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <User size={20} className="text-blue-600" />
                  <h3 className="text-lg font-bold text-slate-900">Éducateur assigné</h3>
                </div>
                <div className="space-y-2">
                  {typeof data.educator === "object" ? (
                    <p className="text-slate-900 font-semibold">
                      {data.educator.first_name} {data.educator.last_name}
                    </p>
                  ) : (
                    <p className="text-slate-700">{data.educator_name || "-"}</p>
                  )}
                </div>
              </div>
            )}

            {/* Pédiatre */}
            {(data.pediatrician_name || data.pediatrician_clinic || data.pediatrician_phone) && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <Stethoscope size={20} className="text-teal-600" />
                  <h3 className="text-lg font-bold text-slate-900">Pédiatre</h3>
                </div>
                <div className="space-y-2 text-sm">
                  {data.pediatrician_name && (
                    <p className="font-semibold text-slate-900">{data.pediatrician_name}</p>
                  )}
                  {data.pediatrician_clinic && (
                    <p className="text-slate-700 flex items-center gap-2">
                      <MapPin size={14} className="text-teal-600" />
                      {data.pediatrician_clinic}
                    </p>
                  )}
                  {data.pediatrician_phone && (
                    <p className="text-slate-700 flex items-center gap-2">
                      <Phone size={14} className="text-teal-600" />
                      {data.pediatrician_phone}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Documents */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <FileText size={20} className="text-slate-600" />
                <h3 className="text-lg font-bold text-slate-900">Documents</h3>
              </div>
              <div className="space-y-3">
                {data.birth_certificate ? (
                  <a
                    href={data.birth_certificate}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition group"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-slate-600" />
                      <span className="text-sm font-medium text-slate-900">Acte de naissance</span>
                    </div>
                    <Download size={16} className="text-slate-400 group-hover:text-emerald-600" />
                  </a>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-400 text-sm">
                    <FileText size={16} />
                    <span>Acte de naissance : Non fourni</span>
                  </div>
                )}

                {data.vaccination_record ? (
                  <a
                    href={data.vaccination_record}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition group"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-slate-600" />
                      <span className="text-sm font-medium text-slate-900">Carnet de vaccination</span>
                    </div>
                    <Download size={16} className="text-slate-400 group-hover:text-emerald-600" />
                  </a>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-400 text-sm">
                    <FileText size={16} />
                    <span>Carnet de vaccination : Non fourni</span>
                  </div>
                )}

                {data.health_insurance_document ? (
                  <a
                    href={data.health_insurance_document}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition group"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={16} className="text-slate-600" />
                      <span className="text-sm font-medium text-slate-900">Assurance santé</span>
                    </div>
                    <Download size={16} className="text-slate-400 group-hover:text-emerald-600" />
                  </a>
                ) : (
                  <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-400 text-sm">
                    <FileText size={16} />
                    <span>Assurance santé : Non fourni</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
