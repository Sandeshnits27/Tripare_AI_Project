export interface HotelSearch {
  city: string;
  checkInDate: string;
  checkOutDate: string;
}

export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  supplier: "Supplier A" | "Supplier B";
}

export type SupplierResult =
  | { status: "ok"; hotels: Hotel[] }
  | { status: "failed"; error: string }
  | { status: "cancelled"; error: string };

export type SearchResult =
  | Hotel
  | { message: "No hotels found" }
  | { error: string };
