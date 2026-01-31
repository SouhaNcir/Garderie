"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import InvoiceForm from "@/components/factures/InvoiceForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Invoice } from "@/types/invoice";

export default function NouvelleFacturePage() {
  const router = useRouter();

  const handleSave = (invoice: Invoice) => {
    // Save to localStorage
    const storedInvoices = localStorage.getItem("invoices");
    let invoices: Invoice[] = [];
    
    if (storedInvoices) {
      try {
        invoices = JSON.parse(storedInvoices);
      } catch (e) {
        console.error("Error loading invoices:", e);
      }
    }
    
    invoices.push(invoice);
    localStorage.setItem("invoices", JSON.stringify(invoices));
    
    // Redirect to invoices list
    router.push("/factures");
  };

  const handleCancel = () => {
    router.push("/factures");
  };

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/factures"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Nouvelle Facture
            </h1>
            <p className="text-slate-600 mt-1">
              Créer une nouvelle facture pour un service ou une agence
            </p>
          </div>
        </div>

        {/* Invoice Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <InvoiceForm onSave={handleSave} onCancel={handleCancel} />
        </div>
      </div>
    </MainLayout>
  );
}
