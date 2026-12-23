import api from "./api";
import type { ApiResponse } from "../types/auth";
import type { Availability, DashboardSummary, Exchange, ExchangeInput, ExchangePage, ExchangeQuery } from "../types/exchange";

const path = "/exchanges";
export async function createExchange(input: ExchangeInput) {
  const response = await api.post<ApiResponse<Exchange>>(path, input);
  return response.data.data;
}
export async function listExchanges(query: ExchangeQuery, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<ExchangePage>>(path, { params: query, signal });
  return response.data.data;
}
export async function decideExchange(id: string, status: "accepted" | "rejected" | "cancelled") {
  const response = await api.patch<ApiResponse<Exchange>>(`${path}/${encodeURIComponent(id)}/status`, { status });
  return response.data.data;
}
export async function getAvailability(equipmentId: string, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<Availability>>(`${path}/availability/${encodeURIComponent(equipmentId)}`, { signal });
  return response.data.data;
}
export async function getDashboardSummary(signal?: AbortSignal) {
  const response = await api.get<ApiResponse<DashboardSummary>>(`${path}/summary`, { signal });
  return response.data.data;
}
