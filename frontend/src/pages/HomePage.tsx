import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { CampusEvent } from "../types/campus-event";
import { getErrorMessage } from "../api/client";
import { getUpcomingEvents } from "../api/event-service";
import EventList from "../components/events/EventList";

function HomePage() {
  const [upcoming, setUpcoming] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Sayfa ilk açıldığında bir kez, yaklaşan etkinlikler istenir
  useEffect(() => {
    getUpcomingEvents()
      .then((list) => setUpcoming(list.slice(0, 2)))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <h2 className="bolum-baslik">Yaklaşan 2 Etkinlik</h2>
      {loading && <p className="sonuc">Yükleniyor…</p>}
      {!loading && error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && (
        <EventList events={upcoming} emptyText="Henüz etkinlik yok." />
      )}
      <Link className="buton" to="/events">
        Tüm etkinlikleri gör
      </Link>
    </>
  );
}

export default HomePage;