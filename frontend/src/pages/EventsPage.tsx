import { useEffect, useState } from "react";
import type { CampusEvent, Category } from "../types/campus-event";
import { getErrorMessage } from "../api/client";
import { getEvents } from "../api/event-service";
import EventFilter from "../components/events/EventFilter";
import EventList from "../components/events/EventList";

const categories: Category[] = ["Seminer", "Atölye", "Söyleşi", "Yarışma"];

function EventsPage() {
  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  // Arama ya da kategori değişince API'den yeniden istenir
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getEvents({ search: searchText, category })
      .then((list) => {
        if (!cancelled) setEvents(list);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    // Eski istek geç dönerse yeni sonucun üstüne yazmasın
    return () => {
      cancelled = true;
    };
  }, [searchText, category]);

  const filtering = searchText.trim() !== "" || category !== "";

  return (
    <>
      <EventFilter
        searchText={searchText}
        category={category}
        categories={categories}
        onSearchChange={setSearchText}
        onCategoryChange={setCategory}
      />
      {loading && <p className="sonuc">Yükleniyor…</p>}
      {!loading && error && (
        <p className="hata" role="alert">
          {error}
        </p>
      )}
      {!loading && !error && (
        <>
          {events.length > 0 && (
            <p id="sonuc">{events.length} etkinlik listeleniyor.</p>
          )}
          <EventList
            events={events}
            emptyText={
              filtering
                ? "Aramanıza uygun etkinlik bulunamadı."
                : "Henüz etkinlik yok."
            }
          />
        </>
      )}
    </>
  );
}

export default EventsPage;