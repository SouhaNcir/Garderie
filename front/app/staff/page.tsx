"use client";

import { useState, useEffect, useCallback } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { UserCheck, Plus, Trash2, Edit2, Eye } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface Staff {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  poste: string;
  groupe?: string;
  dateEmbauche?: string;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Check if user is authenticated
      const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
      if (!token) {
        setError("Vous devez être connecté pour voir le staff");
        setLoading(false);
        return;
      }
      
      const data = await api.get<any>("/staff/");
      const list = Array.isArray(data) ? data : data?.results || [];

      // If the backend is down, some gateways return an HTML string instead of JSON.
      if (!Array.isArray(list)) {
        throw new Error("Le serveur du staff ne répond pas (vérifiez le backend)");
      }

      const mapped: Staff[] = list.map((s: any) => ({
        id: String(s.id),
        nom: s.last_name || "",
        prenom: s.first_name || "",
        email: s.email || "",
        telephone: s.phone_number || "",
        poste: s.role_display || s.role || "",
        groupe: Array.isArray(s.groups) && s.groups.length ? s.groups.map((g: any) => g.name).join(", ") : "",
        dateEmbauche: s.hire_date,
      }));
      setStaff(mapped);
    } catch (err: any) {
      console.error("Staff fetch error:", err);
      // Handle authentication errors specifically
      if (err.message?.includes("Authentication credentials were not provided") || 
          err.message?.includes("credentials") ||
          err.message?.includes("401")) {
        setError("Vous devez être connecté pour voir le staff");
      } else if (err.message?.includes("<")) {
        // HTML error page
        setError("Impossible de charger le staff (backend indisponible)");
      } else {
        setError(err?.message || "Impossible de charger le staff");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleEditStaff = (memberData: Staff) => {
    // Naviguer vers la page de modification
    window.location.href = `/staff/modifier/${memberData.id}`;
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce membre ?")) return;
    try {
      await api.delete(`/staff/${id}/`);
      fetchStaff();
    } catch (err: any) {
      alert(err.message || "Suppression impossible");
    }
  };

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Staff</h1>
            <p className="text-slate-600">
              Gérez votre équipe et le personnel de la garderie
            </p>
          </div>
          <Link
            href="/staff/nouveau"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={20} />
            Ajouter un membre
          </Link>
        </div>

        {/* Content */}
        {error ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <div className="text-center">
              <div className="text-red-600 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Erreur de chargement</h3>
              <p className="text-red-700 mb-4">{error}</p>
              {error.includes("connecté") && (
                <Link
                  href="/login"
                  className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  Se connecter
                </Link>
              )}
              {!error.includes("connecté") && (
                <button
                  onClick={fetchStaff}
                  className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition"
                >
                  Réessayer
                </button>
              )}
            </div>
          </div>
        ) : staff.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <EmptyState
              icon={<UserCheck size={64} className="mx-auto" />}
              title="Aucun membre du staff"
              description="Commencez par ajouter les membres de votre équipe."
              buttonText="Ajouter un membre"
              onAddClick={() => (window.location.href = "/staff/nouveau")}
            />
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Table Header */}
            <div className="hidden md:grid md:grid-cols-12 gap-4 bg-gradient-to-r from-slate-50 to-slate-100 p-4 border-b border-slate-200">
              <div className="md:col-span-2">
                <h3 className="font-bold text-slate-900 text-sm">Nom</h3>
              </div>
              <div className="md:col-span-3">
                <h3 className="font-bold text-slate-900 text-sm">Email</h3>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-bold text-slate-900 text-sm">Téléphone</h3>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-bold text-slate-900 text-sm">Groupe</h3>
              </div>
              <div className="md:col-span-2">
                <h3 className="font-bold text-slate-900 text-sm">Rôle</h3>
              </div>
              <div className="md:col-span-1 flex justify-end">
                <h3 className="font-bold text-slate-900 text-sm">Actions</h3>
              </div>
            </div>

            {/* Table Rows */}
            <div className="divide-y divide-slate-200">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 p-4 hover:bg-slate-50 transition-colors items-center"
                >
                  {/* Mobile Label and Nom */}
                  <div className="md:col-span-2">
                    <p className="md:hidden text-xs font-semibold text-slate-500 mb-1">
                      Nom
                    </p>
                    <p className="font-semibold text-slate-900">
                      {member.prenom} {member.nom}
                    </p>
                  </div>

                  {/* Mobile Label and Email */}
                  <div className="md:col-span-3">
                    <p className="md:hidden text-xs font-semibold text-slate-500 mb-1">
                      Email
                    </p>
                    <p className="text-slate-700 truncate break-all">
                      {member.email}
                    </p>
                  </div>

                  {/* Mobile Label and Telephone */}
                  <div className="md:col-span-2">
                    <p className="md:hidden text-xs font-semibold text-slate-500 mb-1">
                      Téléphone
                    </p>
                    <p className="text-slate-700">{member.telephone}</p>
                  </div>

                  {/* Mobile Label and Groupe */}
                  <div className="md:col-span-2">
                    <p className="md:hidden text-xs font-semibold text-slate-500 mb-1">
                      Groupe
                    </p>
                    {member.poste === "Educator" && member.groupe ? (
                      <span className="inline-block bg-blue-100 text-blue-700 px-2 py-1 rounded text-sm font-medium">
                        {member.groupe}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-sm">-</span>
                    )}
                  </div>

                  {/* Mobile Label and Rôle */}
                  <div className="md:col-span-2">
                    <p className="md:hidden text-xs font-semibold text-slate-500 mb-1">
                      Rôle
                    </p>
                    <span className="inline-block bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-sm font-medium">
                      {member.poste}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="md:col-span-1 flex justify-end gap-2">
                    <Link
                      href={`/staff/${member.id}`}
                      className="p-2 text-slate-500 hover:text-emerald-600 transition hover:bg-emerald-50 rounded-lg"
                    >
                      <Eye size={18} />
                    </Link>
                    <button 
                      onClick={() => handleEditStaff(member)}
                      className="p-2 text-slate-500 hover:text-blue-600 transition hover:bg-blue-50 rounded-lg"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(member.id)}
                      className="p-2 text-slate-500 hover:text-red-600 transition hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
