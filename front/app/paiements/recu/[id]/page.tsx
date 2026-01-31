"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Printer, Download, CheckCircle2, Phone, Mail, MapPin, Calendar, User, Baby } from "lucide-react";
import Link from "next/link";
import { api } from "@/utils/api";

interface Payment {
  id: number;
  parent: number;
  parent_name?: string;
  child: number | null;
  child_name?: string;
  amount: number;
  amount_paid: number;
  payment_type: string;
  status: string;
  payment_method: string;
  due_date: string;
  payment_date: string | null;
  reference: string;
  notes: string;
}

interface Parent {
  id: number;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  address?: string;
}

export default function RecuPage() {
  const params = useParams();
  const router = useRouter();
  const [payment, setPayment] = useState<Payment | null>(null);
  const [parent, setParent] = useState<Parent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const paymentData = await api.get<Payment>(`/payments/${params.id}/`);
        setPayment(paymentData);

        // Charger les informations du parent
        if (paymentData.parent) {
          const parentData = await api.get<Parent>(`/parents/${paymentData.parent}/`);
          setParent(parentData);
        }
      } catch (err: any) {
        console.error("Erreur lors du chargement:", err);
        setError(err.message || "Impossible de charger le reçu");
      } finally {
        setLoading(false);
      }
    };

    if (params.id) {
      fetchData();
    }
  }, [params.id]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Pour un futur développement: générer un PDF
    handlePrint();
  };

  const getPaymentTypeLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      tuition: "Frais de scolarité",
      event_fee: "Frais d'événement",
      activity_fee: "Frais d'activité",
      other: "Autre",
    };
    return labels[type] || type;
  };

  const getPaymentMethodLabel = (method: string) => {
    const labels: { [key: string]: string } = {
      cash: "Espèces",
      card: "Carte bancaire",
      bank_transfer: "Virement bancaire",
      check: "Chèque",
      mobile_money: "Mobile Money",
    };
    return labels[method] || method;
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      paid: "Payé",
      pending: "En attente",
      partially_paid: "Partiellement payé",
      overdue: "En retard",
      cancelled: "Annulé",
    };
    return labels[status] || status;
  };

  // Helpers pour éviter les erreurs si l'API renvoie des chaînes (Decimal -> string)
  const formatMoney = (value: any) => {
    const num = Number(value || 0);
    const formatted = new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 2,
    }).format(Number.isNaN(num) ? 0 : num);

    return formatted.replace("TND", "DT");
  };

  const amountValue = Number(payment?.amount || 0);
  const amountPaidValue = Number(payment?.amount_paid || 0);
  const remainingValue = amountValue - amountPaidValue;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
        <p className="text-slate-600">Chargement du reçu...</p>
      </div>
    );
  }

  if (error || !payment) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Paiement introuvable"}</p>
          <Link
            href="/paiements"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Retour aux paiements
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Boutons d'action - cachés à l'impression */}
      <div className="print:hidden bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-8 py-4 flex items-center justify-between">
          <Link
            href="/paiements"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            <ArrowLeft size={20} />
            Retour aux paiements
          </Link>

          <div className="flex gap-3">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-medium transition shadow-sm"
            >
              <Download size={18} />
              Télécharger
            </button>
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition shadow-sm"
            >
              <Printer size={18} />
              Imprimer
            </button>
          </div>
        </div>
      </div>

      {/* Reçu */}
      <div className="min-h-screen bg-slate-100 print:bg-white p-8 print:p-0">
        <div
          ref={receiptRef}
          className="max-w-4xl mx-auto bg-white shadow-2xl print:shadow-none rounded-lg print:rounded-none overflow-hidden"
        >
          {/* En-tête avec logo et informations de la garderie */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 print:bg-blue-600 p-8 text-white">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-4xl font-bold mb-2">Garderie App</h1>
                <p className="text-blue-100 text-lg">Centre de la petite enfance</p>
              </div>
              <div className="text-right text-blue-100">
                <div className="flex items-center gap-2 justify-end mb-1">
                  <MapPin size={16} />
                  <span>123 Rue de la Garderie, Ville</span>
                </div>
                <div className="flex items-center gap-2 justify-end mb-1">
                  <Phone size={16} />
                  <span>+212 6XX XX XX XX</span>
                </div>
                <div className="flex items-center gap-2 justify-end">
                  <Mail size={16} />
                  <span>contact@garderieapp.ma</span>
                </div>
              </div>
            </div>
          </div>

          {/* Badge de statut */}
          <div className="px-8 pt-6 pb-4 border-b border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-1">Reçu de Paiement</h2>
                <p className="text-slate-600">
                  Référence: <span className="font-semibold text-slate-900">{payment.reference || `PAY-${payment.id.toString().padStart(6, '0')}`}</span>
                </p>
              </div>
              {payment.status === 'paid' && (
                <div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg">
                  <CheckCircle2 size={20} />
                  <span className="font-semibold">Payé</span>
                </div>
              )}
            </div>
          </div>

          {/* Informations du parent et de l'enfant */}
          <div className="p-8 grid grid-cols-2 gap-8 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <User size={16} />
                Informations du parent
              </h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="font-semibold text-slate-900 text-lg mb-2">
                  {parent ? `${parent.first_name} ${parent.last_name}` : payment.parent_name || `Parent #${payment.parent}`}
                </p>
                {parent?.email && (
                  <p className="text-slate-600 mb-1 flex items-center gap-2">
                    <Mail size={14} />
                    {parent.email}
                  </p>
                )}
                {parent?.phone && (
                  <p className="text-slate-600 mb-1 flex items-center gap-2">
                    <Phone size={14} />
                    {parent.phone}
                  </p>
                )}
                {parent?.address && (
                  <p className="text-slate-600 flex items-start gap-2">
                    <MapPin size={14} className="mt-1" />
                    {parent.address}
                  </p>
                )}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
                <Baby size={16} />
                Informations de l'enfant
              </h3>
              <div className="bg-slate-50 p-4 rounded-lg">
                <p className="font-semibold text-slate-900 text-lg mb-2">
                  {payment.child_name || (payment.child ? `Enfant #${payment.child}` : "Non spécifié")}
                </p>
              </div>
            </div>
          </div>

          {/* Détails du paiement */}
          <div className="p-8 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4 flex items-center gap-2">
              <Calendar size={16} />
              Détails du paiement
            </h3>
            
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Type de paiement:</span>
                <span className="font-semibold text-slate-900">{getPaymentTypeLabel(payment.payment_type)}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Méthode de paiement:</span>
                <span className="font-semibold text-slate-900">{getPaymentMethodLabel(payment.payment_method)}</span>
              </div>
              
              {payment.payment_date && (
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">Date de paiement:</span>
                  <span className="font-semibold text-slate-900">
                    {new Date(payment.payment_date).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </span>
                </div>
              )}
              
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Date d'échéance:</span>
                <span className="font-semibold text-slate-900">
                  {new Date(payment.due_date).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric'
                  })}
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-slate-200">
                <span className="text-slate-600">Statut:</span>
                <span className="font-semibold text-slate-900">{getStatusLabel(payment.status)}</span>
              </div>
            </div>
          </div>

          {/* Montants */}
          <div className="p-8 bg-slate-50">
            <div className="space-y-4">
              <div className="flex justify-between text-lg">
                <span className="text-slate-600">Montant total:</span>
                <span className="font-semibold text-slate-900">{formatMoney(amountValue)}</span>
              </div>
              
              {payment.status === 'partially_paid' && (
                <>
                  <div className="flex justify-between text-lg">
                    <span className="text-slate-600">Montant payé:</span>
                    <span className="font-semibold text-emerald-600">{formatMoney(amountPaidValue)}</span>
                  </div>
                  <div className="flex justify-between text-lg pt-2 border-t border-slate-300">
                    <span className="text-slate-600">Reste à payer:</span>
                    <span className="font-semibold text-orange-600">
                      {formatMoney(remainingValue)}
                    </span>
                  </div>
                </>
              )}
              
              {payment.status === 'paid' && (
                <div className="pt-4 border-t-2 border-emerald-500">
                  <div className="flex justify-between text-2xl">
                    <span className="font-bold text-slate-900">Montant payé:</span>
                    <span className="font-bold text-emerald-600">{formatMoney(amountPaidValue)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          {payment.notes && (
            <div className="p-8 border-t border-slate-200">
              <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">Notes</h3>
              <p className="text-slate-700">{payment.notes}</p>
            </div>
          )}

          {/* Pied de page */}
          <div className="p-8 bg-slate-100 print:bg-slate-50 border-t border-slate-200">
            <div className="text-center text-slate-600 text-sm">
              <p className="mb-2">Merci pour votre confiance!</p>
              <p className="text-xs text-slate-500">
                Ce reçu a été généré électroniquement le {new Date().toLocaleDateString('fr-FR', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })} à {new Date().toLocaleTimeString('fr-FR', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                Pour toute question, contactez-nous: contact@garderieapp.ma | +212 6XX XX XX XX
              </p>
            </div>
          </div>

          {/* Signature (optionnel) */}
          <div className="p-8 pt-12 print:block hidden">
            <div className="flex justify-between items-end">
              <div className="text-center">
                <div className="border-t-2 border-slate-400 w-48 mb-2"></div>
                <p className="text-sm text-slate-600">Signature du parent</p>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-slate-400 w-48 mb-2"></div>
                <p className="text-sm text-slate-600">Signature de la garderie</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Styles pour l'impression */}
      <style jsx global>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          @page {
            margin: 1cm;
            size: A4;
          }
        }
      `}</style>
    </>
  );
}
