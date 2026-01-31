"use client";

import { CheckCircle2 } from "lucide-react";

interface ReceiptProps {
  payment: {
    id: string;
    parentName: string;
    childName: string;
    amount: number;
    amountPaid: number;
    paymentType: string;
    status: string;
    paymentMethod: string;
    dueDate: string;
    paymentDate: string;
    reference: string;
    notes: string;
  };
}

export default function Receipt({ payment }: ReceiptProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-TN", {
      style: "currency",
      currency: "TND",
      minimumFractionDigits: 2,
    })
      .format(amount)
      .replace("TND", "DT");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const remainingAmount = payment.amount - payment.amountPaid;

  return (
    <div className="max-w-4xl mx-auto bg-white shadow-2xl rounded-2xl overflow-hidden print-receipt">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 p-10 text-white">
        <div className="flex justify-between items-start">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-white p-3 rounded-xl">
                <span className="text-4xl">🏫</span>
              </div>
              <div>
                <h1 className="text-3xl font-bold">Garderie Excellence</h1>
                <p className="text-emerald-100">Centre de garde d'enfants</p>
              </div>
            </div>
            <div className="text-sm text-emerald-100 space-y-1">
              <p>📍 123 Rue de l'Éducation, Paris 75001</p>
              <p>📞 +33 1 23 45 67 89</p>
              <p>✉️ contact@garderie-excellence.fr</p>
            </div>
          </div>
          <div className="text-right">
            <div className="bg-white text-emerald-700 px-6 py-3 rounded-xl inline-block">
              <p className="text-sm font-semibold">REÇU DE PAIEMENT</p>
              <p className="text-2xl font-bold">#{payment.reference || payment.id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-10">
        {/* Status Badge */}
        <div className="mb-8 flex justify-center">
          {payment.status === "Paid" ? (
            <div className="inline-flex items-center gap-3 bg-emerald-100 text-emerald-800 px-8 py-4 rounded-full border-2 border-emerald-300">
              <CheckCircle2 size={28} />
              <span className="text-xl font-bold">PAYÉ</span>
            </div>
          ) : payment.status === "Partially Paid" ? (
            <div className="inline-flex items-center gap-3 bg-blue-100 text-blue-800 px-8 py-4 rounded-full border-2 border-blue-300">
              <span className="text-xl font-bold">PARTIELLEMENT PAYÉ</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-3 bg-amber-100 text-amber-800 px-8 py-4 rounded-full border-2 border-amber-300">
              <span className="text-xl font-bold">EN ATTENTE</span>
            </div>
          )}
        </div>

        {/* Client Information */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="bg-slate-50 p-6 rounded-xl">
            <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">
              Informations client
            </h3>
            <div className="space-y-2">
              <p className="text-lg font-bold text-slate-900">{payment.parentName}</p>
              <p className="text-slate-700">
                <span className="font-semibold">Enfant:</span> {payment.childName}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-xl">
            <h3 className="text-sm font-semibold text-slate-600 uppercase mb-3">
              Détails du paiement
            </h3>
            <div className="space-y-2">
              <p className="text-slate-700">
                <span className="font-semibold">Type:</span> {payment.paymentType}
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Méthode:</span> {payment.paymentMethod}
              </p>
              <p className="text-slate-700">
                <span className="font-semibold">Date de paiement:</span>{" "}
                {formatDate(payment.paymentDate)}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Breakdown */}
        <div className="border-2 border-slate-200 rounded-xl overflow-hidden mb-8">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-100">
                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                  Description
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-slate-900">
                  Montant
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-slate-200">
                <td className="px-6 py-4 text-slate-700">
                  {payment.paymentType === "Tuition" && "Frais de scolarité"}
                  {payment.paymentType === "Extra" && "Activités extra"}
                  {payment.paymentType === "Penalty" && "Pénalité"}
                </td>
                <td className="px-6 py-4 text-right font-semibold text-slate-900">
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
              <tr className="border-t border-slate-200 bg-emerald-50">
                <td className="px-6 py-4 font-semibold text-emerald-700">
                  Montant payé
                </td>
                <td className="px-6 py-4 text-right font-bold text-emerald-700">
                  {formatCurrency(payment.amountPaid)}
                </td>
              </tr>
              {remainingAmount > 0 && (
                <tr className="border-t border-slate-200 bg-red-50">
                  <td className="px-6 py-4 font-semibold text-red-700">
                    Montant restant
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-red-700">
                    {formatCurrency(remainingAmount)}
                  </td>
                </tr>
              )}
              <tr className="border-t-2 border-slate-300 bg-slate-100">
                <td className="px-6 py-4 font-bold text-slate-900 text-lg">TOTAL</td>
                <td className="px-6 py-4 text-right font-bold text-slate-900 text-xl">
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Additional Information */}
        {payment.notes && (
          <div className="bg-blue-50 p-6 rounded-xl mb-8 border border-blue-200">
            <h3 className="text-sm font-semibold text-blue-900 uppercase mb-2">Notes</h3>
            <p className="text-blue-800">{payment.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t-2 border-slate-200 pt-8 mt-8">
          <div className="grid grid-cols-2 gap-8 text-sm text-slate-600">
            <div>
              <p className="font-semibold mb-2">Date d'échéance:</p>
              <p>{formatDate(payment.dueDate)}</p>
            </div>
            <div className="text-right">
              <p className="font-semibold mb-2">Date d'émission:</p>
              <p>{new Date().toLocaleDateString("fr-FR")}</p>
            </div>
          </div>

          <div className="mt-8 text-center text-sm text-slate-500">
            <p className="mb-2">Merci pour votre confiance !</p>
            <p>Ce reçu est généré électroniquement et ne nécessite pas de signature.</p>
          </div>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="bg-slate-100 p-6 text-center border-t border-slate-200">
        <p className="text-sm text-slate-600">
          © 2026 Garderie Excellence - Tous droits réservés
        </p>
      </div>
    </div>
  );
}
