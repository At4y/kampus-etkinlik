import { client } from "./client";
import type { CampusEvent, Category } from "../types/campus-event";

// API'ye gönderilen gövde: owner yok, onu backend token'dan belirler
export interface EventPayload {
  title: string;
  category: Category;
  date: string; // GG-AA-YYYY
  time: string;
  location: string;
  capacity: number;
  description: string;
}

export interface EventQuery {
  search?: string;
  category?: Category | "";
}

export async function getEvents(query: EventQuery = {}): Promise<CampusEvent[]> {
  // Sadece dolu olan parametreleri isteğe ekle
  const params: Record<string, string> = {};
  if (query.search && query.search.trim() !== "") {
    params.search = query.search.trim();
  }
  if (query.category) {
    params.category = query.category;
  }
  const res = await client.get<CampusEvent[]>("/events", { params });
  return res.data;
}

export async function getUpcomingEvents(): Promise<CampusEvent[]> {
  const res = await client.get<CampusEvent[]>("/events/upcoming");
  return res.data;
}

export async function getEventById(id: string): Promise<CampusEvent> {
  const res = await client.get<CampusEvent>(`/events/${id}`);
  return res.data;
}

export async function createEvent(data: EventPayload): Promise<CampusEvent> {
  const res = await client.post<CampusEvent>("/events", data);
  return res.data;
}

export async function updateEvent(
  id: string,
  data: Partial<EventPayload>
): Promise<CampusEvent> {
  const res = await client.patch<CampusEvent>(`/events/${id}`, data);
  return res.data;
}

export async function deleteEvent(id: string): Promise<void> {
  await client.delete(`/events/${id}`);
}