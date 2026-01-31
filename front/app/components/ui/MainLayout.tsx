"use client";

import Sidebar from "@/components/ui/Sidebar";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex">
      <Sidebar />
      <main className="ml-64 w-full min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {children}
      </main>
    </div>
  );
}
