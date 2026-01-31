"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Users,
  Baby,
  UserCheck,
  FileText,
  Settings,
  CreditCard,
  Megaphone,
  DollarSign,
  ClipboardCheck,
  CalendarRange,
} from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: "/", label: "Dashboard", icon: BarChart3 },
    { href: "/enfants", label: "Enfants", icon: Baby },
    { href: "/staff", label: "Staff", icon: UserCheck },
    { href: "/planning", label: "Planning", icon: CalendarRange },
    { href: "/parents", label: "Parents", icon: Users },
    { href: "/presence", label: "Présence", icon: ClipboardCheck },
    { href: "/events", label: "Événements", icon: Megaphone },
    { href: "/paiements", label: "Paiements", icon: CreditCard },
    { href: "/factures", label: "Factures", icon: FileText },
    { href: "/finance", label: "Finance", icon: DollarSign },
    { href: "/parametres", label: "Paramètres", icon: Settings },
  ];

  return (
    <div className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 h-screen fixed left-0 top-0 flex flex-col text-white shadow-lg">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Baby size={24} />
          </div>
          <span>Garderie+</span>
        </h1>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-lg"
                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                }`}
              >
                <Icon size={20} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-slate-700">
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-white text-sm font-bold">
            AD
          </div>
          <div>
            <p className="text-sm font-semibold">Admin</p>
            <p className="text-xs text-slate-400">Garderie+</p>
          </div>
        </div>
      </div>
    </div>
  );
}
