import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getErrorMessage } from "../api/client";
import { getEventById } from "../api/event-service";
import EventDetail from "../components/events/EventDetail";

function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState<CampusEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Adresteki id değişince etkinlik yeniden istenir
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
      <>
        <p className="hata" role="alert">
          {error || "Kayıt bulunamadı."}
        </p>
        <Link to="/events" className="buton buton-ikincil">
          ← Listeye dön
        </Link>
      </>
    );
  }

  return <EventDetail event={event} />;
}

export default EventDetailPage;