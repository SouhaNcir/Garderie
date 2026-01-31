"use client";

import { useState, useEffect, useCallback } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { Users, Plus, Trash2, Edit2, Eye } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface Parent {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse?: string;
  enfants?: number;
}

export default function ParentsPage() {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get<any>('/parents/');
      const list = Array.isArray(data) ? data : data?.results || [];
      const mapped: Parent[] = list.map((p: any) => ({
        id: String(p.id),
        nom: p.last_name || "",
        prenom: p.first_name || "",
        email: p.email || "",
        telephone: p.phone_number || "",
        enfants: Array.isArray(p.children) ? p.children.length : p.children_count,
      }));
      setParents(mapped);
    } catch (err: any) {
      setError(err.message || 'Impossible de charger les parents');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParents();
  }, [fetchParents]);

  const handleDelete = async (id: string) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce parent ?")) return;
    try {
      await api.delete(`/parents/${id}/`);
      fetchParents();
    } catch (err: any) {
      alert(err.message || 'Suppression impossible');
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">
          <div className="text-center">Chargement...</div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Parents</h1>
            <p className="text-slate-600">
              Gérez les informations des parents et tuteurs
            </p>
          </div>
          <Link
            href="/parents/nouveau"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={20} />
            Ajouter un parent
          </Link>
        </div>

        {/* Content */}
        {error ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 text-red-700">
            {error}
          </div>
        ) : parents.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <EmptyState
              icon={<Users size={64} className="mx-auto" />}
              title="Aucun parent enregistré"
              description="Commencez par ajouter les informations des parents et tuteurs."
              buttonText="Ajouter un parent"
              onAddClick={() => (window.location.href = "/parents/nouveau")}
            />
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Nom
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Téléphone
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Enfants
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {parents.map((parent) => (
                  <tr
                    key={parent.id}
                    className="border-b border-slate-200 hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">
                        {parent.prenom} {parent.nom}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{parent.email}</td>
                    <td className="px-6 py-4 text-slate-600">
                      {parent.telephone}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {parent.enfants ?? "-"}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button 
                          onClick={() => window.location.href = `/parents/${parent.id}`}
                          className="p-2 text-slate-500 hover:text-emerald-600 transition"
                          title="Aperçu"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => window.location.href = `/parents/modifier/${parent.id}`}
                          className="p-2 text-slate-500 hover:text-blue-600 transition"
                          title="Modifier"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => handleDelete(parent.id)}
                          className="p-2 text-slate-500 hover:text-red-600 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
