import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  WarehouseDto,
  WarehouseFilter,
  CreateWarehouseRequest,
  UpdateWarehouseRequest,
  ZoneDto,
  CreateZoneRequest,
  LocationDto,
  CreateLocationRequest,
} from '../types/warehouse';

export const warehouseKeys = {
  all: ['warehouses'] as const,
  lists: () => [...warehouseKeys.all, 'list'] as const,
  list: (params: WarehouseFilter) => [...warehouseKeys.lists(), params] as const,
  details: () => [...warehouseKeys.all, 'detail'] as const,
  detail: (id: string) => [...warehouseKeys.details(), id] as const,
  zones: (id: string) => [...warehouseKeys.detail(id), 'zones'] as const,
  locations: (warehouseId: string, zoneId: string) =>
    [...warehouseKeys.zones(warehouseId), zoneId, 'locations'] as const,
};

export const warehouseApi = {
  getAll: (params: WarehouseFilter) =>
    apiClient
      .get('/warehouses', { params })
      .then((res) => unwrapPaged<WarehouseDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/warehouses/${id}`).then((res) => unwrap<WarehouseDto>(res)),

  create: (data: CreateWarehouseRequest) =>
    apiClient.post('/warehouses', data).then((res) => unwrap<WarehouseDto>(res)),

  update: (id: string, data: UpdateWarehouseRequest) =>
    apiClient.put(`/warehouses/${id}`, data).then((res) => unwrap<WarehouseDto>(res)),

  delete: (id: string) => apiClient.delete(`/warehouses/${id}`),

  search: (query: string) =>
    apiClient
      .get('/warehouses/search', { params: { q: query } })
      .then((res) => unwrap<WarehouseDto[]>(res)),

  // Zones
  getZones: (warehouseId: string) =>
    apiClient
      .get(`/warehouses/${warehouseId}/zones`)
      .then((res) => unwrap<ZoneDto[]>(res)),

  createZone: (warehouseId: string, data: CreateZoneRequest) =>
    apiClient
      .post(`/warehouses/${warehouseId}/zones`, data)
      .then((res) => unwrap<ZoneDto>(res)),

  deleteZone: (warehouseId: string, zoneId: string) =>
    apiClient.delete(`/warehouses/${warehouseId}/zones/${zoneId}`),

  // Locations
  getLocations: (warehouseId: string, zoneId: string) =>
    apiClient
      .get(`/warehouses/${warehouseId}/zones/${zoneId}/locations`)
      .then((res) => unwrap<LocationDto[]>(res)),

  createLocation: (warehouseId: string, zoneId: string, data: CreateLocationRequest) =>
    apiClient
      .post(`/warehouses/${warehouseId}/zones/${zoneId}/locations`, data)
      .then((res) => unwrap<LocationDto>(res)),

  deleteLocation: (warehouseId: string, zoneId: string, locationId: string) =>
    apiClient.delete(
      `/warehouses/${warehouseId}/zones/${zoneId}/locations/${locationId}`
    ),
};
