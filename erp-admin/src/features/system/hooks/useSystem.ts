import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  systemKeys,
  userApi,
  roleApi,
  permissionApi,
  systemSettingApi,
  auditLogApi,
  notificationApi,
  backgroundJobApi,
} from '../api/systemApi';
import type {
  UserFilter,
  CreateUserRequest,
  UpdateUserRequest,
  RoleFilter,
  CreateRoleRequest,
  UpdateRoleRequest,
  SystemSettingFilter,
  UpdateSystemSettingRequest,
  AuditLogFilter,
  NotificationFilter,
  BackgroundJobFilter,
} from '../types/system';

// ─── Kullanıcılar ─────────────────────────────────────────────────
export function useUsers(params: UserFilter) {
  return useQuery({
    queryKey: systemKeys.userList(params),
    queryFn: () => userApi.getAll(params),
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: systemKeys.userDetail(id),
    queryFn: () => userApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateUserRequest) => userApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.users() });
      toast.success('Kullanıcı oluşturuldu');
    },
    onError: () => toast.error('Kullanıcı oluşturulamadı'),
  });
}

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateUserRequest) => userApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.userDetail(id) });
      qc.invalidateQueries({ queryKey: systemKeys.users() });
      toast.success('Kullanıcı güncellendi');
    },
    onError: () => toast.error('Kullanıcı güncellenemedi'),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.users() });
      toast.success('Kullanıcı silindi');
    },
    onError: () => toast.error('Kullanıcı silinemedi'),
  });
}

// ─── Roller ───────────────────────────────────────────────────────
export function useRoles(params: RoleFilter) {
  return useQuery({
    queryKey: systemKeys.roleList(params),
    queryFn: () => roleApi.getAll(params),
  });
}

export function useRole(id: string) {
  return useQuery({
    queryKey: systemKeys.roleDetail(id),
    queryFn: () => roleApi.getById(id),
    enabled: !!id,
  });
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateRoleRequest) => roleApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.roles() });
      toast.success('Rol oluşturuldu');
    },
    onError: () => toast.error('Rol oluşturulamadı'),
  });
}

export function useUpdateRole(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateRoleRequest) => roleApi.update(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.roleDetail(id) });
      qc.invalidateQueries({ queryKey: systemKeys.roles() });
      toast.success('Rol güncellendi');
    },
    onError: () => toast.error('Rol güncellenemedi'),
  });
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => roleApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.roles() });
      toast.success('Rol silindi');
    },
    onError: () => toast.error('Rol silinemedi'),
  });
}

// ─── İzinler ──────────────────────────────────────────────────────
export function usePermissions() {
  return useQuery({
    queryKey: systemKeys.permissions(),
    queryFn: () => permissionApi.getAll(),
  });
}

// ─── Sistem Ayarları ──────────────────────────────────────────────
export function useSystemSettings(params: SystemSettingFilter) {
  return useQuery({
    queryKey: systemKeys.settingList(params),
    queryFn: () => systemSettingApi.getAll(params),
  });
}

export function useUpdateSystemSetting(key: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSystemSettingRequest) => systemSettingApi.update(key, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.settings() });
      toast.success('Ayar güncellendi');
    },
    onError: () => toast.error('Ayar güncellenemedi'),
  });
}

// ─── Audit Log ────────────────────────────────────────────────────
export function useAuditLogs(params: AuditLogFilter) {
  return useQuery({
    queryKey: systemKeys.auditLogList(params),
    queryFn: () => auditLogApi.getAll(params),
  });
}

export function useAuditLog(id: string) {
  return useQuery({
    queryKey: systemKeys.auditLogDetail(id),
    queryFn: () => auditLogApi.getById(id),
    enabled: !!id,
  });
}

// ─── Bildirimler ──────────────────────────────────────────────────
export function useNotifications(params: NotificationFilter) {
  return useQuery({
    queryKey: systemKeys.notificationList(params),
    queryFn: () => notificationApi.getAll(params),
  });
}

export function useMarkNotificationAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.notifications() });
      toast.success('Bildirim okundu olarak işaretlendi');
    },
    onError: () => toast.error('Bildirim işaretlenemedi'),
  });
}

export function useMarkAllNotificationsAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.notifications() });
      toast.success('Tüm bildirimler okundu olarak işaretlendi');
    },
    onError: () => toast.error('Bildirimler işaretlenemedi'),
  });
}

export function useNotificationPreferences() {
  return useQuery({
    queryKey: systemKeys.notificationPreferences(),
    queryFn: () => notificationApi.getPreferences(),
  });
}

export function useUpdateNotificationPreference() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ key, enabled }: { key: string; enabled: boolean }) =>
      notificationApi.updatePreference(key, enabled),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.notificationPreferences() });
      toast.success('Bildirim tercihi güncellendi');
    },
    onError: () => toast.error('Bildirim tercihi güncellenemedi'),
  });
}

// ─── Arka Plan İşler ─────────────────────────────────────────────
export function useBackgroundJobs(params: BackgroundJobFilter) {
  return useQuery({
    queryKey: systemKeys.jobList(params),
    queryFn: () => backgroundJobApi.getAll(params),
  });
}

export function useTriggerBackgroundJob() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => backgroundJobApi.trigger(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: systemKeys.jobs() });
      toast.success('Arka plan işi tetiklendi');
    },
    onError: () => toast.error('Arka plan işi tetiklenemedi'),
  });
}
