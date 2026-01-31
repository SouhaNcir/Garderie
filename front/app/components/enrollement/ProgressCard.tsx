export default function ProgressCard({ step }: { step: number }) {
  const percent = step * 25;

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h3 className="font-semibold mb-4">Progression de l’inscription</h3>
      <div className="text-3xl font-bold text-emerald-600">{percent}%</div>
      <p className="text-gray-500 mt-2">
        {step} sur 4 sections complétées
      </p>
    </div>
  );
}
