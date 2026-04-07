import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { warehouseApi, warehouseKeys } from '../api/warehouseApi';
import type {
  WarehouseFilter,
  CreateWarehouseRequest,
  UpdateWarehouseRequest,
  CreateZoneRequest,
  CreateLocationRequest,
} from '../types/warehouse';

export function useWarehouses(params: WarehouseFilter) {
  return useQuery({
    queryKey: warehouseKeys.list(params),
    queryFn: () => warehouseApi.getAll(params),
  });
}

export function useWarehouse(id: string) {
  return useQuery({
    queryKey: warehouseKeys.detail(id),
    queryFn: () => warehouseApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateWarehouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateWarehouseRequest) => warehouseApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
      toast.success('Depo oluşturuldu');
    },
    onError: () => toast.error('Depo oluşturulamadı'),
  });
}

export function useUpdateWarehouse(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateWarehouseRequest) => warehouseApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
      toast.success('Depo güncellendi');
    },
    onError: () => toast.error('Depo güncellenemedi'),
  });
}

export function useDeleteWarehouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => warehouseApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
      toast.success('Depo silindi');
    },
    onError: () => toast.error('Depo silinemedi'),
  });
}

// Zone hooks
export function useWarehouseZones(warehouseId: string) {
  return useQuery({
    queryKey: warehouseKeys.zones(warehouseId),
    queryFn: () => warehouseApi.getZones(warehouseId),
    enabled: !!warehouseId,
  });
}

export function useCreateZone(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateZoneRequest) =>
      warehouseApi.createZone(warehouseId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(warehouseId) });
      queryClient.invalidateQueries({ queryKey: warehouseKeys.zones(warehouseId) });
      toast.success('Bölge eklendi');
    },
    onError: () => toast.error('Bölge eklenemedi'),
  });
}

export function useDeleteZone(warehouseId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (zoneId: string) => warehouseApi.deleteZone(warehouseId, zoneId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(warehouseId) });
      queryClient.invalidateQueries({ queryKey: warehouseKeys.zones(warehouseId) });
      toast.success('Bölge silindi');
    },
    onError: () => toast.error('Bölge silinemedi'),
  });
}

// Location hooks
export function useCreateLocation(warehouseId: string, zoneId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLocationRequest) =>
      warehouseApi.createLocation(warehouseId, zoneId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(warehouseId) });
      queryClient.invalidateQueries({
        queryKey: warehouseKeys.locations(warehouseId, zoneId),
      });
      toast.success('Lokasyon eklendi');
    },
    onError: () => toast.error('Lokasyon eklenemedi'),
  });
}

export function useDeleteLocation(warehouseId: string, zoneId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (locationId: string) =>
      warehouseApi.deleteLocation(warehouseId, zoneId, locationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.detail(warehouseId) });
      queryClient.invalidateQueries({
        queryKey: warehouseKeys.locations(warehouseId, zoneId),
      });
      toast.success('Lokasyon silindi');
    },
    onError: () => toast.error('Lokasyon silinemedi'),
  });
}
