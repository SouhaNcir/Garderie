"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import InvoiceForm from "@/components/factures/InvoiceForm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Invoice } from "@/types/invoice";

export default function ModifierFacturePage() {
  const router = useRouter();
  const params = useParams();
  const invoiceId = params?.id as string;
  
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load invoice data
    const storedInvoices = localStorage.getItem("invoices");
    
    if (storedInvoices) {
      try {
        const invoices: Invoice[] = JSON.parse(storedInvoices);
        const foundInvoice = invoices.find(inv => inv.id === invoiceId);
        
        if (foundInvoice) {
          setInvoice(foundInvoice);
        }
      } catch (e) {
        console.error("Error loading invoice:", e);
      }
    }
    
    setLoading(false);
  }, [invoiceId]);

  const handleSave = (updatedInvoice: Invoice) => {
    // Update in localStorage
    const storedInvoices = localStorage.getItem("invoices");
    
    if (storedInvoices) {
      try {
        const invoices: Invoice[] = JSON.parse(storedInvoices);
        const updatedInvoices = invoices.map(inv => 
          inv.id === updatedInvoice.id ? updatedInvoice : inv
        );
        localStorage.setItem("invoices", JSON.stringify(updatedInvoices));
        
        // Redirect to invoices list
        router.push("/factures");
      } catch (e) {
        console.error("Error updating invoice:", e);
      }
    }
  };

  const handleCancel = () => {
    router.push("/factures");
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

  if (!invoice) {
    return (
      <MainLayout>
        <div className="p-8">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-700 font-semibold">Facture introuvable</p>
            <Link href="/factures" className="text-emerald-600 hover:underline mt-2 inline-block">
              Retour aux factures
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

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
              Modifier la Facture {invoice.invoice_number}
            </h1>
            <p className="text-slate-600 mt-1">
              Mettre à jour les informations de la facture
            </p>
          </div>
        </div>

        {/* Invoice Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          <InvoiceForm invoice={invoice} onSave={handleSave} onCancel={handleCancel} />
        </div>
      </div>
    </MainLayout>
  );
}
