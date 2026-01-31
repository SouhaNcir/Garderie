"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MainLayout from "@/components/ui/MainLayout";
import { api } from "@/utils/api";
import { ArrowLeft, CalendarRange, Clock, DoorOpen, Layers, Plus, Save, ShieldCheck, Users } from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  role: "Lead" | "Assistant" | "Stagiaire";
  group: string;
}

interface Room {
  id: string;
  name: string;
  group: string;
}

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

const seedStaff: StaffMember[] = [
  { id: "s1", name: "Marie Dupont", role: "Lead", group: "Bebes" },
  { id: "s2", name: "Ahmed Ben Ali", role: "Assistant", group: "Petits" },
  { id: "s3", name: "Sarra Messaoud", role: "Lead", group: "Moyens" },
  { id: "s4", name: "Nadia Gharbi", role: "Assistant", group: "Grands" },
  { id: "s5", name: "Julie Tazi", role: "Assistant", group: "Multi" },
];

const seedRooms: Room[] = [
  { id: "r1", name: "Salle A", group: "Bebes" },
  { id: "r2", name: "Salle B", group: "Petits" },
  { id: "r3", name: "Salle C", group: "Moyens" },
  { id: "r4", name: "Salle D", group: "Grands" },
  { id: "r5", name: "Salle E", group: "Multi" },
];

const ACTIVITIES = [
  "Lecture",
  "Jeux créatifs",
  "Sieste",
  "Repas",
  "Activités motrices",
  "Extérieur",
];

export default function AddAssignmentPage() {
  const router = useRouter();
  const [staffCatalog, setStaffCatalog] = useState<StaffMember[]>(seedStaff);
  const [rooms, setRooms] = useState<Room[]>(seedRooms);
  const [loading, setLoading] = useState(false);
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [form, setForm] = useState({
    staffId: seedStaff[0].id,
    day: 1,
    start: "08:00",
    end: "16:00",
    roomId: seedRooms.find((r) => r.group === seedStaff[0].group)?.id || seedRooms[0].id,
  });
  const apiBase = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        if (apiBase) {
          try {
            const staffData = await api.get<any>("/staff/");
            const staffList = Array.isArray(staffData) ? staffData : staffData?.results || [];
            if (staffList.length) {
              setStaffCatalog(
                staffList.map((s: any) => ({
                  id: String(s.id),
                  name: `${s.first_name ?? ""} ${s.last_name ?? ""}`.trim() || s.full_name || "",
                  role: (s.role_display || s.role || "Assistant") as StaffMember["role"],
                  group: s.group || s.default_group || "",
                }))
              );
              const first = staffList[0];
              setForm((f) => ({ ...f, staffId: String(first?.id ?? f.staffId) }));
            }
          } catch (err) {
            console.warn("Staff API indisponible, fallback seeds", err);
          }

          try {
            const roomData = await api.get<any>("/rooms/");
            const roomList = Array.isArray(roomData) ? roomData : roomData?.results || [];
            if (roomList.length) {
              setRooms(roomList.map((r: any) => ({ id: String(r.id), name: r.name, group: r.group || r.label || "" })));
              const firstRoom = roomList[0];
              setForm((f) => ({ ...f, roomId: String(firstRoom?.id ?? f.roomId) }));
            }
          } catch (err) {
            console.warn("Rooms API indisponible, fallback seeds", err);
          }
        }
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [apiBase]);

  const staffOptions = useMemo(() => {
    const selectedStaff = staffCatalog.find((s) => s.id === form.staffId);
    const suggestedRoom = rooms.find((r) => r.group === selectedStaff?.group) ?? rooms[0];
    return { selectedStaff, suggestedRoom };
  }, [form.staffId, staffCatalog, rooms]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const staff = staffCatalog.find((s) => s.id === form.staffId);
    const room = rooms.find((r) => r.id === form.roomId);
    if (!staff || !room) return;

    if (form.start >= form.end) {
      alert("L'heure de debut doit etre avant l'heure de fin.");
      return;
    }

    try {
      setLoading(true);
      if (apiBase) {
        await api.post(
          "/planning/assignments/",
          JSON.stringify({
            staff: staff.id,
            room: room.id,
            day: form.day,
            start: form.start,
            end: form.end,
            role: staff.role,
            group: staff.group,
            activities: selectedActivities,
          }),
          { headers: { "Content-Type": "application/json" } }
        );
      }
      // Even if backend is absent, continue with optimistic navigation
      router.push("/planning");
    } catch (err) {
      console.warn("Enregistrement backend indisponible, on reste en mode optimiste", err);
      router.push("/planning");
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-slate-50/80">
        <div className="mx-auto max-w-5xl px-6 py-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <Link href="/planning" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
                <ArrowLeft size={18} /> Retour
              </Link>
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-emerald-600">
                <ShieldCheck size={16} /> Nouvelle affectation
              </div>
              <h1 className="text-3xl font-bold text-slate-900">Créer une affectation</h1>
              <p className="text-sm text-slate-500">Assigner un éducateur à un jour, un créneau et une salle.</p>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1 shadow-sm">
              <span className="rounded-full px-4 py-2 text-sm font-semibold text-white bg-emerald-600 shadow">Affectation</span>
              <span className="rounded-full px-4 py-2 text-sm font-semibold text-slate-500">Planning</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <CalendarRange size={18} className="text-emerald-600" />
                Détails de l'affectation
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">Personnel</label>
                  <select
                    value={form.staffId}
                    onChange={(e) => {
                      const nextStaffId = e.target.value;
                      const nextStaff = staffCatalog.find((s) => s.id === nextStaffId);
                      const suggestedRoomId = rooms.find((r) => r.group === nextStaff?.group)?.id;
                      setForm((f) => ({ ...f, staffId: nextStaffId, roomId: suggestedRoomId || f.roomId }));
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {staffCatalog.map((s) => (
                      <option key={s.id} value={s.id} className="text-slate-900">
                        {s.name} ({s.role} - {s.group})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">Salle</label>
                  <select
                    value={form.roomId}
                    onChange={(e) => setForm((f) => ({ ...f, roomId: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {rooms.map((r) => (
                      <option key={r.id} value={r.id} className="text-slate-900">
                        {r.name} ({r.group})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">Jour</label>
                  <select
                    value={form.day}
                    onChange={(e) => setForm((f) => ({ ...f, day: Number(e.target.value) }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {DAYS.map((d) => (
                      <option key={d.id} value={d.id} className="text-slate-900">
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">Début</label>
                  <select
                    value={form.start}
                    onChange={(e) => setForm((f) => ({ ...f, start: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} className="text-slate-900">{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600">Fin</label>
                  <select
                    value={form.end}
                    onChange={(e) => setForm((f) => ({ ...f, end: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t} className="text-slate-900">{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              {staffOptions.selectedStaff && (
                <div className="rounded-lg border border-slate-200 bg-emerald-50/80 px-3 py-3 text-xs font-semibold text-emerald-800">
                  <div className="flex items-center gap-2">
                    <Layers size={14} className="text-emerald-600" />
                    <span>Groupe: {staffOptions.selectedStaff.group}</span>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-700">
                    <DoorOpen size={14} />
                    <span>Salle suggérée: {staffOptions.suggestedRoom.name}</span>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Clock size={16} className="text-emerald-600" /> Activités prévues
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ACTIVITIES.map((act) => {
                    const checked = selectedActivities.includes(act);
                    return (
                      <label
                        key={act}
                        className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
                          checked ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-emerald-600"
                          checked={checked}
                          onChange={() =>
                            setSelectedActivities((prev) =>
                              prev.includes(act) ? prev.filter((a) => a !== act) : [...prev, act]
                            )
                          }
                        />
                        {act}
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link
                href="/planning"
                className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
              >
                Annuler
              </Link>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={16} /> {loading ? "Enregistrement..." : "Enregistrer l'affectation"}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-4 text-sm text-slate-600 shadow-sm">
            <div className="flex items-center gap-2 font-semibold text-slate-800">
              <Plus size={14} className="text-emerald-600" /> Astuce
            </div>
            <p className="mt-1">Après enregistrement, l'affectation apparaîtra dans la vue Planning (jour) avec la salle et le créneau correspondants.</p>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
