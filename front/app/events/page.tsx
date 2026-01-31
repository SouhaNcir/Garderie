"use client";

import { useState, useEffect } from "react";
import MainLayout from "@/components/ui/MainLayout";
import EmptyState from "@/components/ui/EmptyState";
import { Calendar, Plus, Trash2, Edit2, Eye, Bell, Users, DollarSign } from "lucide-react";
import { Event, EventStatus, mapEventFromAPI } from "@/types/event";
import { eventApi } from "@/utils/api";
import Link from "next/link";

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Load data from API
  useEffect(() => {
    // Vérifier si l'utilisateur est authentifié
    const token = localStorage.getItem("accessToken");
    if (!token) {
      console.warn("No access token found, user might not be authenticated");
      setLoading(false);
      setEvents([]);
      return;
    }
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const data = await eventApi.getAll();
      console.log("Events data received:", data);
      // S'assurer que data est un tableau
      const eventsArray = Array.isArray(data) ? data : (Array.isArray((data as any)?.results) ? (data as any).results : []);
      const mappedEvents = eventsArray.map(mapEventFromAPI);
      setEvents(mappedEvents);
    } catch (error) {
      console.error("Error loading events:", error);
      setEvents([]); // Définir un tableau vide en cas d'erreur
    } finally {
      setLoading(false);
    }
  };

  // Delete event
  const handleDelete = async (id: number) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) {
      try {
        await eventApi.delete(id);
        setEvents(events.filter((evt) => evt.id !== id));
      } catch (error) {
        console.error("Error deleting event:", error);
        alert("Erreur lors de la suppression de l'événement");
      }
    }
  };

  // Get status color
  const getStatusColor = (status: EventStatus) => {
    switch (status) {
      case "Upcoming":
        return "bg-blue-100 text-blue-700 border border-blue-300";
      case "Ongoing":
        return "bg-green-100 text-green-700 border border-green-300";
      case "Completed":
        return "bg-slate-100 text-slate-700 border border-slate-300";
      case "Cancelled":
        return "bg-red-100 text-red-700 border border-red-300";
      default:
        return "bg-slate-100 text-slate-700 border border-slate-300";
    }
  };

  // Filter events
  const filteredEvents = events.filter((event) => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || event.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics
  const stats = {
    total: events.length,
    upcoming: events.filter(e => e.status === "Upcoming").length,
    ongoing: events.filter(e => e.status === "Ongoing").length,
    completed: events.filter(e => e.status === "Completed").length,
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8">
          <div className="text-center">
            <p className="text-slate-600">Chargement...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">🎉 Événements</h1>
            <p className="text-slate-600">
              Gérez les annonces et événements pour les parents et le staff
            </p>
          </div>
          <Link
            href="/events/nouveau"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-md flex items-center gap-2"
          >
            <Plus size={20} />
            Nouvel événement
          </Link>
        </div>

        {/* Stats */}
        {events.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-slate-600 text-sm font-medium">Total Événements</p>
              <p className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</p>
            </div>
            
            <div className="bg-blue-50 p-6 rounded-xl shadow-sm border border-blue-200">
              <p className="text-blue-700 text-sm font-medium">À venir</p>
              <p className="text-3xl font-bold text-blue-700 mt-2">{stats.upcoming}</p>
            </div>
            
            <div className="bg-green-50 p-6 rounded-xl shadow-sm border border-green-200">
              <p className="text-green-700 text-sm font-medium">En cours</p>
              <p className="text-3xl font-bold text-green-700 mt-2">{stats.ongoing}</p>
            </div>
            
            <div className="bg-slate-50 p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-slate-700 text-sm font-medium">Terminés</p>
              <p className="text-3xl font-bold text-slate-700 mt-2">{stats.completed}</p>
            </div>
          </div>
        )}

        {/* Filters */}
        {events.length > 0 && (
          <div className="mb-6 flex flex-col md:flex-row gap-4">
            <input
              type="text"
              placeholder="🔍 Rechercher un événement..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-slate-900 bg-white"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setFilterStatus("all")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterStatus === "all"
                    ? "bg-slate-700 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tous
              </button>
              <button
                onClick={() => setFilterStatus("Upcoming")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterStatus === "Upcoming"
                    ? "bg-blue-600 text-white"
                    : "bg-blue-100 text-blue-700 hover:bg-blue-200"
                }`}
              >
                À venir
              </button>
              <button
                onClick={() => setFilterStatus("Ongoing")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterStatus === "Ongoing"
                    ? "bg-green-600 text-white"
                    : "bg-green-100 text-green-700 hover:bg-green-200"
                }`}
              >
                En cours
              </button>
              <button
                onClick={() => setFilterStatus("Completed")}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  filterStatus === "Completed"
                    ? "bg-slate-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                Terminés
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {events.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8">
            <EmptyState
              icon={<Calendar size={64} className="mx-auto" />}
              title="Aucun événement"
              description="Créez votre premier événement pour informer les parents et le staff."
              buttonText="Nouvel événement"
              onAddClick={() => window.location.href = "/events/nouveau"}
            />
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-slate-200">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Titre
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Date & Heure
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Fréquence
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Public
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Statut
                  </th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-slate-200 hover:bg-slate-50 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {event.poster_url ? (
                          <img 
                            src={event.poster_url} 
                            alt={event.title}
                            className="w-12 h-12 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-lg flex items-center justify-center">
                            <Calendar size={20} className="text-white" />
                          </div>
                        )}
                        <div>
                          <p className="font-semibold text-slate-900">{event.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{event.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar size={16} className="text-emerald-600" />
                        <div>
                          <p className="text-sm font-medium">{new Date(event.event_date).toLocaleDateString("fr-FR")}</p>
                          <p className="text-xs text-slate-500">{event.event_time}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-slate-700">{event.frequency}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {event.target_audience.map((audience: string) => (
                          <span
                            key={audience}
                            className={`px-2 py-1 rounded-md text-xs font-medium ${
                              audience === "Parents"
                                ? "bg-purple-100 text-purple-700"
                                : "bg-blue-100 text-blue-700"
                            }`}
                          >
                            {audience}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {event.participation_type === "Free" ? (
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                          Gratuit
                        </span>
                      ) : (
                        <div className="flex items-center gap-1 text-emerald-600">
                          <DollarSign size={14} />
                          <span className="text-sm font-semibold">{event.price_per_child} DT</span>
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(event.status)}`}>
                        {event.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Link
                          href={`/events/details/${event.id}`}
                          className="p-2 text-slate-500 hover:text-emerald-600 transition"
                          title="Voir les détails"
                        >
                          <Eye size={18} />
                        </Link>
                        <Link 
                          href={`/events/modifier/${event.id}`}
                          className="p-2 text-slate-500 hover:text-blue-600 transition"
                          title="Modifier"
                        >
                          <Edit2 size={18} />
                        </Link>
                        <button
                          onClick={() => handleDelete(event.id)}
                          className="p-2 text-slate-500 hover:text-red-600 transition"
                          title="Supprimer"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
