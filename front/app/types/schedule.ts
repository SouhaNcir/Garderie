// Types pour le module Emploi du Temps

export interface Staff {
  id: string;
  firstName: string;
  lastName: string;
  role: "Lead Teacher" | "Assistant" | "Substitute";
  email?: string;
  phone?: string;
  certifications?: Certification[];
}

export interface Certification {
  id: string;
  name: string;
  expiryDate: string;
  status: "Active" | "Expiring Soon" | "Expired" | "Critical Expiry";
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  ageGroup: "Infant" | "Toddler" | "Preschool" | "Mixed";
  requiredRatio: string; // e.g., "1:4", "1:8"
}

export interface TimeSlot {
  id: string;
  startTime: string; // Format: "08:00"
  endTime: string; // Format: "10:00"
}

export interface ScheduleAssignment {
  id: string;
  staffId: string;
  roomId: string;
  date: string; // ISO date string
  timeSlot: TimeSlot;
  role: "Lead" | "Assistant";
  status: "Scheduled" | "Open Shift" | "Called Off" | "Completed";
  notes?: string;
}

export interface DailySchedule {
  date: string;
  assignments: ScheduleAssignment[];
  rooms: Room[];
  staff: Staff[];
}

export interface ShiftTemplate {
  id: string;
  name: string;
  dayOfWeek?: number; // 0-6 (Sunday to Saturday)
  assignments: Omit<ScheduleAssignment, "id" | "date">[];
}

export interface ScheduleStats {
  totalStaff: number;
  staffPresent: number;
  ratioStatus: number; // percentage
  openShifts: number;
  criticalExpiry: number;
  expiringSoon: number;
}
