import api from "./api";
import type { ApiResponse } from "../types/auth";
import type {
  Equipment,
  EquipmentInput,
  EquipmentPage,
  EquipmentQuery,
} from "../types/equipment";

const equipmentEndpoint = "/equipment";

export async function getMarketplace(query: EquipmentQuery = {}, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<EquipmentPage>>(equipmentEndpoint, {
    params: query, signal,
  });
  return response.data.data;
}

export async function getMyEquipment(query: EquipmentQuery = {}, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<EquipmentPage>>(
    `${equipmentEndpoint}/mine`,
    { params: query, signal },
  );
  return response.data.data;
}

export async function getEquipment(id: string, signal?: AbortSignal) {
  const response = await api.get<ApiResponse<Equipment>>(
    `${equipmentEndpoint}/${encodeURIComponent(id)}`,
    { signal },
  );
  return response.data.data;
}

export async function createEquipment(input: EquipmentInput) {
  const response = await api.post<ApiResponse<Equipment>>(
    equipmentEndpoint,
    input,
  );
  return response.data.data;
}

export async function updateEquipment(id: string, input: EquipmentInput) {
  const response = await api.patch<ApiResponse<Equipment>>(
    `${equipmentEndpoint}/${encodeURIComponent(id)}`,
    input,
  );
  return response.data.data;
}

export async function deactivateEquipment(id: string) {
  await api.delete<ApiResponse<null>>(
    `${equipmentEndpoint}/${encodeURIComponent(id)}`,
  );
}
