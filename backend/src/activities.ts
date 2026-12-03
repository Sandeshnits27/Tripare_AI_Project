import type { Hotel, HotelSearch } from "./types";
import { SUPPLIER_A_URL, SUPPLIER_B_URL } from "./config";

async function fetchSupplier(url: string, search: HotelSearch, supplier: "Supplier A" | "Supplier B"): Promise<Hotel[]> {
  const params = new URLSearchParams({
    city: search.city,
    checkInDate: search.checkInDate,
    checkOutDate: search.checkOutDate
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`${url}?${params}`, { signal: controller.signal });
    if (!response.ok) {
      throw new Error(`${supplier} returned HTTP ${response.status}`);
    }
    const hotels = (await response.json()) as Array<Omit<Hotel, "supplier">>;
    return hotels.map((hotel) => ({ ...hotel, supplier }));
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchSupplierA(search: HotelSearch): Promise<Hotel[]> {
  return fetchSupplier(SUPPLIER_A_URL, search, "Supplier A");
}

export async function fetchSupplierB(search: HotelSearch): Promise<Hotel[]> {
  return fetchSupplier(SUPPLIER_B_URL, search, "Supplier B");
}
