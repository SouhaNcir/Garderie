"use client";

import { useState, useEffect } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { FileText, Plus, Trash2, Edit2, Eye } from "lucide-react";
import { Invoice } from "@/types/invoice";
import Link from "next/link";

export default function FacturesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Load data from localStorage
  useEffect(() => {
    const storedInvoices = localStorage.getItem("invoices");
    
    if (storedInvoices) {
      try {
        setInvoices(JSON.parse(storedInvoices));
      } catch (e) {
        console.error("Error loading invoices:", e);
      }
    }
  }, []);

  // Delete invoice
  const handleDelete = (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) {
      const updatedInvoices = invoices.filter((inv) => inv.id !== id);
      setInvoices(updatedInvoices);
      localStorage.setItem("invoices", JSON.stringify(updatedInvoices));
    }
  };

  // Filter invoices by search term
  const filteredInvoices = invoices.filter((invoice) => {
    const clientName = invoice.client_name.toLowerCase();
    const invoiceNumber = invoice.invoice_number.toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return clientName.includes(search) || invoiceNumber.includes(search);
  });

  // Calculate statistics
  const stats = {
    total: invoices.reduce((sum, inv) => sum + inv.total_amount, 0),
    count: invoices.length,
  };

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">💳 Factures</h1>
            <p className="text-slate-600">
              Gérez les factures et les paiements de la garderie
            </p>
          </div>
          <Link
            href="/factures/nouveau"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={20} />
            Nouvelle facture
          </Link>
        </div>

        {/* Stats */}
        {invoices.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-slate-600 text-sm font-medium">Total Facturé</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">
                {stats.total.toFixed(2)} DT
              </p>
              <p className="text-xs text-slate-500 mt-1">{stats.count} facture(s)</p>
            </div>
            
            <div className="bg-emerald-50 p-6 rounded-xl shadow-sm border border-emerald-200">
              <p className="text-emerald-700 text-sm font-medium">Factures Créées</p>
              <p className="text-3xl font-bold text-emerald-700 mt-2">
                {stats.count}
              </p>
              <p className="text-xs text-emerald-600 mt-1">facture(s) enregistrée(s)</p>
            </div>
          </div>
        )}

        {/* Search Bar */}
        {invoices.length > 0 && (
          <div className="mb-6">
            <input
              type="text"
              placeholder="🔍 Rechercher par numéro ou nom du service..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
            />
          </div>
        )}

        {/* Content */}
        {invoices.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <EmptyState
              icon={<FileText size={64} className="mx-auto" />}
              title="Aucune facture"
              description="Créez votre première facture pour commencer à gérer les paiements."
              buttonText="Nouvelle facture"
              onAddClick={() => window.location.href = "/factures/nouveau"}
            />
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Numéro
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Service/Client
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Montant Total
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((invoice) => (
                  <tr
                    key={invoice.id}
                    className="border-b border-slate-200 hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-900">
                        {invoice.invoice_number}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-900">
                        {invoice.client_name}
                      </p>
                      {invoice.client_email && (
                        <p className="text-xs text-slate-500 mt-1">
                          {invoice.client_email}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600">
                      {new Date(invoice.invoice_date).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="px-6 py-4">
                      <p className="font-bold text-emerald-700 text-lg">
                        {invoice.total_amount.toFixed(2)} DT
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/factures/details/${invoice.id}`}
                          className="p-2 text-slate-500 hover:text-emerald-600 transition"
                          title="Voir les détails"
                        >
                          <Eye size={18} />
                        </Link>
                        <Link 
                          href={`/factures/modifier/${invoice.id}`}
                          className="p-2 text-slate-500 hover:text-blue-600 transition"
                          title="Modifier"
                        >
                          <Edit2 size={18} />
                        </Link>
                        <button
                          onClick={() => handleDelete(invoice.id)}
                          className="p-2 text-slate-500 hover:text-red-600 transition"
                          title="Supprimer"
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
