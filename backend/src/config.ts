export const TEMPORAL_ADDRESS =
  process.env.TEMPORAL_ADDRESS ?? "localhost:7233";
export const TEMPORAL_NAMESPACE =
  process.env.TEMPORAL_NAMESPACE ?? "default";
export const TASK_QUEUE =
  process.env.TEMPORAL_TASK_QUEUE ?? "hotel-rate-comparator";
export const API_PORT = Number(process.env.API_PORT ?? 3001);
export const SUPPLIER_A_URL =
  process.env.SUPPLIER_A_URL ?? "http://localhost:3001/supplierA/hotels";
export const SUPPLIER_B_URL =
  process.env.SUPPLIER_B_URL ?? "http://localhost:3001/supplierB/hotels";
