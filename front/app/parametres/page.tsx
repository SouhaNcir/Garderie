"use client";

import { useState } from "react";
import MainLayout from "@/components/ui/MainLayout";
import { Settings, Bell, Globe2, Palette, ShieldCheck, Save, MapPin, Phone, Mail, Link as LinkIcon, Clock } from "lucide-react";

export default function ParametresPage() {
  const [language, setLanguage] = useState("fr");
  const [currency, setCurrency] = useState("DT");
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true });
  const [theme, setTheme] = useState("clair");
  const [saved, setSaved] = useState(false);
  const [nurseryInfo, setNurseryInfo] = useState({
    name: "Garderie Plus",
    address: "123 Avenue de la Paix, Tunis",
    phone: "+216 20 000 000",
    email: "contact@garderieplus.tn",
    website: "https://garderieplus.tn",
    hours: "Lun-Ven 07:30 - 18:30",
  });

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const toggle = (key: "email" | "sms" | "push") => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <MainLayout>
      <div className="p-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-sm text-slate-500 font-semibold uppercase tracking-wide flex items-center gap-2">
              <Settings size={16} />
              Espace admin
            </p>
            <h1 className="text-4xl font-bold text-slate-900">Parametres</h1>
            <p className="text-slate-600 mt-1">Gerer les preferences globales de l'application.</p>
          </div>
          <button
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg shadow-md transition"
          >
            <Save size={18} />
            Sauvegarder
          </button>
        </div>

        {saved && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-800 px-4 py-3 text-sm font-medium">
            Parametres enregistres (mode demonstration).
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bloc infos garderie */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <MapPin className="text-emerald-500" />
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Informations de la garderie</h2>
                <p className="text-slate-500 text-sm">Coordonnees et donnees essentielles visibles sur les documents.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Nom de l'etablissement</label>
                <input
                  value={nurseryInfo.name}
                  onChange={(e) => setNurseryInfo({ ...nurseryInfo, name: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Garderie Plus"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Numero de telephone</label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={nurseryInfo.phone}
                    onChange={(e) => setNurseryInfo({ ...nurseryInfo, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="+216 ..."
                  />
                </div>
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-semibold text-slate-700">Adresse complete</label>
                <div className="relative">
                  <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={nurseryInfo.address}
                    onChange={(e) => setNurseryInfo({ ...nurseryInfo, address: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Adresse postale"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Email</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={nurseryInfo.email}
                    onChange={(e) => setNurseryInfo({ ...nurseryInfo, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="contact@..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Site web</label>
                <div className="relative">
                  <LinkIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={nurseryInfo.website}
                    onChange={(e) => setNurseryInfo({ ...nurseryInfo, website: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="https://..."
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Horaires</label>
                <div className="relative">
                  <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={nurseryInfo.hours}
                    onChange={(e) => setNurseryInfo({ ...nurseryInfo, hours: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 pl-10 pr-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Ex: Lun-Ven 07:30 - 18:30"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Bloc langage et devise */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Globe2 className="text-blue-500" />
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Langue et devise</h2>
                <p className="text-slate-500 text-sm">Selectionner les preferences par defaut.</p>
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Langue</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="fr">Francais</option>
                <option value="en">Anglais</option>
                <option value="ar">Arabe</option>
              </select>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Devise par defaut</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="DT">Dinar Tunisien (DT)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="USD">Dollar (USD)</option>
              </select>
            </div>
          </div>

          {/* Bloc notifications */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Bell className="text-amber-500" />
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Notifications</h2>
                <p className="text-slate-500 text-sm">Activer ou desactiver les alertes.</p>
              </div>
            </div>
            <div className="space-y-3">
              {(
                [
                  { key: "email", label: "Email" },
                  { key: "sms", label: "SMS" },
                  { key: "push", label: "Notifications push" },
                ] as const
              ).map(({ key, label }) => (
                <label
                  key={key}
                  className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3 cursor-pointer hover:bg-slate-50"
                >
                  <span className="text-slate-800 font-medium">{label}</span>
                  <button
                    type="button"
                    onClick={() => toggle(key)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                      notifications[key] ? "bg-emerald-600" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                        notifications[key] ? "translate-x-5" : "translate-x-1"
                      }`}
                    />
                  </button>
                </label>
              ))}
            </div>
          </div>

          {/* Bloc apparence et securite */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center gap-3">
              <Palette className="text-purple-500" />
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Apparence et securite</h2>
                <p className="text-slate-500 text-sm">Personnaliser l'interface et la session.</p>
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Theme</label>
              <div className="flex gap-2">
                {[
                  { value: "clair", label: "Clair" },
                  { value: "sombre", label: "Sombre" },
                  { value: "auto", label: "Automatique" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setTheme(item.value)}
                    className={`flex-1 px-4 py-2 rounded-lg border transition font-semibold ${
                      theme === item.value
                        ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-slate-700">Session</label>
              <div className="rounded-lg border border-slate-200 p-4 flex items-center gap-3 bg-slate-50">
                <ShieldCheck className="text-emerald-500" />
                <div>
                  <p className="font-semibold text-slate-900">Mode securise</p>
                  <p className="text-sm text-slate-600">Deconnexion automatique apres inactivite prolongee.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
