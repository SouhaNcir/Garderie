// Types pour le module Événements

export type EventFrequency = "Once" | "Weekly" | "Monthly" | "Yearly";
export type ParticipationType = "Free" | "Paid";
export type EventStatus = "Upcoming" | "Ongoing" | "Completed" | "Cancelled";
export type EventCategory = "Announcement" | "Holiday" | "Activity" | "Meeting" | "Other";

export interface EventReminder {
  id: number;
  reminder_period: string;
  reminder_time: string;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location?: string;
  category: EventCategory;
  frequency: EventFrequency;
  status: EventStatus;
  participation_type: ParticipationType;
  price_per_child?: number;
  max_participants?: number;
  target_audience: ("Parents" | "Staff")[];
  send_email_notification: boolean;
  send_sms_notification: boolean;
  additional_notes?: string;
  poster?: string;
  poster_url?: string;
  reminder?: EventReminder;
  created_at: string;
  updated_at: string;
}

export interface EventFormData {
  title: string;
  description: string;
  event_date: string;
  event_time: string;
  location?: string;
  category: EventCategory;
  frequency: EventFrequency;
  status?: EventStatus;
  participation_type: ParticipationType;
  price_per_child?: number;
  max_participants?: number;
  target_audience: ("Parents" | "Staff")[];
  send_email_notification: boolean;
  send_sms_notification: boolean;
  additional_notes?: string;
  poster?: File;
}

// Helper pour convertir les données du backend vers le frontend
export function mapEventFromAPI(apiEvent: any): Event {
  return {
    id: apiEvent.id,
    title: apiEvent.title,
    description: apiEvent.description || "",
    event_date: apiEvent.event_date,
    event_time: apiEvent.event_time,
    location: apiEvent.location,
    category: apiEvent.category,
    frequency: apiEvent.frequency,
    status: apiEvent.status,
    participation_type: apiEvent.participation_type,
    price_per_child: apiEvent.price_per_child,
    max_participants: apiEvent.max_participants,
    target_audience: apiEvent.target_audience || [],
    send_email_notification: apiEvent.send_email_notification,
    send_sms_notification: apiEvent.send_sms_notification,
    additional_notes: apiEvent.additional_notes,
    poster: apiEvent.poster,
    poster_url: apiEvent.poster_url,
    reminder: apiEvent.reminder,
    created_at: apiEvent.created_at,
    updated_at: apiEvent.updated_at,
  };
}
