import type { Hotel, SearchResult } from "./types";

export function compareHotelResults(
  supplierA: Hotel[] | null,
  supplierB: Hotel[] | null
): SearchResult {
  if (supplierA === null && supplierB === null) {
    return { error: "Both suppliers failed" };
  }

  const candidates = [
    ...(supplierA ?? []).sort((a, b) => a.price - b.price || a.hotelId.localeCompare(b.hotelId)),
    ...(supplierB ?? []).sort((a, b) => a.price - b.price || a.hotelId.localeCompare(b.hotelId))
  ];

  if (candidates.length === 0) {
    return { message: "No hotels found" };
  }

  candidates.sort((a, b) => {
    const priceDifference = a.price - b.price;
    if (priceDifference !== 0) return priceDifference;
    if (a.supplier === "Supplier A" && b.supplier !== "Supplier A") return -1;
    if (a.supplier !== "Supplier A" && b.supplier === "Supplier A") return 1;
    return a.hotelId.localeCompare(b.hotelId);
  });

  return candidates[0];
}
