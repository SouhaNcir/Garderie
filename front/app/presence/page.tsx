"use client";

import { useState, useEffect } from "react";
import MainLayout from "@/components/ui/MainLayout";
import { api } from "@/utils/api";
import { 
  Calendar, 
  Users, 
  UserCheck, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Save,
  RefreshCw
} from "lucide-react";

interface Child {
  id: number;
  first_name: string;
  last_name: string;
  group: string;
  photo?: string;
}

interface Staff {
  id: number;
  first_name: string;
  last_name: string;
  role_display: string;
}

interface Attendance {
  id?: number;
  status: string;
  arrival_time: string;
  departure_time: string;
  notes: string;
}

interface ChildAttendance extends Attendance {
  child: number;
  child_name?: string;
}

interface StaffAttendance extends Attendance {
  staff: number;
  staff_name?: string;
}

export default function PresencePage() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [activeTab, setActiveTab] = useState<"children" | "staff">("children");
  const [children, setChildren] = useState<Child[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [childAttendances, setChildAttendances] = useState<Record<number, ChildAttendance>>({});
  const [staffAttendances, setStaffAttendances] = useState<Record<number, StaffAttendance>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, [selectedDate, activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === "children") {
        // Récupérer la liste des enfants
        const childrenData = await api.get<any>("/children/");
        const childrenList = Array.isArray(childrenData) ? childrenData : childrenData?.results || [];
        setChildren(childrenList.filter((c: any) => c.is_active !== false));

        // Récupérer les présences du jour via l'endpoint by_date
        try {
          const attendancesResponse = await api.get<any>(`/attendance/children/by_date/?date=${selectedDate}`);
          const attendancesList = attendancesResponse?.attendances || [];
          
          const attendancesMap: Record<number, ChildAttendance> = {};
          attendancesList.forEach((att: any) => {
            attendancesMap[att.child] = {
              id: att.id,
              child: att.child,
              child_name: att.child_name,
              status: att.status || "absent",
              arrival_time: att.arrival_time || "",
              departure_time: att.departure_time || "",
              notes: att.notes || "",
            };
          });
          setChildAttendances(attendancesMap);
        } catch (err) {
          console.log("Aucune présence trouvée pour cette date");
          setChildAttendances({});
        }
      } else {
        // Récupérer la liste du staff
        const staffData = await api.get<any>("/staff/");
        const staffList = Array.isArray(staffData) ? staffData : staffData?.results || [];
        setStaff(staffList.filter((s: any) => s.is_active !== false));

        // Récupérer les présences du jour via l'endpoint by_date
        try {
          const attendancesResponse = await api.get<any>(`/attendance/staff/by_date/?date=${selectedDate}`);
          const attendancesList = attendancesResponse?.attendances || [];
          
          const attendancesMap: Record<number, StaffAttendance> = {};
          attendancesList.forEach((att: any) => {
            attendancesMap[att.staff] = {
              id: att.id,
              staff: att.staff,
              staff_name: att.staff_name,
              status: att.status || "absent",
              arrival_time: att.arrival_time || "",
              departure_time: att.departure_time || "",
              notes: att.notes || "",
            };
          });
          setStaffAttendances(attendancesMap);
        } catch (err) {
          console.log("Aucune présence trouvée pour cette date");
          setStaffAttendances({});
        }
      }
    } catch (error) {
      console.error("Erreur lors du chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateChildAttendance = (childId: number, field: keyof Attendance, value: string) => {
    setChildAttendances((prev) => ({
      ...prev,
      [childId]: {
        ...prev[childId],
        child: childId,
        [field]: value,
      },
    }));
  };

  const updateStaffAttendance = (staffId: number, field: keyof Attendance, value: string) => {
    setStaffAttendances((prev) => ({
      ...prev,
      [staffId]: {
        ...prev[staffId],
        staff: staffId,
        [field]: value,
      },
    }));
  };

  const saveAttendances = async () => {
    setSaving(true);
    try {
      if (activeTab === "children") {
        const promises = Object.values(childAttendances).map(async (attendance) => {
          const payload = {
            child: attendance.child,
            date: selectedDate,
            status: attendance.status || "absent",
            arrival_time: attendance.arrival_time || null,
            departure_time: attendance.departure_time || null,
            notes: attendance.notes || "",
          };

          if (attendance.id) {
            return api.put(`/attendance/children/${attendance.id}/`, JSON.stringify(payload), {
              headers: { "Content-Type": "application/json" },
            });
          } else {
            return api.post("/attendance/children/", JSON.stringify(payload), {
              headers: { "Content-Type": "application/json" },
            });
          }
        });
        await Promise.all(promises);
      } else {
        const promises = Object.values(staffAttendances).map(async (attendance) => {
          const payload = {
            staff: attendance.staff,
            date: selectedDate,
            status: attendance.status || "absent",
            arrival_time: attendance.arrival_time || null,
            departure_time: attendance.departure_time || null,
            notes: attendance.notes || "",
          };

          if (attendance.id) {
            return api.put(`/attendance/staff/${attendance.id}/`, JSON.stringify(payload), {
              headers: { "Content-Type": "application/json" },
            });
          } else {
            return api.post("/attendance/staff/", JSON.stringify(payload), {
              headers: { "Content-Type": "application/json" },
            });
          }
        });
        await Promise.all(promises);
      }

      alert("Présences enregistrées avec succès !");
      fetchData();
    } catch (error: any) {
      console.error("Erreur lors de l'enregistrement:", error);
      alert("Erreur lors de l'enregistrement des présences");
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "present":
        return (
          <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
            <CheckCircle2 size={16} />
            Présent
          </span>
        );
      case "absent":
        return (
          <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
            <XCircle size={16} />
            Absent
          </span>
        );
      case "late":
        return (
          <span className="inline-flex items-center gap-1 bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
            <AlertCircle size={16} />
            En retard
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm font-semibold">
            Non marqué
          </span>
        );
    }
  };

  return (
    <MainLayout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 p-4 md:p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-2">
            Gestion des présences
          </h1>
          <p className="text-lg text-slate-600">
            Gérez les présences et absences du personnel et des enfants
          </p>
        </div>

        {/* Date Selector & Tabs */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            {/* Date Picker */}
            <div className="flex items-center gap-3 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300 rounded-xl p-4">
              <Calendar size={24} className="text-red-600" />
              <div>
                <label className="block text-sm font-bold text-red-700 mb-2">
                  Date de présence
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="px-4 py-3 rounded-lg border-2 border-red-400 focus:border-red-600 focus:ring-2 focus:ring-red-300 transition text-slate-900 font-semibold text-lg"
                />
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab("children")}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
                  activeTab === "children"
                    ? "bg-emerald-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Users size={20} />
                Enfants
              </button>
              <button
                onClick={() => setActiveTab("staff")}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition ${
                  activeTab === "staff"
                    ? "bg-emerald-600 text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <UserCheck size={20} />
                Personnel
              </button>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={fetchData}
                disabled={loading}
                className="flex items-center gap-2 px-4 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition disabled:opacity-50"
              >
                <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                Actualiser
              </button>
              <button
                onClick={saveAttendances}
                disabled={saving}
                className="flex items-center gap-2 px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition shadow-md disabled:opacity-50"
              >
                <Save size={18} />
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Chargement...</p>
          </div>
        ) : activeTab === "children" ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Enfant</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Groupe</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Statut</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        Arrivée
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        Départ
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {children.map((child) => {
                    const attendance = childAttendances[child.id] || {
                      child: child.id,
                      status: "absent",
                      arrival_time: "",
                      departure_time: "",
                      notes: "",
                    };

                    return (
                      <tr key={child.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                              <span className="text-emerald-700 font-bold text-sm">
                                {child.first_name.charAt(0)}{child.last_name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {child.first_name} {child.last_name}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600">{child.group || "-"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={attendance.status}
                            onChange={(e) => updateChildAttendance(child.id, "status", e.target.value)}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition text-sm text-slate-900"
                          >
                            <option value="present">Présent</option>
                            <option value="absent">Absent</option>
                            <option value="late">En retard</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="time"
                            value={attendance.arrival_time}
                            onChange={(e) => updateChildAttendance(child.id, "arrival_time", e.target.value)}
                            disabled={attendance.status === "absent"}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition text-sm text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="time"
                            value={attendance.departure_time}
                            onChange={(e) => updateChildAttendance(child.id, "departure_time", e.target.value)}
                            disabled={attendance.status === "absent"}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition text-sm text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={attendance.notes}
                            onChange={(e) => updateChildAttendance(child.id, "notes", e.target.value)}
                            placeholder="Notes..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 transition text-sm text-slate-900"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Personnel</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Poste</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Statut</th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        Arrivée
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        Départ
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-bold text-slate-900">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {staff.map((member) => {
                    const attendance = staffAttendances[member.id] || {
                      staff: member.id,
                      status: "absent",
                      arrival_time: "",
                      departure_time: "",
                      notes: "",
                    };

                    return (
                      <tr key={member.id} className="hover:bg-slate-50 transition">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                              <span className="text-blue-700 font-bold text-sm">
                                {member.first_name.charAt(0)}{member.last_name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {member.first_name} {member.last_name}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-slate-600">{member.role_display || "-"}</span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={attendance.status}
                            onChange={(e) => updateStaffAttendance(member.id, "status", e.target.value)}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-sm text-slate-900"
                          >
                            <option value="present">Présent</option>
                            <option value="absent">Absent</option>
                            <option value="late">En retard</option>
                          </select>
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="time"
                            value={attendance.arrival_time}
                            onChange={(e) => updateStaffAttendance(member.id, "arrival_time", e.target.value)}
                            disabled={attendance.status === "absent"}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-sm text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="time"
                            value={attendance.departure_time}
                            onChange={(e) => updateStaffAttendance(member.id, "departure_time", e.target.value)}
                            disabled={attendance.status === "absent"}
                            className="px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-sm text-slate-900 disabled:bg-slate-100 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <input
                            type="text"
                            value={attendance.notes}
                            onChange={(e) => updateStaffAttendance(member.id, "notes", e.target.value)}
                            placeholder="Notes..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition text-sm text-slate-900"
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary */}
        {!loading && (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl border border-slate-200 shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <CheckCircle2 size={24} className="text-green-600" />
                <h3 className="font-bold text-slate-900">Présents</h3>
              </div>
              <p className="text-3xl font-bold text-green-600">
                {activeTab === "children"
                  ? Object.values(childAttendances).filter((a) => a.status === "present").length
                  : Object.values(staffAttendances).filter((a) => a.status === "present").length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <XCircle size={24} className="text-red-600" />
                <h3 className="font-bold text-slate-900">Absents</h3>
              </div>
              <p className="text-3xl font-bold text-red-600">
                {activeTab === "children"
                  ? Object.values(childAttendances).filter((a) => a.status === "absent").length
                  : Object.values(staffAttendances).filter((a) => a.status === "absent").length}
              </p>
            </div>
            <div className="bg-white rounded-xl border border-slate-200 shadow-md p-6">
              <div className="flex items-center gap-3 mb-2">
                <AlertCircle size={24} className="text-orange-600" />
                <h3 className="font-bold text-slate-900">En retard</h3>
              </div>
              <p className="text-3xl font-bold text-orange-600">
                {activeTab === "children"
                  ? Object.values(childAttendances).filter((a) => a.status === "late").length
                  : Object.values(staffAttendances).filter((a) => a.status === "late").length}
              </p>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
