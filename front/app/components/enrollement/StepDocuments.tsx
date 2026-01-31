export default function StepDocuments({ onBack }: any) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-semibold mb-4">
        Étape 4 : Documents requis
      </h2>

      <input type="file" className="mb-3" />
      <input type="file" className="mb-3" />

      <div className="flex justify-between mt-6 gap-4">
        <button onClick={onBack} className="px-6 py-2 rounded-lg border border-gray-300 bg-gray-100 hover:bg-gray-200">← Retour</button>
        <button className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700">
          Terminer l’inscription
        </button>
      </div>
    </div>
  );
}
