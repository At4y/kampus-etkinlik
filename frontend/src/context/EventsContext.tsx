import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { CampusEvent, Category, EventFormData } from "../types/campus-event";
import { getErrorMessage } from "../api/client";
import * as eventService from "../api/event-service";
import type { EventPayload } from "../api/event-service";
import { inputToApiDate } from "../utils/format-date";

interface EventsContextValue {
  events: CampusEvent[];
  loading: boolean;
  error: string;
  addEvent: (data: EventFormData) => Promise<void>;
  updateEvent: (id: string, data: EventFormData) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

const EventsContext = createContext<EventsContextValue | null>(null);

// Form verisini API'nin beklediği gövdeye çevirir
function toPayload(data: EventFormData): EventPayload {
  return {
    title: data.title.trim(),
    category: data.category as Category,
    date: inputToApiDate(data.date),
    time: data.time,
    location: data.location.trim(),
    capacity: Number(data.capacity),
    description: data.description.trim(),
  };
}

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Bileşen ilk açıldığında bir kez liste istenir
  useEffect(() => {
    eventService
      .getEvents()
      .then((list) => setEvents(list))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  async function addEvent(data: EventFormData) {
    const created = await eventService.createEvent(toPayload(data));
    setEvents((prev) => [...prev, created]);
  }

  async function updateEvent(id: string, data: EventFormData) {
    const updated = await eventService.updateEvent(id, toPayload(data));
    setEvents((prev) => prev.map((e) => (e._id === id ? updated : e)));
  }

  async function deleteEvent(id: string) {
    await eventService.deleteEvent(id);
    setEvents((prev) => prev.filter((e) => e._id !== id));
  }

  return (
    <EventsContext.Provider
      value={{ events, loading, error, addEvent, updateEvent, deleteEvent }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const value = useContext(EventsContext);
  if (value === null) throw new Error("Provider yok");
  return value;
}