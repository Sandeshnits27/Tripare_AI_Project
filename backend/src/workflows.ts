import { ApplicationFailure, proxyActivities } from "@temporalio/workflow";
import type * as activities from "./activities";
import type { Hotel, HotelSearch, SearchResult } from "./types";
import { compareHotelResults } from "./compare";

const {
  fetchSupplierA,
  fetchSupplierB
} = proxyActivities<typeof activities>({
  startToCloseTimeout: "5 seconds",
  retry: {
    initialInterval: "500ms",
    maximumInterval: "2 seconds",
    maximumAttempts: 3,
    backoffCoefficient: 2
  }
});

async function fetchOne(
  fetch: (search: HotelSearch) => Promise<Hotel[]>
): Promise<Hotel[] | null> {
  try {
    return await fetch({ city: "", checkInDate: "", checkOutDate: "" });
  } catch {
    return null;
  }
}

export async function compareHotelRates(search: HotelSearch): Promise<SearchResult> {
  const [supplierA, supplierB] = await Promise.all([
    fetchOne(() => fetchSupplierA(search)),
    fetchOne(() => fetchSupplierB(search))
  ]);

  if (supplierA === null && supplierB === null) {
    throw ApplicationFailure.nonRetryable("Both suppliers failed");
  }

  return compareHotelResults(supplierA, supplierB);
}
