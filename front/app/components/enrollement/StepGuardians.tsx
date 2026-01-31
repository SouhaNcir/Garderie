import { useState, useEffect } from "react";
import { Plus, Trash2, CheckCircle2, Phone, User } from "lucide-react";
import { api } from "@/utils/api";

interface Parent {
  id: string;
  nom: string;
  telephone: string;
  email: string;
}

interface EmergencyContact {
  id: string;
  nom: string;
  role: string;
  telephone: string;
}

export default function StepGuardians({ formData, setFormData, onNext, onBack }: any) {
  const [parents, setParents] = useState<Parent[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>(
    formData?.emergencyContacts || []
  );
  const [showAddEmergency, setShowAddEmergency] = useState(false);
  const [newEmergencyContact, setNewEmergencyContact] = useState({
    nom: "",
    role: "",
    telephone: "",
  });
  const [showNewParentForm, setShowNewParentForm] = useState(false);
  const [addingParent, setAddingParent] = useState(false);
  const [createParentError, setCreateParentError] = useState<string | null>(null);
  const [newParent, setNewParent] = useState({
    nom: "",
    prenom: "",
    telephone: "",
    email: "",
    rue: "",
    ville: "",
    province: "",
    codePostal: "",
  });

  // Charger les parents depuis le backend
  useEffect(() => {
    (async () => {
      try {
        const data = await api.get<any>("/parents/");
        const list = Array.isArray(data) ? data : data?.results || [];
        const mapped: Parent[] = list.map((p: any) => ({
          id: String(p.id),
          nom: p.full_name || `${p.first_name || ""} ${p.last_name || ""}`.trim(),
          telephone: p.phone_number || "",
          email: p.email || "",
        }));
        setParents(mapped);
      } catch (err) {
        console.error("Erreur lors du chargement des parents", err);
      }
    })();
  }, []);

  // Pré-sélectionner le parent existant (édition) lorsque la liste est chargée
  useEffect(() => {
    if (formData?.parentId && parents.length) {
      setSelectedParentId(formData.parentId);
      const existing = parents.find((p) => p.id === formData.parentId);
      if (existing) {
        setFormData((prev: any) => ({
          ...prev,
          parentId: existing.id,
          nomParent: existing.nom,
          telephone: existing.telephone,
          email: existing.email,
        }));
      }
    }
  }, [formData?.parentId, parents, setFormData]);

  // When a parent is selected, fill the form data
  const handleSelectParent = (parentId: string) => {
    setSelectedParentId(parentId);
    const selected = parents.find((p) => p.id === parentId);
    if (selected) {
      setFormData((prev: any) => ({
        ...prev,
        parentId: selected.id,
        nomParent: selected.nom,
        telephone: selected.telephone,
        email: selected.email,
      }));
    }
  };

  const handleCreateParent = async () => {
    const newErrors: { [key: string]: string } = {};
    if (!newParent.prenom.trim()) newErrors.newParentPrenom = "Prénom obligatoire";
    if (!newParent.nom.trim()) newErrors.newParentNom = "Nom obligatoire";
    if (!newParent.telephone.trim()) newErrors.newParentTelephone = "Téléphone obligatoire";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setAddingParent(true);
      setCreateParentError(null);
      const response = await api.post(
        "/parents/",
        JSON.stringify({
          first_name: newParent.prenom,
          last_name: newParent.nom,
          email: newParent.email,
          phone_number: newParent.telephone,
          address: [newParent.rue, newParent.ville, newParent.province, newParent.codePostal]
            .filter(Boolean)
            .join(", "),
        }),
        {
          headers: { "Content-Type": "application/json" },
          auth: true,
        }
      );

      const created: Parent = {
        id: String(response.id || response.data?.id || Date.now()),
        nom:
          response.full_name ||
          response.data?.full_name ||
          `${newParent.prenom} ${newParent.nom}`.trim(),
        telephone: response.phone_number || response.data?.phone_number || newParent.telephone,
        email: response.email || response.data?.email || newParent.email,
      };

      const updatedParents = [created, ...parents];
      setParents(updatedParents);
      setShowNewParentForm(false);
      setNewParent({
        nom: "",
        prenom: "",
        telephone: "",
        email: "",
        rue: "",
        ville: "",
        province: "",
        codePostal: "",
      });
      handleSelectParent(created.id);
    } catch (err: any) {
      setCreateParentError(err?.message || "Impossible de créer le parent");
    } finally {
      setAddingParent(false);
    }
  };

  // Ajout/suppression de parent désactivés ici : ils doivent être créés dans le backend.

  // Add emergency contact
  const handleAddEmergencyContact = () => {
    const newErrors: { [key: string]: string } = {};

    if (!newEmergencyContact.nom.trim()) {
      newErrors.emergencyNom = "Le nom est obligatoire";
    }
    if (!newEmergencyContact.role.trim()) {
      newErrors.emergencyRole = "Le rôle est obligatoire";
    }
    if (!newEmergencyContact.telephone.trim()) {
      newErrors.emergencyTelephone = "Le téléphone est obligatoire";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      const contact: EmergencyContact = {
        id: Date.now().toString(),
        nom: newEmergencyContact.nom,
        role: newEmergencyContact.role,
        telephone: newEmergencyContact.telephone,
      };

      const updatedContacts = [...emergencyContacts, contact];
      setEmergencyContacts(updatedContacts);
      
      // Update formData with emergency contacts
      setFormData((prev: any) => ({
        ...prev,
        emergencyContacts: updatedContacts,
      }));

      // Reset form
      setNewEmergencyContact({ nom: "", role: "", telephone: "" });
      setShowAddEmergency(false);
      setErrors({});
    }
  };

  // Delete emergency contact
  const handleDeleteEmergencyContact = (contactId: string) => {
    const updatedContacts = emergencyContacts.filter((c) => c.id !== contactId);
    setEmergencyContacts(updatedContacts);
    
    setFormData((prev: any) => ({
      ...prev,
      emergencyContacts: updatedContacts,
    }));
  };

  const handleNextStep = () => {
    if (!formData.nomParent) {
      setErrors({ nomParent: "Veuillez sélectionner ou ajouter un parent" });
      return;
    }
    if (!formData.telephone) {
      setErrors({ telephone: "Le téléphone est obligatoire" });
      return;
    }
    setErrors({});
    if (onNext) {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Select Existing Parent */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <span>👨‍👩‍👧</span> Sélectionner un parent existant
        </h3>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-600">Choisissez un parent ou créez-en un nouveau.</p>
          <button
            type="button"
            onClick={() => setShowNewParentForm((prev) => !prev)}
            className="px-3 py-2 text-sm font-semibold rounded-lg border border-emerald-300 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition"
          >
            {showNewParentForm ? "Fermer" : "Ajouter un parent"}
          </button>
        </div>

        {parents.length > 0 ? (
          <div className="space-y-3">
            {parents.map((parent) => (
              <div
                key={parent.id}
                onClick={() => handleSelectParent(parent.id)}
                className={`p-4 border rounded-lg cursor-pointer transition flex items-center justify-between ${
                  selectedParentId === parent.id
                    ? "border-emerald-500 bg-emerald-50 ring-2 ring-emerald-200"
                    : "border-slate-300 bg-slate-50 hover:border-emerald-300"
                }`}
              >
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{parent.nom}</p>
                  <p className="text-sm text-slate-600">{parent.telephone}</p>
                  {parent.email && (
                    <p className="text-sm text-slate-500">{parent.email}</p>
                  )}
                </div>
                {selectedParentId === parent.id && (
                  <CheckCircle2 className="text-emerald-600" size={24} />
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-slate-600 text-sm mb-4">
            Aucun parent disponible. Créez un parent dans l'admin ou via l'API, puis revenez sélectionner.
          </p>
        )}
      </div>

      {showNewParentForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-emerald-900 mb-4 flex items-center gap-2">
            <Plus size={18} /> Ajouter un parent
          </h3>

          {createParentError && (
            <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-700 text-sm">
              {createParentError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Prénom *</label>
              <input
                type="text"
                value={newParent.prenom}
                onChange={(e) => setNewParent({ ...newParent, prenom: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${errors.newParentPrenom ? "border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-emerald-500"}`}
              />
              {errors.newParentPrenom && (
                <p className="text-sm text-red-600 mt-1">{errors.newParentPrenom}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Nom *</label>
              <input
                type="text"
                value={newParent.nom}
                onChange={(e) => setNewParent({ ...newParent, nom: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${errors.newParentNom ? "border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-emerald-500"}`}
              />
              {errors.newParentNom && (
                <p className="text-sm text-red-600 mt-1">{errors.newParentNom}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Téléphone *</label>
              <input
                type="tel"
                value={newParent.telephone}
                onChange={(e) => setNewParent({ ...newParent, telephone: e.target.value })}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${errors.newParentTelephone ? "border-red-500 focus:ring-red-500 bg-red-50" : "border-slate-300 focus:ring-emerald-500"}`}
              />
              {errors.newParentTelephone && (
                <p className="text-sm text-red-600 mt-1">{errors.newParentTelephone}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Email</label>
              <input
                type="email"
                value={newParent.email}
                onChange={(e) => setNewParent({ ...newParent, email: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 border-slate-300 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Rue</label>
              <input
                type="text"
                value={newParent.rue}
                onChange={(e) => setNewParent({ ...newParent, rue: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 border-slate-300 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Ville</label>
              <input
                type="text"
                value={newParent.ville}
                onChange={(e) => setNewParent({ ...newParent, ville: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 border-slate-300 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Province/État</label>
              <input
                type="text"
                value={newParent.province}
                onChange={(e) => setNewParent({ ...newParent, province: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 border-slate-300 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">Code postal</label>
              <input
                type="text"
                value={newParent.codePostal}
                onChange={(e) => setNewParent({ ...newParent, codePostal: e.target.value })}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 border-slate-300 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="flex justify-end mt-6 gap-3">
            <button
              type="button"
              onClick={() => setShowNewParentForm(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleCreateParent}
              disabled={addingParent}
              className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition disabled:opacity-60"
            >
              {addingParent ? "Création..." : "Créer et sélectionner"}
            </button>
          </div>
        </div>
      )}

      {/* Selected Parent Summary */}
      {selectedParentId && (
        <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200">
          <h3 className="text-lg font-semibold text-emerald-900 mb-3 flex items-center gap-2">
            <CheckCircle2 size={20} className="text-emerald-600" />
            Parent sélectionné
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-emerald-800 font-medium">Nom:</span>
              <span className="text-emerald-900 font-semibold">{formData.nomParent}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-emerald-800 font-medium">Téléphone:</span>
              <span className="text-emerald-900 font-semibold">{formData.telephone}</span>
            </div>
            {formData.email && (
              <div className="flex justify-between">
                <span className="text-emerald-800 font-medium">Email:</span>
                <span className="text-emerald-900 font-semibold">{formData.email}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Manual Edit Option */}
      {selectedParentId && (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">
            Modifier les informations (optionnel)
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Nom
              </label>
              <input
                type="text"
                value={formData.nomParent}
                onChange={(e) =>
                  setFormData({ ...formData, nomParent: e.target.value })
                }
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Téléphone
              </label>
              <input
                type="tel"
                value={formData.telephone}
                onChange={(e) =>
                  setFormData({ ...formData, telephone: e.target.value })
                }
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-slate-900"
              />
            </div>
          </div>
        </div>
      )}

      {/* Emergency Contacts Section */}
      <div className="bg-red-50 p-6 rounded-xl border-2 border-red-200">
        <h3 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
          <span>🚨</span> Contacts d'urgence
        </h3>
        <p className="text-sm text-red-800 mb-4">
          Ajoutez un ou plusieurs contacts à appeler en cas d'urgence
        </p>

        {/* List of Emergency Contacts */}
        {emergencyContacts.length > 0 && (
          <div className="space-y-3 mb-4">
            {emergencyContacts.map((contact) => (
              <div
                key={contact.id}
                className="bg-white p-4 border border-red-300 rounded-lg flex items-start justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <User size={16} className="text-red-600" />
                    <p className="font-semibold text-slate-900">{contact.nom}</p>
                  </div>
                  <p className="text-sm text-slate-700 bg-red-100 w-fit px-2 py-1 rounded mb-2">
                    {contact.role}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={14} />
                    {contact.telephone}
                  </div>
                </div>
                <button
                  onClick={() => handleDeleteEmergencyContact(contact.id)}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition ml-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add Emergency Contact Form */}
        {!showAddEmergency ? (
          <button
            onClick={() => setShowAddEmergency(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-red-400 text-red-700 rounded-lg hover:bg-red-100 transition font-semibold"
          >
            <Plus size={20} />
            Ajouter un contact d'urgence
          </button>
        ) : (
          <div className="bg-white p-4 rounded-lg space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Nom complet *
              </label>
              <input
                type="text"
                value={newEmergencyContact.nom}
                onChange={(e) =>
                  setNewEmergencyContact({ ...newEmergencyContact, nom: e.target.value })
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${
                  errors.emergencyNom
                    ? "border-red-500 focus:ring-red-500 bg-red-50"
                    : "border-slate-300 focus:ring-red-500"
                }`}
                placeholder="Nom complet"
              />
              {errors.emergencyNom && (
                <p className="text-red-600 text-sm mt-1">{errors.emergencyNom}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Rôle/Relation *
              </label>
              <select
                value={newEmergencyContact.role}
                onChange={(e) =>
                  setNewEmergencyContact({ ...newEmergencyContact, role: e.target.value })
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${
                  errors.emergencyRole
                    ? "border-red-500 focus:ring-red-500 bg-red-50"
                    : "border-slate-300 focus:ring-red-500"
                }`}
              >
                <option value="">Sélectionner un rôle</option>
                <option value="Mother">Mother</option>
                <option value="Father">Father</option>
                <option value="Guardian">Guardian</option>
                <option value="Pediatrician">Pediatrician</option>
                <option value="Other">Other</option>
              </select>
              {errors.emergencyRole && (
                <p className="text-red-600 text-sm mt-1">{errors.emergencyRole}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-2">
                Téléphone *
              </label>
              <input
                type="tel"
                value={newEmergencyContact.telephone}
                onChange={(e) =>
                  setNewEmergencyContact({ ...newEmergencyContact, telephone: e.target.value })
                }
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:border-transparent transition-all text-slate-900 ${
                  errors.emergencyTelephone
                    ? "border-red-500 focus:ring-red-500 bg-red-50"
                    : "border-slate-300 focus:ring-red-500"
                }`}
                placeholder="+33 6 12 34 56 78"
              />
              {errors.emergencyTelephone && (
                <p className="text-red-600 text-sm mt-1">{errors.emergencyTelephone}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowAddEmergency(false)}
                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-semibold"
              >
                Annuler
              </button>
              <button
                onClick={handleAddEmergencyContact}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-semibold transition-all"
              >
                Ajouter le contact
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between gap-4 pt-4">
        <button
          onClick={onBack}
          className="px-8 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition font-semibold"
        >
          ← Retour
        </button>
        <button
          onClick={handleNextStep}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-semibold transition-all shadow-md"
        >
          Continuer →
        </button>
      </div>
    </div>
  );
}
