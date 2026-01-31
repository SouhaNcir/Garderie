export default function StepChildInfo({ onNext }: { onNext: () => void }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm">
      <h2 className="text-xl font-semibold mb-4">
        Étape 1 : Informations de l’enfant
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input className="input" placeholder="Prénom" />
        <input className="input" placeholder="Deuxième prénom (optionnel)" />
        <input className="input" placeholder="Nom" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <input type="date" className="input" />
        <div className="flex gap-4">
          <label><input type="radio" name="gender" /> Garcon</label>
          <label><input type="radio" name="gender" /> Fille</label>
        </div>
      </div>

      <div className="mt-6 text-right">
        <button
          onClick={onNext}
          className="bg-emerald-600 text-white px-6 py-2 rounded-lg hover:bg-emerald-700"
        >
          Continuer →
        </button>
      </div>
    </div>
  );
}
