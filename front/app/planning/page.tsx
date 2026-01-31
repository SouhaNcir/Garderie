"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import MainLayout from "@/components/ui/MainLayout";
import { CalendarRange, Plus, ShieldCheck, X, User, Users as UsersIcon, Clock, FileText, Briefcase } from "lucide-react";
import { api } from "@/utils/api";

interface Room {
  id: string;
  name: string;
  group: string;
}

interface Assignment {
  id: string;
  staffId: string;
  staffName: string;
  role: string;
  group: string;
  room: string;
  day: number; // 0 = Dimanche
  start: string; // HH:MM
  end: string; // HH:MM
  activities?: any[];
  isPresent?: boolean;
}

const mapApiAssignment = (a: any): Assignment => {
  const toTime = (t: any) => (typeof t === "string" && t.length >= 5 ? t.slice(0, 5) : "00:00");
  return {
    id: String(a.id ?? `tmp-${Date.now()}`),
    staffId: String(a.staff ?? a.staff_id ?? ""),
    staffName: a.staff_name || a.staffName || "",
    role: a.role || "",
    group: a.group || "",
    room: a.room || "",
    day: typeof a.day === "number" ? a.day : Number(a.day ?? 0),
    start: toTime(a.start),
    end: toTime(a.end),
    activities: a.activities || [],
    isPresent: a.is_present !== undefined ? a.is_present : true,
  };
};

const DAYS = [
  { id: 1, label: "Lundi" },
  { id: 2, label: "Mardi" },
  { id: 3, label: "Mercredi" },
  { id: 4, label: "Jeudi" },
  { id: 5, label: "Vendredi" },
  { id: 6, label: "Samedi" },
];

const TIME_SLOTS = [
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
];

const seedRooms: Room[] = [
  { id: "r1", name: "Salle A", group: "Bebes" },
  { id: "r2", name: "Salle B", group: "Petits" },
  { id: "r3", name: "Salle C", group: "Moyens" },
  { id: "r4", name: "Salle D", group: "Grands" },
  { id: "r5", name: "Salle E", group: "Multi" },
];

const seedAssignments: Assignment[] = [
  {
    id: "a1",
    staffId: "s1",
    staffName: "Marie Dupont",
    role: "Lead",
    group: "Bebes",
    room: "Salle A",
    day: 1,
    start: "08:00",
    end: "16:00",
  },
  {
    id: "a2",
    staffId: "s2",
    staffName: "Ahmed Ben Ali",
    role: "Assistant",
    group: "Petits",
    room: "Salle B",
    day: 1,
    start: "09:00",
    end: "17:00",
  },
  {
    id: "a3",
    staffId: "s3",
    staffName: "Sarra Messaoud",
    role: "Lead",
    group: "Moyens",
    room: "Salle C",
    day: 2,
    start: "07:30",
    end: "15:30",
  },
  {
    id: "a4",
    staffId: "s4",
    staffName: "Nadia Gharbi",
    role: "Assistant",
    group: "Grands",
    room: "Salle D",
    day: 3,
    start: "10:00",
    end: "18:00",
  },
];

export default function PlanningPage() {
  const [assignments, setAssignments] = useState<Assignment[]>(seedAssignments);
  const [rooms, setRooms] = useState<Room[]>(seedRooms);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [notes, setNotes] = useState<string>("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const apiBase = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (apiBase) {
          try {
            const roomData = await api.get<any>("/rooms/");
            const roomList = Array.isArray(roomData) ? roomData : roomData?.results || [];
            if (roomList.length) {
              setRooms(roomList.map((r: any) => ({ id: String(r.id), name: r.name, group: r.group || r.label || "" })));
            }
          } catch (roomErr) {
            console.warn("Rooms API absent, using seeds", roomErr);
          }
        }

        if (apiBase) {
          try {
            const data = await api.get<any>("/planning/assignments/");
            const list = Array.isArray(data) ? data : data?.results || [];
            if (list.length) {
              setAssignments(list.map(mapApiAssignment));
            } else {
              setAssignments(seedAssignments);
            }
          } catch (assignErr) {
            console.warn("Assignments API absent, using seeds", assignErr);
            setAssignments(seedAssignments);
          }
        } else {
          setAssignments(seedAssignments);
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [apiBase]);

  const dayAssignments = useMemo(() => assignments.filter((a) => a.day === selectedDay), [assignments, selectedDay]);
  const dayAssignmentsByRoom = useMemo(() => {
    return rooms.map((room) => ({
      room,
      slots: dayAssignments.filter((a) => a.room === room.name),
    }));
  }, [rooms, dayAssignments]);

  const dayLabel = useMemo(() => {
    const match = DAYS.find((d) => d.id === selectedDay);
    return match?.label || "Jour";
  }, [selectedDay]);

  const todayText = useMemo(() => {
    return new Date().toLocaleDateString("fr-FR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }, []);

  const minutesFromTime = (time: string) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const dayStart = 7 * 60;
  const dayEnd = 18 * 60;
  const dayRange = dayEnd - dayStart;

  const fetchAssignments = async () => {
    if (!apiBase) return;
    try {
      const data = await api.get<any>("/planning/assignments/");
      const list = Array.isArray(data) ? data : data?.results || [];
      if (list.length) {
        setAssignments(list.map(mapApiAssignment));
      }
    } catch (error) {
      console.error('Erreur chargement affectations:', error);
    }
  };

  const handleDeleteAssignment = async () => {
    if (!selectedAssignment) return;

    try {
      await api.delete(`/planning/assignments/${selectedAssignment.id}/`);
      
      // Succès - recharger les affectations
      await fetchAssignments();
      setSelectedAssignment(null);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error('Erreur suppression:', error);
    }
  };

  const roleColor = (role: string) => {
    if (role.toLowerCase() === "lead") return "border-emerald-200 bg-emerald-50 text-emerald-800";
    if (role.toLowerCase() === "assistant") return "border-blue-200 bg-blue-50 text-blue-800";
    return "border-slate-200 bg-slate-50 text-slate-800";
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50/80">
        <div className="mx-auto max-w-6xl px-6 py-8 space-y-6">
          <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-emerald-600">
                <ShieldCheck size={16} />
                Planning personnel
              </div>
              <h1 className="text-3xl font-bold text-slate-900">Staff Scheduling</h1>
              <p className="text-sm text-slate-500">{todayText}</p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              <button className="rounded-full px-4 py-2 text-sm font-semibold text-white bg-emerald-600 shadow">Day</button>
              <button className="rounded-full px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800">Week</button>
              <button className="rounded-full px-4 py-2 text-sm font-semibold text-slate-500 hover:text-slate-800">Month</button>
            </div>
            <Link
              href="/planning/nouveau"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-emerald-700"
            >
              <Plus size={16} /> Ajouter une affectation
            </Link>
          </header>

          <div className="space-y-6">
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2">
                  <CalendarRange size={18} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-slate-700">Jour</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => (
                    <button
                      key={d.id}
                      onClick={() => setSelectedDay(d.id)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                        selectedDay === d.id
                          ? "bg-emerald-600 text-white shadow"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Salle & Ratio</p>
                    <p className="text-lg font-bold text-slate-900">{dayLabel}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 font-semibold text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" /> Lead
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 font-semibold text-blue-700">
                      <span className="h-2 w-2 rounded-full bg-blue-500" /> Assistant
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 font-semibold text-amber-700">
                      <span className="h-2 w-2 rounded-full bg-amber-500" /> Ouvert
                    </span>
                  </div>
                </div>

                <div className="flex border-b border-slate-100 px-5 py-2 text-xs font-semibold text-slate-500">
                  <div className="w-36">Room</div>
                  <div className="flex-1">
                    <div className="grid grid-cols-12 text-center">
                      {TIME_SLOTS.map((t) => (
                        <div key={t} className="border-l border-slate-100 first:border-l-0">
                          {t}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {dayAssignmentsByRoom.map(({ room, slots }) => (
                    <div key={room.id} className="flex px-5 py-4">
                      <div className="w-36 pr-4">
                        <p className="text-sm font-semibold text-slate-900">{room.name}</p>
                        <p className="text-xs text-emerald-600">{room.group}</p>
                      </div>
                      <div className="relative flex-1">
                        <div className="absolute inset-0 grid grid-cols-12">
                          {TIME_SLOTS.map((_, idx) => (
                            <div key={idx} className="border-l border-dashed border-slate-100" />
                          ))}
                        </div>
                        <div className="relative h-20">
                          {slots.length === 0 && (
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-amber-600">
                              + Ajouter un educateur
                            </div>
                          )}
                          {slots.map((slot) => {
                            const startMinutes = minutesFromTime(slot.start);
                            const endMinutes = minutesFromTime(slot.end);
                            const left = Math.max(0, ((startMinutes - dayStart) / dayRange) * 100);
                            const width = Math.max(12, ((endMinutes - startMinutes) / dayRange) * 100);
                            
                            // Définir les couleurs selon présence/absence
                            const presenceColor = slot.isPresent === false 
                              ? "border-red-300 bg-red-100 text-red-900" 
                              : "border-emerald-300 bg-emerald-100 text-emerald-900";
                            
                            return (
                              <div
                                key={slot.id}
                                onClick={() => setSelectedAssignment(slot)}
                                className={`absolute rounded-lg border ${presenceColor} px-3 py-2 shadow-sm cursor-pointer hover:shadow-md transition-shadow`}
                                style={{ left: `${left}%`, width: `${width}%` }}
                              >
                                <div className="flex items-center justify-between">
                                  <div className="font-semibold flex items-center gap-2">
                                    {slot.staffName}
                                    {slot.isPresent === false && (
                                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-600 text-white font-bold">ABSENT</span>
                                    )}
                                  </div>
                                  <span className="text-xs font-semibold">
                                    {slot.start} - {slot.end}
                                  </span>
                                </div>
                                <div className="text-xs mt-1 flex items-center gap-2">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/60 border border-white/80">
                                    {slot.group}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/60 border border-white/80">
                                    {slot.room}
                                  </span>
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/60 border border-white/80">
                                    {slot.role}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Modal Fiche Educateur */}
      {selectedAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedAssignment(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-6 py-5 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center">
                  <User size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">{selectedAssignment.staffName}</h2>
                  <p className="text-emerald-100 text-sm">Fiche d'affectation</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAssignment(null)}
                className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Informations principales */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-600 mb-2">
                    <Briefcase size={18} />
                    <span className="text-sm font-semibold">Rôle</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">{selectedAssignment.role || "Educator"}</p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-600 mb-2">
                    <UsersIcon size={18} />
                    <span className="text-sm font-semibold">Groupe</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">{selectedAssignment.group || "Non spécifié"}</p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-600 mb-2">
                    <Clock size={18} />
                    <span className="text-sm font-semibold">Horaire</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">
                    {selectedAssignment.start} - {selectedAssignment.end}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <div className="flex items-center gap-2 text-slate-600 mb-2">
                    <CalendarRange size={18} />
                    <span className="text-sm font-semibold">Salle</span>
                  </div>
                  <p className="text-lg font-bold text-slate-900">{selectedAssignment.room}</p>
                </div>
              </div>

              {/* Statut Présence */}
              <div className={`rounded-xl p-5 border ${selectedAssignment.isPresent === false ? 'bg-red-50 border-red-300' : 'bg-emerald-50 border-emerald-300'}`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={20} className={selectedAssignment.isPresent === false ? 'text-red-700' : 'text-emerald-700'} />
                    <h3 className={`text-lg font-bold ${selectedAssignment.isPresent === false ? 'text-red-900' : 'text-emerald-900'}`}>
                      Statut de présence
                    </h3>
                  </div>
                  <button
                    onClick={async () => {
                      const newStatus = !selectedAssignment.isPresent;
                      try {
                        await api.patch(`/planning/assignments/${selectedAssignment.id}/`, 
                          JSON.stringify({ is_present: newStatus }),
                          { headers: { 'Content-Type': 'application/json' } }
                        );
                        await fetchAssignments();
                        setSelectedAssignment({ ...selectedAssignment, isPresent: newStatus });
                      } catch (error) {
                        console.error('Erreur mise à jour présence:', error);
                      }
                    }}
                    className={`px-4 py-2 rounded-lg font-semibold text-white transition ${
                      selectedAssignment.isPresent === false 
                        ? 'bg-emerald-600 hover:bg-emerald-700' 
                        : 'bg-red-600 hover:bg-red-700'
                    }`}
                  >
                    {selectedAssignment.isPresent === false ? 'Marquer présent' : 'Marquer absent'}
                  </button>
                </div>
                <p className={`font-semibold ${selectedAssignment.isPresent === false ? 'text-red-800' : 'text-emerald-800'}`}>
                  {selectedAssignment.isPresent === false 
                    ? '🔴 Éducateur marqué comme ABSENT' 
                    : '✅ Éducateur marqué comme PRÉSENT'}
                </p>
              </div>

              {/* Activités */}
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
                <div className="flex items-center gap-2 text-blue-700 mb-3">
                  <FileText size={20} />
                  <h3 className="text-lg font-bold">Activités prévues</h3>
                </div>
                {selectedAssignment.activities && selectedAssignment.activities.length > 0 ? (
                  <ul className="space-y-2">
                    {selectedAssignment.activities.map((activity: any, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-slate-700">
                        <span className="h-6 w-6 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="flex-1">{typeof activity === 'string' ? activity : activity.name || activity.title || 'Activité'}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-slate-500 italic">Aucune activité programmée pour le moment</p>
                )}
              </div>

              {/* Notes */}
              <div className="bg-amber-50 rounded-xl p-5 border border-amber-200">
                <div className="flex items-center gap-2 text-amber-700 mb-3">
                  <FileText size={20} />
                  <h3 className="text-lg font-bold">Notes & Observations</h3>
                </div>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ajoutez des notes ou observations pour cette affectation..."
                  className="w-full min-h-[120px] p-4 rounded-lg border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white resize-none"
                />
                <div className="mt-3 flex justify-end">
                  <button className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition">
                    Enregistrer les notes
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => setSelectedAssignment(null)}
                  className="flex-1 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition"
                >
                  Fermer
                </button>
                <button 
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                >
                  Supprimer
                </button>
                <button className="flex-1 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg transition">
                  Modifier
                </button>
              </div>

              {/* Confirmation de suppression */}
              {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60]" onClick={() => setShowDeleteConfirm(false)}>
                  <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-4" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center">
                        <X className="text-red-600" size={24} />
                      </div>
                      <h3 className="text-xl font-bold text-slate-900">Confirmer la suppression</h3>
                    </div>
                    <p className="text-slate-600 mb-6">
                      Êtes-vous sûr de vouloir supprimer l'affectation de <strong>{selectedAssignment.staffName}</strong> ?
                      <br />
                      Cette action est irréversible.
                    </p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowDeleteConfirm(false)}
                        className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg transition"
                      >
                        Annuler
                      </button>
                      <button
                        onClick={handleDeleteAssignment}
                        className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-lg transition"
                      >
                        Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </MainLayout>
  );
}

