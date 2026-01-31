"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import MainLayout from "@/components/ui/MainLayout";
import { ArrowLeft, AlertCircle, Plus, Trash2 } from "lucide-react";
import type { Event, EventFormData, EventFrequency, ParticipationType, EventCategory } from "@/types/event";
import { eventApi, buildEventFormData } from "@/utils/api";

export default function ModifierEvent() {
  const router = useRouter();
  const params = useParams();
  const eventId = Number(params.id);

  const [loading, setLoading] = useState(true);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [posterPreview, setPosterPreview] = useState<string>("");
  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    event_date: "",
    event_time: "",
    location: "",
    category: "Announcement",
    frequency: "Once",
    participation_type: "Free",
    price_per_child: 0,
    target_audience: [],
    send_email_notification: true,
    send_sms_notification: false,
    additional_notes: "",
  });

  const [errors, setErrors] = useState<{
    title?: string;
    description?: string;
    event_date?: string;
    event_time?: string;
    target_audience?: string;
    price_per_child?: string;
  }>({});

  // Load event data
  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      const event = await eventApi.getById(eventId);
      setFormData({
        title: event.title,
        description: event.description,
        event_date: event.event_date,
        event_time: event.event_time,
        location: event.location || "",
        category: event.category as EventCategory,
        frequency: event.frequency as EventFrequency,
        participation_type: event.participation_type as ParticipationType,
        price_per_child: event.price_per_child,
        max_participants: event.max_participants,
        target_audience: event.target_audience,
        send_email_notification: event.send_email_notification,
        send_sms_notification: event.send_sms_notification,
        additional_notes: event.additional_notes || "",
      });
      if (event.poster_url) {
        setPosterPreview(event.poster_url);
      }
    } catch (error) {
      console.error("Error loading event:", error);
      alert("Erreur lors du chargement de l'événement");
    } finally {
      setLoading(false);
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

  // Toggle target audience
  const toggleTargetAudience = (audience: "Parents" | "Staff") => {
    const current = formData.target_audience;
    if (current.includes(audience)) {
      setFormData({
        ...formData,
        target_audience: current.filter((a: string) => a !== audience),
      });
    } else {
      setFormData({
        ...formData,
        target_audience: [...current, audience],
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: typeof errors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Le titre est requis";
    }

    if (!formData.description.trim()) {
      newErrors.description = "La description est requise";
    }

    if (!formData.event_date) {
      newErrors.event_date = "La date de l'événement est requise";
    }

    if (!formData.event_time) {
      newErrors.event_time = "L'heure de l'événement est requise";
    }

    if (formData.target_audience.length === 0) {
      newErrors.target_audience = "Sélectionnez au moins un public cible";
    }

    if (formData.participation_type === "Paid" && (!formData.price_per_child || formData.price_per_child <= 0)) {
      newErrors.price_per_child = "Le prix doit être supérieur à 0";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const eventData = buildEventFormData({
        title: formData.title,
        description: formData.description,
        event_date: formData.event_date,
        event_time: formData.event_time,
        location: formData.location,
        category: formData.category,
        frequency: formData.frequency,
        participation_type: formData.participation_type,
        price_per_child: formData.price_per_child,
        max_participants: formData.max_participants,
        target_audience: formData.target_audience,
        send_email_notification: formData.send_email_notification,
        send_sms_notification: formData.send_sms_notification,
        additional_notes: formData.additional_notes,
        poster: posterFile || undefined,
      });

      await eventApi.update(eventId, eventData);
      router.push("/events");
    } catch (error) {
      console.error("Error updating event:", error);
      alert("Erreur lors de la mise à jour de l'événement: " + error);
    }
  };

  const handleCancel = () => {
    router.push("/events");
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 text-center">
          <p className="text-slate-600">Chargement...</p>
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
            href="/events"
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <ArrowLeft size={24} className="text-slate-600" />
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-slate-900">
              Modifier l'Événement
            </h1>
            <p className="text-slate-600 mt-1">
              Mettre à jour les informations de l'événement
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
                    rows={4}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white ${
                      errors.description ? "border-red-500" : "border-slate-300"
                    }`}
                    placeholder="Décrivez les détails de l'événement..."
                  />
                  {errors.description && (
                    <p className="text-red-600 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {errors.description}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Date de l'événement *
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
                      Heure de l'événement *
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
              </div>
            </div>

            {/* Event Details */}
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">🎯 Détails de l'Événement</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Fréquence
                  </label>
                  <select
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value as EventFrequency })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
                  >
                    <option value="One-time">Unique</option>
                    <option value="Daily">Quotidien</option>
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
                  </div>
                </div>
              </div>
            </div>

            {/* Target Audience */}
            <div className="bg-purple-50 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">👥 Public Cible</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">
                    Qui doit être notifié ? *
                  </label>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => toggleTargetAudience("Parents")}
                      className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition ${
                        formData.target_audience.includes("Parents")
                          ? "bg-purple-500 border-purple-500 text-white"
                          : "bg-white border-slate-300 text-slate-700 hover:border-purple-300"
                      }`}
                    >
                      👨‍👩‍👧‍👦 Parents
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTargetAudience("Staff")}
                      className={`flex-1 px-4 py-3 rounded-lg border-2 font-medium transition ${
                        formData.target_audience.includes("Staff")
                          ? "bg-blue-500 border-blue-500 text-white"
                          : "bg-white border-slate-300 text-slate-700 hover:border-blue-300"
                      }`}
                    >
                      👨‍💼 Staff
                    </button>
                  </div>
                  {errors.target_audience && (
                    <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                      <AlertCircle size={14} /> {errors.target_audience}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-6">
              <button
                type="submit"
                className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold transition shadow-sm"
              >
                💾 Enregistrer les modifications
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold transition"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}
