"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, Plus, Trash2, AlertCircle, Upload } from "lucide-react";
import Link from "next/link";
import { Event, EventFormData, EventReminder, EventFrequency, ParticipationType, EventCategory } from "@/types/event";
import { eventApi, buildEventFormData } from "@/utils/api";

export default function NouvelEvenementPage() {
  const router = useRouter();
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string>("");
  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    event_date: new Date().toISOString().split("T")[0],
    event_time: new Date().toTimeString().slice(0, 5),
    location: "",
    category: "Announcement",
    frequency: "Once",
    participation_type: "Free",
    price_per_child: 0,
    target_audience: ["Parents"],
    send_email_notification: true,
    send_sms_notification: false,
    additional_notes: "",
  });

  // Toggle target audience
  const toggleTargetAudience = (audience: "Parents" | "Staff") => {
    const current = formData.target_audience;
    if (current.includes(audience)) {
      setFormData({
        ...formData,
        target_audience: current.filter(a => a !== audience),
      });
    } else {
      setFormData({
        ...formData,
        target_audience: [...current, audience],
      });
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith("image/")) {
        setPosterFile(file);
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result as string;
          setPosterPreview(result);
        };
        reader.readAsDataURL(file);
      } else {
        alert("Veuillez sélectionner une image");
      }
    }
  };

  // Validate form
  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.title.trim()) {
      newErrors.title = "Le titre est obligatoire";
    }
    
    if (!formData.description.trim()) {
      newErrors.description = "La description est obligatoire";
    }
    
    if (!formData.event_date) {
      newErrors.event_date = "La date est obligatoire";
    }
    
    if (!formData.event_time) {
      newErrors.event_time = "L'heure est obligatoire";
    }
    
    if (formData.participation_type === "Paid" && (!formData.price_per_child || formData.price_per_child <= 0)) {
      newErrors.price_per_child = "Le prix doit être supérieur à 0";
    }
    
    if (formData.target_audience.length === 0) {
      newErrors.target_audience = "Sélectionnez au moins un public cible";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  // Determine event status
  const getEventStatus = () => {
    const eventDateTime = new Date(`${formData.event_date}T${formData.event_time}`);
    const now = new Date();
    
    if (eventDateTime > now) {
      return "Upcoming";
    } else {
      return "Ongoing";
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }
    
    try {
      const eventFormData = buildEventFormData({
        title: formData.title,
        description: formData.description,
        event_date: formData.event_date,
        event_time: formData.event_time,
        location: formData.location,
        category: formData.category,
        frequency: formData.frequency,
        status: getEventStatus(),
        participation_type: formData.participation_type,
        price_per_child: formData.price_per_child,
        max_participants: formData.max_participants,
        target_audience: formData.target_audience,
        send_email_notification: formData.send_email_notification,
        send_sms_notification: formData.send_sms_notification,
        additional_notes: formData.additional_notes,
        poster: posterFile || undefined,
      });
      
      await eventApi.create(eventFormData);
      router.push("/events");
    } catch (error) {
      console.error("Error creating event:", error);
      alert("Erreur lors de la création de l'événement: " + error);
    }
  };

  const handleCancel = () => {
    router.push("/events");
  };

  // Get current server time note
  const getServerTimeNote = () => {
    const now = new Date();
    const serverTime = new Date(now.getTime() - 60 * 60 * 1000); // 1 hour behind
    return `Note: Vous êtes 1 heure en avance sur l'heure du serveur (${serverTime.toLocaleTimeString("fr-FR")})`;
  };

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link
            href="/events"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Nouvel Événement
            </h1>
            <p className="text-slate-600 mt-1">
              Créer une annonce pour informer les parents et le staff
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 max-w-4xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* General Information */}
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📋 Informations Générales</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Titre *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      setErrors({ ...errors, title: "" });
                    }}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                      errors.title ? "border-red-500" : "border-slate-300"
                    }`}
                    placeholder="Ex: Journée portes ouvertes"
                  />
                  {errors.title && (
                    <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {errors.title}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description *
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value });
                      setErrors({ ...errors, description: "" });
                    }}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                      errors.description ? "border-red-500" : "border-slate-300"
                    }`}
                    placeholder="Décrivez l'événement..."
                    rows={4}
                  />
                  {errors.description && (
                    <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {errors.description}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Lieu
                  </label>
                  <input
                    type="text"
                    value={formData.location || ""}
                    onChange={(e) => {
                      setFormData({ ...formData, location: e.target.value });
                    }}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                    placeholder="Ex: Salle principale, Jardin, etc."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Date *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="date"
                        value={formData.event_date}
                        onChange={(e) => {
                          setFormData({ ...formData, event_date: e.target.value });
                          setErrors({ ...errors, event_date: "" });
                        }}
                        className={`flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                          errors.event_date ? "border-red-500" : "border-slate-300"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, event_date: new Date().toISOString().split("T")[0] })}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition"
                      >
                        Aujourd'hui
                      </button>
                    </div>
                    {errors.event_date && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.event_date}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Heure *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="time"
                        value={formData.event_time}
                        onChange={(e) => {
                          setFormData({ ...formData, event_time: e.target.value });
                          setErrors({ ...errors, event_time: "" });
                        }}
                        className={`flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                          errors.event_time ? "border-red-500" : "border-slate-300"
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, event_time: new Date().toTimeString().slice(0, 5) })}
                        className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition"
                      >
                        Maintenant
                      </button>
                    </div>
                    {errors.event_time && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.event_time}
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-500 italic">
                  {getServerTimeNote()}
                </p>
              </div>
            </div>

            {/* Event Details */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">🎯 Détails de l'Événement</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Catégorie
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as EventCategory })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                  >
                    <option value="Announcement">Annonce</option>
                    <option value="Holiday">Vacances</option>
                    <option value="Activity">Activité</option>
                    <option value="Meeting">Réunion</option>
                    <option value="Other">Autre</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Fréquence
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value as EventFrequency })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                  >
                    <option value="Once">Unique</option>
                    <option value="Weekly">Hebdomadaire</option>
                    <option value="Monthly">Mensuel</option>
                    <option value="Yearly">Annuel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Type de participation
                  </label>
                  <select
                    value={formData.participation_type}
                    onChange={(e) => setFormData({ ...formData, participation_type: e.target.value as ParticipationType })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                  >
                    <option value="Free">Gratuit</option>
                    <option value="Paid">Payant</option>
                  </select>
                </div>

                {formData.participation_type === "Paid" && (
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Prix par enfant (DA) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price_per_child}
                      onChange={(e) => {
                        setFormData({ ...formData, price_per_child: parseFloat(e.target.value) || 0 });
                        setErrors({ ...errors, price_per_child: "" });
                      }}
                      className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                        errors.price_per_child ? "border-red-500" : "border-slate-300"
                      }`}
                      placeholder="0.00"
                    />
                    {errors.price_per_child && (
                      <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {errors.price_per_child}
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Photo de l'événement
                  </label>
                  <div className="space-y-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="w-full px-3 py-2 text-slate-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                    />
                    {posterPreview && (
                      <div className="relative w-48 h-48 rounded-lg overflow-hidden border border-slate-200">
                        <img
                          src={posterPreview}
                          alt="Aperçu"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-xs text-slate-500 mt-1">Entrez l'URL d'une image ou uploadez un fichier</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Target Audience */}
            <div className="bg-purple-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">👥 Public Cible *</h3>
              
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.target_audience.includes("Parents")}
                    onChange={() => toggleTargetAudience("Parents")}
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-slate-900 font-medium">Parents</span>
                </label>
                
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.target_audience.includes("Staff")}
                    onChange={() => toggleTargetAudience("Staff")}
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-slate-900 font-medium">Staff</span>
                </label>
              </div>
              
              {errors.target_audience && (
                <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                  <AlertCircle size={14} /> {errors.target_audience}
                </p>
              )}
            </div>

            {/* Additional Notes */}
            <div className="bg-amber-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">📝 Notes supplémentaires</h3>
              <textarea
                value={formData.additional_notes || ""}
                onChange={(e) => setFormData({ ...formData, additional_notes: e.target.value })}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                placeholder="Ajoutez des notes ou informations supplémentaires..."
                rows={4}
              />
            </div>

            {/* Notification Settings */}
            <div className="bg-indigo-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">🔔 Notifications</h3>
              <div className="space-y-3">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.send_email_notification}
                    onChange={(e) => setFormData({ ...formData, send_email_notification: e.target.checked })}
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-slate-900 font-medium">Envoyer notification par email</span>
                </label>
                
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.send_sms_notification}
                    onChange={(e) => setFormData({ ...formData, send_sms_notification: e.target.checked })}
                    className="w-5 h-5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500"
                  />
                  <span className="text-slate-900 font-medium">Envoyer notification par SMS</span>
                </label>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex gap-4 pt-4 border-t border-slate-200">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 px-6 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition shadow-md"
              >
                Créer l'événement
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
