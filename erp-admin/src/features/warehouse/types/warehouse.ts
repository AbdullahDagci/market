export enum ZoneType {
  Receiving = 'Receiving',
  Storage = 'Storage',
  Shipping = 'Shipping',
  Cold = 'Cold',
  Frozen = 'Frozen',
}

export interface LocationDto {
  id: string;
  zoneId: string;
  code: string;
  aisle: string;
  rack: string;
  shelf: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ZoneDto {
  id: string;
  warehouseId: string;
  code: string;
  name: string;
  type: ZoneType;
  locationCount: number;
  locations: LocationDto[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WarehouseDto {
  id: string;
  code: string;
  name: string;
  city: string;
  district: string;
  address: string;
  isDefault: boolean;
  isActive: boolean;
  zoneCount: number;
  zones: ZoneDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateWarehouseRequest {
  code: string;
  name: string;
  city: string;
  district: string;
  address: string;
  isDefault?: boolean;
}

export interface UpdateWarehouseRequest extends CreateWarehouseRequest {
  isActive?: boolean;
}

export interface CreateZoneRequest {
  code: string;
  name: string;
  type: ZoneType;
}

export interface CreateLocationRequest {
  code: string;
  aisle: string;
  rack: string;
  shelf: string;
}

export interface WarehouseFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
