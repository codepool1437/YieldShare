export const EQUIPMENT_CATEGORIES = [
  "Tractor",
  "Harvester",
  "Irrigation",
  "Tillage",
  "Sprayer",
  "Other",
] as const;

export type EquipmentCategory = (typeof EQUIPMENT_CATEGORIES)[number];

export interface EquipmentOwner {
  id: string;
  name: string;
  location: string;
}

export interface Equipment {
  sampleTile?:number;
  id: string;
  name: string;
  description: string;
  category: EquipmentCategory;
  location: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  owner: EquipmentOwner | null;
}

export interface EquipmentInput {
  name: string;
  description: string;
  category: EquipmentCategory;
  location: string;
  imageUrl?: string;
}

export interface EquipmentQuery {
  day?:string; place?:string; sort?:"name";
  search?: string;
  category?: EquipmentCategory | "";
  page?: number;
  pageSize?: number;
}

export interface EquipmentPagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface EquipmentPage {
  items: Equipment[];
  pagination: EquipmentPagination;
}
