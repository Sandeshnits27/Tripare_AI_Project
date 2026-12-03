import express, { type NextFunction, type Request, type Response } from "express";
import { Connection, Client } from "@temporalio/client";
import { API_PORT, TEMPORAL_ADDRESS, TEMPORAL_NAMESPACE, TASK_QUEUE } from "./config";
import { registerSupplierRoutes } from "./supplierServer";
import type { HotelSearch } from "./types";
import { compareHotelRates } from "./workflows";

const app = express();
app.use(express.json());
registerSupplierRoutes(app);

let temporalClient: Client | null = null;

async function getTemporalClient(): Promise<Client> {
  if (!temporalClient) {
    const connection = await Connection.connect({ address: TEMPORAL_ADDRESS });
    temporalClient = new Client({ connection, namespace: TEMPORAL_NAMESPACE });
  }
  return temporalClient;
}

function validateSearch(body: unknown): body is HotelSearch {
  if (!body || typeof body !== "object") return false;
  const search = body as Partial<HotelSearch>;
  return typeof search.city === "string" &&
    search.city.trim().length > 0 &&
    typeof search.checkInDate === "string" &&
    typeof search.checkOutDate === "string";
}

app.post("/api/search-hotels", async (req: Request, res: Response) => {
  if (!validateSearch(req.body)) {
    res.status(400).json({ error: "City, check-in date, and check-out date are required" });
    return;
  }

  if (req.body.checkOutDate <= req.body.checkInDate) {
    res.status(400).json({ error: "Check-out date must be after check-in date" });
    return;
  }

  try {
    const client = await getTemporalClient();
    const workflowId = `hotel-search-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const handle = await client.workflow.start(compareHotelRates, {
      taskQueue: TASK_QUEUE,
      workflowId,
      args: [req.body]
    });

    try {
      const result = await handle.result();
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Hotel search failed";
      res.status(502).json({ error: message });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to start hotel search";
    res.status(503).json({ error: message });
  }
});

app.delete("/api/search-hotels/:workflowId", async (req: Request, res: Response) => {
  try {
    if (typeof req.params.workflowId !== "string") {
      res.status(400).json({ error: "Workflow ID is required" });
      return;
    }
    const client = await getTemporalClient();
    const handle = client.workflow.getHandle(req.params.workflowId);
    await handle.cancel();
    res.status(202).json({ message: "Search cancelled" });
  } catch (error) {
    res.status(404).json({
      error: error instanceof Error ? error.message : "Workflow could not be cancelled"
    });
  }
});

app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(API_PORT, () => {
  console.log(`Backend listening on http://localhost:${API_PORT}`);
});
