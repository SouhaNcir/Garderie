"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { api } from "@/utils/api";
import Link from "next/link";
import { 
  ArrowLeft, 
  Phone, 
  Mail, 
  MapPin, 
  Edit, 
  User, 
  Briefcase, 
  DollarSign, 
  Calendar, 
  FileText, 
  Download, 
  CreditCard, 
  AlertCircle
} from "lucide-react";

interface EmergencyContact {
  full_name: string;
  role: string;
  phone: string;
  notes?: string;
}

interface Child {
  id: number;
  first_name: string;
  last_name: string;
  birth_date: string;
}

interface Group {
  id: number;
  name: string;
  children?: Child[];
}

interface StaffDetail {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  role: string;
  role_display: string;
  street_address?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  cin_card?: string;
  passport_number?: string;
  monthly_salary?: string;
  hire_date?: string;
  is_active?: boolean;
  groups?: Group[];
  emergency_contacts?: EmergencyContact[];
  cv?: string;
  certificate?: string;
  diploma?: string;
  created_at?: string;
}

export default function StaffDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<StaffDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const result = await api.get<StaffDetail>(`/staff/${params.id}/`);
        setData(result);
      } catch (err) {
        console.error(err);
        alert("Impossible de charger les données du staff");
      } finally {
        setLoading(false);
      }
    };
    fetchStaff();
  }, [params.id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Chargement...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!data) {
    return (
      <MainLayout>
        <div className="p-8">
          <p className="text-red-600">Staff introuvable</p>
        </div>
      </MainLayout>
    );
  }

  const fullAddress = [
    data.street_address,
    data.city,
    data.state,
    data.postal_code
  ].filter(Boolean).join(", ");

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 2,
    })
      .format(amount)
      .replace("TND", "DT");

  const getRoleBadgeColor = (role: string) => {
    switch(role) {
      case 'director':
        return 'bg-purple-100 text-purple-700';
      case 'educator':
        return 'bg-blue-100 text-blue-700';
      case 'assistant':
        return 'bg-emerald-100 text-emerald-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/staff" className="p-2 hover:bg-slate-100 rounded-lg transition">
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              Fiche de renseignement
            </h1>
            <p className="text-slate-600 mt-1">Personnel de la garderie</p>
          </div>
          <button
            onClick={() => router.push(`/staff/modifier/${data.id}`)}
            className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition shadow-md flex items-center gap-2"
          >
            <Edit size={18} />
            Modifier
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Colonne principale */}
          <div className="lg:col-span-2 space-y-6">
            {/* Carte identité */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 p-6 text-white">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-xl bg-white shadow-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <User size={48} className="text-emerald-500" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {data.first_name} {data.last_name}
                    </h2>
                    <div className="space-y-1 text-emerald-50">
                      <p className="flex items-center gap-2">
                        <Phone size={16} />
                        {data.phone_number || "Non renseigné"}
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail size={16} />
                        {data.email || "Non renseigné"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold mb-2 ${
                      data.is_active !== false ? "bg-green-400 text-green-900" : "bg-slate-300 text-slate-700"
                    }`}>
                      {data.is_active !== false ? "Actif" : "Inactif"}
                    </div>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getRoleBadgeColor(data.role)}`}>
                      {data.role_display || data.role}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Informations professionnelles */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Briefcase size={20} className="text-emerald-500" />
                <h3 className="text-xl font-bold text-slate-900">Informations professionnelles</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Rôle</p>
                  <p className="text-lg text-slate-900">
                    {data.role_display || data.role}
                  </p>
                </div>
                {data.hire_date && (
                  <div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">Date d'embauche</p>
                    <p className="text-lg text-slate-900 flex items-center gap-2">
                      <Calendar size={18} className="text-emerald-500" />
                      {new Date(data.hire_date).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                )}
                {data.monthly_salary && (
                  <div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">Salaire mensuel</p>
                    <p className="text-lg text-slate-900 flex items-center gap-2">
                      <DollarSign size={18} className="text-emerald-500" />
                      {formatCurrency(Number(data.monthly_salary || 0))}
                    </p>
                  </div>
                )}
                {data.groups && data.groups.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">Groupes assignés</p>
                    <div className="flex flex-wrap gap-2">
                      {data.groups.map((g) => (
                        <span
                          key={g.id}
                          className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-semibold"
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Informations de contact */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Phone size={20} className="text-emerald-500" />
                <h3 className="text-xl font-bold text-slate-900">Contact</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Email</p>
                  <p className="text-lg text-slate-900 flex items-center gap-2">
                    <Mail size={18} className="text-emerald-500" />
                    {data.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Téléphone</p>
                  <p className="text-lg text-slate-900 flex items-center gap-2">
                    <Phone size={18} className="text-emerald-500" />
                    {data.phone_number || "-"}
                  </p>
                </div>
                {fullAddress && (
                  <div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">Adresse</p>
                    <p className="text-lg text-slate-900 flex items-center gap-2">
                      <MapPin size={18} className="text-emerald-500" />
                      {fullAddress}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Identification */}
            {(data.cin_card || data.passport_number) && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <CreditCard size={20} className="text-emerald-500" />
                  <h3 className="text-xl font-bold text-slate-900">Identification</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.cin_card && (
                    <div>
                      <p className="text-sm font-semibold text-slate-600 mb-1">Carte CIN</p>
                      <p className="text-lg text-slate-900">{data.cin_card}</p>
                    </div>
                  )}
                  {data.passport_number && (
                    <div>
                      <p className="text-sm font-semibold text-slate-600 mb-1">Passeport</p>
                      <p className="text-lg text-slate-900">{data.passport_number}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Contacts d'urgence */}
            {data.emergency_contacts && data.emergency_contacts.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <AlertCircle size={20} className="text-red-500" />
                  <h3 className="text-xl font-bold text-slate-900">Contacts d'urgence</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.emergency_contacts.map((contact, idx) => (
                    <div key={idx} className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle size={18} className="text-red-600" />
                        <p className="font-bold text-slate-900">{contact.full_name}</p>
                      </div>
                      <p className="text-sm text-slate-600 mb-1">
                        <span className="font-semibold">Relation:</span> {contact.role || "-"}
                      </p>
                      <p className="text-sm text-slate-600 mb-1 flex items-center gap-2">
                        <Phone size={14} className="text-red-500" />
                        {contact.phone || "-"}
                      </p>
                      {contact.notes && (
                        <p className="text-sm text-slate-600 mt-2 italic">{contact.notes}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Groupes assignés */}
            {data.groups && data.groups.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                  <Briefcase size={20} className="text-blue-500" />
                  <h3 className="text-xl font-bold text-slate-900">Groupes assignés</h3>
                </div>
                <div className="space-y-4">
                  {data.groups.map((group) => (
                    <div
                      key={group.id}
                      className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-bold text-sm">
                            {group.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-slate-900 text-lg">{group.name}</p>
                          <p className="text-xs text-slate-600">
                            {group.children && group.children.length > 0
                              ? `${group.children.length} enfant${group.children.length > 1 ? 's' : ''}`
                              : 'Aucun enfant'}
                          </p>
                        </div>
                      </div>
                      {group.children && group.children.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-blue-200">
                          <p className="text-xs font-semibold text-slate-600 mb-2">Liste des enfants :</p>
                          <div className="space-y-1">
                            {group.children.map((child) => (
                              <Link
                                key={child.id}
                                href={`/enfants/${child.id}`}
                                className="flex items-center justify-between p-2 bg-white hover:bg-blue-100 rounded-lg transition text-sm group"
                              >
                                <span className="font-medium text-slate-800 group-hover:text-blue-700">
                                  {child.first_name} {child.last_name}
                                </span>
                                {child.birth_date && (
                                  <span className="text-xs text-slate-500">
                                    {new Date().getFullYear() - new Date(child.birth_date).getFullYear()} ans
                                  </span>
                                )}
                              </Link>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">{/* Actions rapides */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-3">
              <h3 className="font-bold text-slate-900 mb-4">Actions rapides</h3>
              <button
                onClick={() => router.push(`/staff/modifier/${data.id}`)}
                className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Modifier les informations
              </button>
            </div>

            {/* Documents */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <FileText size={20} className="text-emerald-500" />
                <h3 className="font-bold text-slate-900">Documents</h3>
              </div>
              <div className="space-y-3">
                {data.cv ? (
                  <a
                    href={data.cv}
                    download
                    className="flex items-center justify-between p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition border border-blue-200"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-blue-600" />
                      <span className="text-sm font-semibold text-blue-900">CV</span>
                    </div>
                    <Download size={16} className="text-blue-600" />
                  </a>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-500">
                    Aucun CV
                  </div>
                )}

                {data.certificate ? (
                  <a
                    href={data.certificate}
                    download
                    className="flex items-center justify-between p-3 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition border border-emerald-200"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-emerald-600" />
                      <span className="text-sm font-semibold text-emerald-900">Certificat</span>
                    </div>
                    <Download size={16} className="text-emerald-600" />
                  </a>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-500">
                    Aucun certificat
                  </div>
                )}

                {data.diploma ? (
                  <a
                    href={data.diploma}
                    download
                    className="flex items-center justify-between p-3 bg-purple-50 hover:bg-purple-100 rounded-lg transition border border-purple-200"
                  >
                    <div className="flex items-center gap-2">
                      <FileText size={18} className="text-purple-600" />
                      <span className="text-sm font-semibold text-purple-900">Diplôme</span>
                    </div>
                    <Download size={16} className="text-purple-600" />
                  </a>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-lg text-sm text-slate-500">
                    Aucun diplôme
                  </div>
                )}
              </div>
            </div>

            {/* Statistiques */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <h3 className="font-bold text-slate-900 mb-4">Informations</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <span className="text-slate-700 font-medium">Statut</span>
                  <span className={`text-sm font-bold ${
                    data.is_active !== false ? "text-green-600" : "text-slate-500"
                  }`}>
                    {data.is_active !== false ? "Actif" : "Inactif"}
                  </span>
                </div>
                {data.created_at && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <span className="text-slate-700 font-medium">Créé le</span>
                    <span className="text-sm font-bold text-blue-600">
                      {new Date(data.created_at).toLocaleDateString("fr-FR")}
                    </span>
                  </div>
                )}
                {data.groups && (
                  <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                    <span className="text-slate-700 font-medium">Groupes</span>
                    <span className="text-sm font-bold text-purple-600">
                      {data.groups.length}
                    </span>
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
