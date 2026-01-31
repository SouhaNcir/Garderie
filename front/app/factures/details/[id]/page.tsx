"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { Invoice } from "@/types/invoice";
import { ArrowLeft, Edit2, Trash2, Printer } from "lucide-react";
import Link from "next/link";

export default function InvoiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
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

  const handleDelete = () => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette facture ?")) {
      const storedInvoices = localStorage.getItem("invoices");
      if (storedInvoices) {
        try {
          const invoices: Invoice[] = JSON.parse(storedInvoices);
          const updatedInvoices = invoices.filter(inv => inv.id !== invoiceId);
          localStorage.setItem("invoices", JSON.stringify(updatedInvoices));
          router.push("/factures");
        } catch (e) {
          console.error("Error deleting invoice:", e);
        }
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Paid":
        return "bg-green-100 text-green-700 border border-green-300";
      case "Partially Paid":
        return "bg-blue-100 text-blue-700 border border-blue-300";
      case "Overdue":
        return "bg-red-100 text-red-700 border border-red-300";
      case "Draft":
      default:
        return "bg-slate-100 text-slate-700 border border-slate-300";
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
        {/* Header with Actions */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/factures"
              className="p-2 hover:bg-slate-100 rounded-lg transition"
            >
              <ArrowLeft size={24} className="text-slate-600" />
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-slate-900">
                Facture {invoice.invoice_number}
              </h1>
              <p className="text-slate-600 mt-1">
                Détails complets de la facture
              </p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Printer size={18} />
              Imprimer
            </button>
            <Link
              href={`/factures/modifier/${invoice.id}`}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Edit2 size={18} />
              Modifier
            </Link>
            <button
              onClick={handleDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition flex items-center gap-2"
            >
              <Trash2 size={18} />
              Supprimer
            </button>
          </div>
        </div>

        {/* Invoice Content */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
          {/* Status Badge */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Facture N° {invoice.invoice_number}
              </h2>
              <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(invoice.status)}`}>
                {invoice.status}
              </span>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-600">Date d'émission</p>
              <p className="text-lg font-semibold text-slate-900">
                {new Date(invoice.issue_date).toLocaleDateString("fr-FR")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Client Information */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">� Informations Client</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600">Nom du service/client</p>
                  <p className="font-semibold text-slate-900">
                    {invoice.client_name}
                  </p>
                </div>
                {invoice.client_email && (
                  <div>
                    <p className="text-sm text-slate-600">Email</p>
                    <p className="text-slate-900">{invoice.client_email}</p>
                  </div>
                )}
                {invoice.client_phone && (
                  <div>
                    <p className="text-sm text-slate-600">Téléphone</p>
                    <p className="text-slate-900">{invoice.client_phone}</p>
                  </div>
                )}
                {invoice.client_address && (
                  <div>
                    <p className="text-sm text-slate-600">Adresse</p>
                    <p className="text-slate-900">{invoice.client_address}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Invoice Details */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📋 Détails de la facture</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600">Date de facture</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(invoice.invoice_date).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                {invoice.payment_terms && (
                  <div>
                    <p className="text-sm text-slate-600">Conditions de règlement</p>
                    <p className="text-slate-900">{invoice.payment_terms}</p>
                  </div>
                )}
                {invoice.object && (
                  <div>
                    <p className="text-sm text-slate-600">Objet</p>
                    <p className="text-slate-900">{invoice.object}</p>
                  </div>
                )}
                {invoice.payment_method && (
                  <div>
                    <p className="text-sm text-slate-600">Mode de paiement</p>
                    <p className="font-semibold text-green-700">{invoice.payment_method}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Line Items Section */}
          {invoice.line_items && invoice.line_items.length > 0 && (
            <div className="bg-amber-50 p-6 rounded-lg mb-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📦 Lignes de facturation</h3>
              
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-amber-300">
                      <th className="px-3 py-2 text-left text-sm font-semibold text-slate-900">Réf.</th>
                      <th className="px-3 py-2 text-left text-sm font-semibold text-slate-900">Désignation</th>
                      <th className="px-3 py-2 text-right text-sm font-semibold text-slate-900">Qté</th>
                      <th className="px-3 py-2 text-right text-sm font-semibold text-slate-900">PU TTC</th>
                      <th className="px-3 py-2 text-right text-sm font-semibold text-slate-900">Remise %</th>
                      <th className="px-3 py-2 text-right text-sm font-semibold text-slate-900">TVA %</th>
                      <th className="px-3 py-2 text-right text-sm font-semibold text-slate-900">Total TTC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.line_items.map((line) => (
                      <tr key={line.id} className="border-b border-amber-200">
                        <td className="px-3 py-3 text-sm text-slate-600">{line.reference || '-'}</td>
                        <td className="px-3 py-3 text-sm text-slate-900">{line.designation}</td>
                        <td className="px-3 py-3 text-sm text-right text-slate-600">{line.quantity}</td>
                        <td className="px-3 py-3 text-sm text-right text-slate-600">{line.unit_price.toFixed(2)} DA</td>
                        <td className="px-3 py-3 text-sm text-right text-slate-600">{line.discount}%</td>
                        <td className="px-3 py-3 text-sm text-right text-slate-600">{line.tax_rate}%</td>
                        <td className="px-3 py-3 text-sm text-right font-semibold text-slate-900">{line.total.toFixed(2)} DA</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Amounts Section */}
          <div className="bg-slate-50 p-6 rounded-lg mb-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">💰 Totaux</h3>
            
            <div className="space-y-3 max-w-md ml-auto">
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700">Sous-total HT:</span>
                <span className="font-semibold text-slate-900">
                  {invoice.subtotal_ht.toFixed(2)} DA
                </span>
              </div>
              
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700">Total TVA:</span>
                <span className="font-semibold text-slate-900">
                  {invoice.total_tax.toFixed(2)} DA
                </span>
              </div>

              {invoice.total_discount > 0 && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-700">Total remises:</span>
                  <span className="font-semibold text-orange-700">
                    -{invoice.total_discount.toFixed(2)} DA
                  </span>
                </div>
              )}
              
              <div className="flex justify-between items-center py-3 border-t-2 border-slate-300">
                <span className="text-lg font-bold text-slate-900">Total TTC:</span>
                <span className="text-2xl font-bold text-emerald-700">
                  {invoice.total_amount.toFixed(2)} DA
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-slate-50 p-6 rounded-lg mb-8">
              <h3 className="text-lg font-semibold text-slate-900 mb-3">📝 Notes</h3>
              <p className="text-slate-700 whitespace-pre-wrap">{invoice.notes}</p>
            </div>
          )}

          {/* Metadata */}
          <div className="mt-8 pt-6 border-t border-slate-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-slate-600">
              {invoice.created_at && (
                <div>
                  <span className="font-medium">Créée le:</span>{" "}
                  {new Date(invoice.created_at).toLocaleString("fr-FR")}
                </div>
              )}
              {invoice.updated_at && (
                <div>
                  <span className="font-medium">Dernière modification:</span>{" "}
                  {new Date(invoice.updated_at).toLocaleString("fr-FR")}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
