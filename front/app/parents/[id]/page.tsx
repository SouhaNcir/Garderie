"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, Users, Phone, Mail, MapPin, Edit, User, Baby } from "lucide-react";
import { api } from "@/utils/api";

interface ParentDetail {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone_number?: string;
  address?: string;
  children?: Array<{ id: number; first_name: string; last_name: string; group?: string; gender_display?: string; birth_date?: string }>;
  created_at?: string;
  is_active?: boolean;
}

export default function ParentPreviewPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<ParentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const detail = await api.get<ParentDetail>(`/parents/${id}/`);
        setData(detail);
      } catch (err: any) {
        setError(err.message || "Impossible de charger le parent");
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
            <Link href="/parents" className="p-2 hover:bg-slate-100 rounded-lg transition">
              <ArrowLeft size={22} className="text-slate-600" />
            </Link>
            <h1 className="text-3xl font-bold text-slate-900">Parent</h1>
          </div>
          <div className="text-red-700 bg-red-50 border border-red-200 rounded-lg p-4">
            {error || "Parent introuvable"}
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

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <Link href="/parents" className="p-2 hover:bg-slate-100 rounded-lg transition">
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              Fiche parent / Tuteur
            </h1>
            <p className="text-slate-600 mt-1">Informations complètes du parent</p>
          </div>
          <button
            onClick={() => router.push(`/parents/modifier/${data.id}`)}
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
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 text-white">
                <div className="flex items-start gap-6">
                  <div className="w-24 h-24 rounded-xl bg-white shadow-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <User size={48} className="text-blue-500" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {data.first_name} {data.last_name}
                    </h2>
                    <div className="space-y-1 text-blue-50">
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
                    <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      data.is_active ? "bg-green-400 text-green-900" : "bg-slate-300 text-slate-700"
                    }`}>
                      {data.is_active !== false ? "Actif" : "Inactif"}
                    </div>
                    {data.created_at && (
                      <p className="text-xs text-blue-100 mt-2">
                        Inscrit le {new Date(data.created_at).toLocaleDateString("fr-FR")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Informations de contact */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Phone size={20} className="text-blue-500" />
                <h3 className="text-xl font-bold text-slate-900">Contact</h3>
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Email</p>
                  <p className="text-lg text-slate-900 flex items-center gap-2">
                    <Mail size={18} className="text-blue-500" />
                    {data.email || "-"}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-600 mb-1">Téléphone</p>
                  <p className="text-lg text-slate-900 flex items-center gap-2">
                    <Phone size={18} className="text-blue-500" />
                    {data.phone_number || "-"}
                  </p>
                </div>
                {data.address && (
                  <div>
                    <p className="text-sm font-semibold text-slate-600 mb-1">Adresse</p>
                    <p className="text-lg text-slate-900 flex items-center gap-2">
                      <MapPin size={18} className="text-blue-500" />
                      {data.address}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Enfants */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-200">
                <Baby size={20} className="text-emerald-600" />
                <h3 className="text-xl font-bold text-slate-900">Enfants</h3>
              </div>
              {data.children && data.children.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.children.map((c) => (
                    <div key={c.id} className="bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-4 hover:shadow-md transition">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-slate-900 text-lg">{c.first_name} {c.last_name}</p>
                          <p className="text-sm text-slate-600">{c.gender_display || ""}</p>
                        </div>
                        {c.group && (
                          <span className="bg-emerald-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                            {c.group}
                          </span>
                        )}
                      </div>
                      {c.birth_date && (
                        <p className="text-sm text-slate-600 mb-3">
                          {new Date(c.birth_date).toLocaleDateString("fr-FR")} ({getAge(c.birth_date)} ans)
                        </p>
                      )}
                      <Link
                        href={`/enfants/${c.id}`}
                        className="inline-block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition"
                      >
                        Voir la fiche →
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 bg-slate-50 p-4 rounded-lg">Aucun enfant lié à ce parent.</p>
              )}
            </div>
          </div>

          {/* Colonne latérale */}
          <div className="space-y-6">
            {/* Actions rapides */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-3">
              <h3 className="font-bold text-slate-900 mb-4">Actions rapides</h3>
              <Link
                href={`/parents/modifier/${data.id}`}
                className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Modifier les informations
              </Link>
              <Link
                href="/enfants/nouveau"
                className="block w-full text-center bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Ajouter un enfant
              </Link>
            </div>

            {/* Statistiques */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4">
              <h3 className="font-bold text-slate-900 mb-4">Résumé</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                  <span className="text-slate-700 font-medium">Enfants inscrits</span>
                  <span className="text-2xl font-bold text-emerald-600">
                    {data.children?.length || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
