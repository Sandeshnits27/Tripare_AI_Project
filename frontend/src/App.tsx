import { FormEvent, useState } from "react";

interface HotelSearch {
  city: string;
  checkInDate: string;
  checkOutDate: string;
  mode?: string;
}

interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  supplier: "Supplier A" | "Supplier B";
}

type SearchResponse = Hotel | { message: string } | { error: string };

export default function App() {
  const [form, setForm] = useState<HotelSearch>({
    city: "",
    checkInDate: "",
    checkOutDate: ""
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");

    if (form.checkOutDate <= form.checkInDate) {
      setError("Check-out date must be after check-in date");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/search-hotels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = (await response.json()) as SearchResponse;
      if (!response.ok) {
        setError("error" in data ? data.error : "Hotel search failed");
        return;
      }
      setResult(data);
    } catch {
      setError("Unable to connect to the hotel search service");
    } finally {
      setLoading(false);
    }
  }

  const hotel = result && "hotelId" in result ? result : null;

  return (
    <main>
      <h1>Hotel Rate Comparator</h1>
      <form onSubmit={submit}>
        <label>
          City
          <input
            required
            value={form.city}
            onChange={(event) => setForm({ ...form, city: event.target.value })}
          />
        </label>
        <label>
          Check-in Date
          <input
            required
            type="date"
            value={form.checkInDate}
            onChange={(event) => setForm({ ...form, checkInDate: event.target.value })}
          />
        </label>
        <label>
          Check-out Date
          <input
            required
            type="date"
            value={form.checkOutDate}
            onChange={(event) => setForm({ ...form, checkOutDate: event.target.value })}
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {loading && <p role="status">Loading hotel rates...</p>}
      {error && <p role="alert" className="error">{error}</p>}
      {hotel && (
        <section className="result" aria-live="polite">
          <h2>{hotel.name}</h2>
          <p>Price: ${hotel.price}</p>
          <p>Supplier: {hotel.supplier}</p>
        </section>
      )}
      {result && "message" in result && <p aria-live="polite">{result.message}</p>}
    </main>
  );
}
