import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { templateKeys, requisitionTemplateApi } from '../api/requisitionTemplateApi';
import { transferKeys } from '../api/transferApi';
import type {
  CreateTemplateRequest,
  UpdateTemplateRequest,
  TemplateFilter,
} from '../types/requisitionTemplate';

// ─── Requisition Template Hooks ─────────────────────────────────────

export function useTemplates(params: TemplateFilter) {
  return useQuery({
    queryKey: templateKeys.list(params),
    queryFn: () => requisitionTemplateApi.getAll(params),
  });
}

export function useTemplate(id: string) {
  return useQuery({
    queryKey: templateKeys.detail(id),
    queryFn: () => requisitionTemplateApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTemplateRequest) => requisitionTemplateApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast.success('Şablon oluşturuldu');
    },
    onError: () => toast.error('Şablon oluşturulamadı'),
  });
}

export function useUpdateTemplate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateTemplateRequest) => requisitionTemplateApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: templateKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast.success('Şablon güncellendi');
    },
    onError: () => toast.error('Şablon güncellenemedi'),
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => requisitionTemplateApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: templateKeys.lists() });
      toast.success('Şablon silindi');
    },
    onError: () => toast.error('Şablon silinemedi'),
  });
}

export function useCreateFromTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => requisitionTemplateApi.createRequisitionFromTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: transferKeys.storeRequests() });
      toast.success('Şablondan talep oluşturuldu');
    },
    onError: () => toast.error('Şablondan talep oluşturulamadı'),
  });
}
