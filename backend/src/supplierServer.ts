import type { Express, Request } from "express";
import type { Hotel } from "./types";

const retryFailures = new Map<string, number>();

const hotelLists: Record<"Supplier A" | "Supplier B", Array<Omit<Hotel, "supplier">>> = {
  "Supplier A": [
    { hotelId: "a-1", name: "Seabreeze Hotel", price: 180 },
    { hotelId: "a-2", name: "Grand Central", price: 220 }
  ],
  "Supplier B": [
    { hotelId: "b-1", name: "Seabreeze Hotel", price: 165 },
    { hotelId: "b-2", name: "City Palace", price: 240 }
  ]
};

export function registerSupplierRoutes(app: Express): void {
  app.get("/supplierA/hotels", async (req, res) => {
    await respond(applySupplierBehavior(req.query, "Supplier A"), res);
  });

  app.get("/supplierB/hotels", async (req, res) => {
    await respond(applySupplierBehavior(req.query, "Supplier B"), res);
  });
}

type SupplierBehavior = {
  delay: number;
  status: number;
  hotels: Array<Omit<Hotel, "supplier">>;
};

function applySupplierBehavior(query: Request["query"], supplier: "Supplier A" | "Supplier B"): SupplierBehavior {
  const mode = String(query.mode ?? "").toLowerCase();
  const city = String(query.city ?? "").trim().toLowerCase();
  const baseDelay = mode === "timeout" ? 6000 : 100 + ((city.length * 23) % 250);

  if (mode === "retry" && supplier === "Supplier A") {
    const key = `${supplier}:${city}`;
    const attempts = (retryFailures.get(key) ?? 0) + 1;
    retryFailures.set(key, attempts);
    if (attempts <= 2) return { delay: 100, status: 500, hotels: [] };
  }

  if ((mode === "a-fail" && supplier === "Supplier A") ||
      (mode === "b-fail" && supplier === "Supplier B")) {
    return { delay: 100, status: 500, hotels: [] };
  }
  if ((mode === "a-empty" && supplier === "Supplier A") ||
      (mode === "b-empty" && supplier === "Supplier B") ||
      mode === "both-empty") {
    return { delay: baseDelay, status: 200, hotels: [] };
  }
  if (mode === "timeout" && supplier === "Supplier A") {
    return { delay: baseDelay, status: 200, hotels: hotelLists[supplier] };
  }
  return { delay: baseDelay, status: 200, hotels: hotelLists[supplier] };
}

async function respond(behavior: SupplierBehavior, res: any): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, behavior.delay));
  if (behavior.status !== 200) {
    res.status(behavior.status).json({ error: "Supplier unavailable" });
    return;
  }
  res.json(behavior.hotels);
}
