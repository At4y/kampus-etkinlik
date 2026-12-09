import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import { useAuth } from "../context/AuthContext";
import { useEvents } from "../context/EventsContext";
import { apiToInputDate } from "../utils/format-date";
import EventForm from "../components/forms/EventForm";

function EditEventPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { updateEvent } = useEvents();
  const navigate = useNavigate();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setEvent(null);

    getEventById(id ?? "")
      .then((data) => {
        if (!cancelled) setEvent(data);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <p className="sonuc">Yükleniyor…</p>;

  if (error || !event) {
    return (
      <p className="hata" role="alert">
        {error || "Kayıt bulunamadı."}
      </p>
    );
  }

  // Adres elle yazılarak açılsa bile sahibi değilse form gösterilmez
  if (!user || event.owner !== user._id) {
    return (
      <p className="hata" role="alert">
        Bu etkinlik size ait değil.
      </p>
    );
  }

  return (
    <EventForm
      initialData={{
        title: event.title,
        category: event.category,
        date: apiToInputDate(event.date),
        time: event.time,
        location: event.location,
        capacity: String(event.capacity),
        description: event.description,
      }}
      submitText="Güncelle"
      onSubmit={async (data) => {
        await updateEvent(event._id, data);
        navigate("/admin");
      }}
    />
  );
}

export default EditEventPage;