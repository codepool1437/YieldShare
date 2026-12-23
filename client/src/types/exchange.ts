import type { EquipmentPagination } from "./equipment";
export const PRODUCE_UNITS = ["kg", "quintal", "tonne", "litre", "piece"] as const;
export type ProduceUnit = typeof PRODUCE_UNITS[number];
export type ExchangeStatus = "pending" | "accepted" | "rejected" | "cancelled";
export type ExchangeDirection = "sent" | "received";
export interface ExchangeInput {
  equipmentId: string;
  requestedDate: string;
  produceType: string;
  quantity: number;
  unit: ProduceUnit;
  message: string;
}
export interface Exchange extends ExchangeInput {
  id: string; requesterId: string; ownerId: string;
  equipmentName: string; equipmentLocation: string;
  ownerName: string; requesterName: string;
  status: ExchangeStatus; decidedAt: string | null;
  createdAt: string; updatedAt: string;
}
export interface ExchangePage { items: Exchange[]; pagination: EquipmentPagination; }
export interface ExchangeQuery { direction: ExchangeDirection; status?: ExchangeStatus; page: number; pageSize?: number; }
export interface Availability { bookedDates: string[]; timeZone: string; }
export interface DashboardSummary { activeListings: number; sentPending: number; receivedPending: number; upcomingBookings: number; }
