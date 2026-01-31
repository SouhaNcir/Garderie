"use client";

import { useEffect, useState } from "react";

import MainLayout from "@/components/ui/MainLayout";
import { api } from "@/utils/api";
import { Baby, Users, UserCheck, TrendingUp } from "lucide-react";

type DashboardStats = {
  children: { total: number };
  parents: { total: number };
  staff: { total: number };
};

type PaymentStats = {
  total_paid: number;
};

export default function Dashboard() {
  const [statsData, setStatsData] = useState<DashboardStats>({
    children: { total: 0 },
    parents: { total: 0 },
    staff: { total: 0 },
  });
  const [monthlyRevenue, setMonthlyRevenue] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const today = new Date();
        const month = today.getMonth() + 1; // JS months are 0-based
        const year = today.getFullYear();

        const [dashboard, payments] = await Promise.all([
          api.get<DashboardStats>("/dashboard/stats/"),
          api.get<PaymentStats>(`/payments/statistics/?year=${year}&month=${month}`),
        ]);

        setStatsData(dashboard);
        setMonthlyRevenue(Number(payments.total_paid ?? 0));
      } catch (err) {
        setError("Impossible de charger les statistiques");
        console.error(err);
      }
    };

    loadStats();
  }, []);

  const stats = [
    {
      icon: Baby,
      label: "Enfants",
      value: statsData.children.total.toString(),
      color: "bg-blue-100 text-blue-600",
    },
    {
      icon: Users,
      label: "Parents",
      value: statsData.parents.total.toString(),
      color: "bg-purple-100 text-purple-600",
    },
    {
      icon: UserCheck,
      label: "Staff",
      value: statsData.staff.total.toString(),
      color: "bg-emerald-100 text-emerald-600",
    },
    {
      icon: TrendingUp,
      label: "Revenu du mois",
      value: `${monthlyRevenue.toLocaleString("fr-FR")} DA`,
      color: "bg-amber-100 text-amber-600",
    },
  ];

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-600">
            Bienvenue dans votre espace de gestion
          </p>
        </div>

        {/* Stats Grid */}
        {error && (
          <div className="mb-4 rounded-lg bg-amber-100 border border-amber-200 text-amber-800 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all border border-slate-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-slate-600 text-sm font-medium">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color}`}>
                    <Icon size={24} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-3">Bienvenue à Garderie+</h2>
          <p className="text-emerald-100 mb-4">
            Votre plateforme complète de gestion de garderie. Gérez vos enfants,
            staff, parents et factures de manière simple et professionnelle.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <p className="font-semibold mb-1">📋 Gestion complète</p>
              <p className="text-sm text-emerald-100">
                Tous les outils pour gérer votre garderie
              </p>
            </div>
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <p className="font-semibold mb-1">🔒 Sécurisé</p>
              <p className="text-sm text-emerald-100">
                Vos données sont protégées et confidentielles
              </p>
            </div>
            <div className="bg-white bg-opacity-10 p-4 rounded-lg">
              <p className="font-semibold mb-1">⚡ Rapide</p>
              <p className="text-sm text-emerald-100">
                Interface intuitive et performante
              </p>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <a
            href="/enfants"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all border border-slate-200 hover:border-blue-300 cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition">
                <Baby className="text-blue-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Enfants</p>
                <p className="text-sm text-slate-600">Gérer les enfants</p>
              </div>
            </div>
          </a>

          <a
            href="/staff"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all border border-slate-200 hover:border-emerald-300 cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-100 rounded-lg group-hover:bg-emerald-200 transition">
                <UserCheck className="text-emerald-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Staff</p>
                <p className="text-sm text-slate-600">Gérer le personnel</p>
              </div>
            </div>
          </a>

          <a
            href="/parents"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all border border-slate-200 hover:border-purple-300 cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition">
                <Users className="text-purple-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Parents</p>
                <p className="text-sm text-slate-600">Gérer les parents</p>
              </div>
            </div>
          </a>

          <a
            href="/factures"
            className="bg-white p-6 rounded-xl shadow-sm hover:shadow-lg transition-all border border-slate-200 hover:border-amber-300 cursor-pointer group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-100 rounded-lg group-hover:bg-amber-200 transition">
                <TrendingUp className="text-amber-600" size={24} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">Factures</p>
                <p className="text-sm text-slate-600">Gérer les paiements</p>
              </div>
            </div>
          </a>
        </div>
      </div>
    </MainLayout>
  );
}
