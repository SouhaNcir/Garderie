"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  DollarSign, 
  ArrowLeft,
  Bell,
  FileText,
  Tag,
  CalendarDays,
  AlertCircle
} from "lucide-react";
import { Event, mapEventFromAPI } from "@/types/event";
import { eventApi } from "@/utils/api";
import Link from "next/link";

export default function EventDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvent();
  }, [params.id]);

  const fetchEvent = async () => {
    try {
      const data = await eventApi.getById(Number(params.id));
      const mappedEvent = mapEventFromAPI(data);
      setEvent(mappedEvent);
    } catch (error) {
      console.error("Error loading event:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="text-slate-600">Chargement...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!event) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
              <AlertCircle size={64} className="mx-auto text-slate-300 mb-4" />
              <h2 className="text-2xl font-bold text-slate-900 mb-2">
                Événement introuvable
              </h2>
              <p className="text-slate-600 mb-6">
                L'événement que vous recherchez n'existe pas ou a été supprimé.
              </p>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
              >
                <ArrowLeft size={20} />
                Retour aux événements
              </Link>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Upcoming":
        return "bg-blue-100 text-blue-700 border-blue-300";
      case "Ongoing":
        return "bg-green-100 text-green-700 border-green-300";
      case "Completed":
        return "bg-slate-100 text-slate-700 border-slate-300";
      case "Cancelled":
        return "bg-red-100 text-red-700 border-red-300";
      default:
        return "bg-slate-100 text-slate-700 border-slate-300";
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <Link
            href="/events"
            className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition"
          >
            <ArrowLeft size={20} />
            Retour aux événements
          </Link>

          {/* Header with Poster */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden mb-6">
            {event.poster_url && (
              <div className="relative h-64 md:h-96 bg-gradient-to-br from-emerald-100 to-blue-100">
                <img
                  src={event.poster_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <div className="p-8">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-slate-900 mb-3">
                    {event.title}
                  </h1>
                  <p className="text-lg text-slate-600">
                    {event.description}
                  </p>
                </div>
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-semibold border ${getStatusColor(event.status)}`}>
                  {event.status}
                </span>
              </div>

              {/* Key Info Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 border border-emerald-200 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-emerald-600 rounded-lg">
                      <Calendar size={20} className="text-white" />
                    </div>
                    <p className="text-sm font-medium text-emerald-900">Date</p>
                  </div>
                  <p className="text-lg font-bold text-emerald-900">
                    {new Date(event.event_date).toLocaleDateString("fr-FR", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-blue-600 rounded-lg">
                      <Clock size={20} className="text-white" />
                    </div>
                    <p className="text-sm font-medium text-blue-900">Heure</p>
                  </div>
                  <p className="text-lg font-bold text-blue-900">{event.event_time}</p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 bg-purple-600 rounded-lg">
                      <MapPin size={20} className="text-white" />
                    </div>
                    <p className="text-sm font-medium text-purple-900">Lieu</p>
                  </div>
                  <p className="text-lg font-bold text-purple-900">
                    {event.location || "Non spécifié"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Event Information */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={24} className="text-emerald-600" />
                Informations de l'événement
              </h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
                    <CalendarDays size={16} className="text-slate-400" />
                    Fréquence
                  </p>
                  <p className="text-slate-900 font-medium">{event.frequency}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
                    <Tag size={16} className="text-slate-400" />
                    Catégorie
                  </p>
                  <p className="text-slate-900 font-medium">{event.category}</p>
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
                    <DollarSign size={16} className="text-slate-400" />
                    Participation
                  </p>
                  {event.participation_type === "Free" ? (
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                      Gratuit
                    </span>
                  ) : (
                    <p className="text-slate-900 font-bold text-lg">
                      {event.price_per_child} DT par enfant
                    </p>
                  )}
                </div>

                {event.max_participants && (
                  <div>
                    <p className="text-sm font-semibold text-slate-700 mb-1 flex items-center gap-2">
                      <Users size={16} className="text-slate-400" />
                      Participants maximum
                    </p>
                    <p className="text-slate-900 font-medium">{event.max_participants}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Target Audience & Notifications */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Users size={24} className="text-blue-600" />
                Public cible
              </h3>
              
              <div className="flex gap-2 mb-6">
                {event.target_audience.map((audience: string) => (
                  <span
                    key={audience}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold ${
                      audience === "Parents"
                        ? "bg-purple-100 text-purple-700 border border-purple-300"
                        : "bg-blue-100 text-blue-700 border border-blue-300"
                    }`}
                  >
                    {audience}
                  </span>
                ))}
              </div>

              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2 mt-6">
                <Bell size={24} className="text-amber-600" />
                Notifications
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-700">Email</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    event.send_email_notification
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-200 text-slate-600"
                  }`}>
                    {event.send_email_notification ? "Activé" : "Désactivé"}
                  </span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-700">SMS</span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    event.send_sms_notification
                      ? "bg-green-100 text-green-700"
                      : "bg-slate-200 text-slate-600"
                  }`}>
                    {event.send_sms_notification ? "Activé" : "Désactivé"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Notes */}
          {event.additional_notes && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={24} className="text-slate-600" />
                Notes supplémentaires
              </h3>
              <p className="text-slate-700 whitespace-pre-wrap">{event.additional_notes}</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
