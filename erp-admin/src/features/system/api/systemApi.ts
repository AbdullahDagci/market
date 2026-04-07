import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  UserDto,
  CreateUserRequest,
  UpdateUserRequest,
  UserFilter,
  RoleDto,
  CreateRoleRequest,
  UpdateRoleRequest,
  RoleFilter,
  PermissionGroupDto,
  SystemSettingDto,
  UpdateSystemSettingRequest,
  SystemSettingFilter,
  AuditLogDto,
  AuditLogFilter,
  NotificationDto,
  NotificationPreferenceDto,
  NotificationFilter,
  BackgroundJobDto,
  BackgroundJobFilter,
} from '../types/system';

// ─── Query Keys ─────────────────────────────────────────────────────
export const systemKeys = {
  all: ['system'] as const,
  // Users
  users: () => [...systemKeys.all, 'users'] as const,
  userList: (params: UserFilter) => [...systemKeys.users(), 'list', params] as const,
  userDetail: (id: string) => [...systemKeys.users(), 'detail', id] as const,
  // Roles
  roles: () => [...systemKeys.all, 'roles'] as const,
  roleList: (params: RoleFilter) => [...systemKeys.roles(), 'list', params] as const,
  roleDetail: (id: string) => [...systemKeys.roles(), 'detail', id] as const,
  // Permissions
  permissions: () => [...systemKeys.all, 'permissions'] as const,
  // Settings
  settings: () => [...systemKeys.all, 'settings'] as const,
  settingList: (params: SystemSettingFilter) => [...systemKeys.settings(), 'list', params] as const,
  // Audit Logs
  auditLogs: () => [...systemKeys.all, 'audit-logs'] as const,
  auditLogList: (params: AuditLogFilter) => [...systemKeys.auditLogs(), 'list', params] as const,
  auditLogDetail: (id: string) => [...systemKeys.auditLogs(), 'detail', id] as const,
  // Notifications
  notifications: () => [...systemKeys.all, 'notifications'] as const,
  notificationList: (params: NotificationFilter) => [...systemKeys.notifications(), 'list', params] as const,
  notificationPreferences: () => [...systemKeys.notifications(), 'preferences'] as const,
  // Background Jobs
  jobs: () => [...systemKeys.all, 'jobs'] as const,
  jobList: (params: BackgroundJobFilter) => [...systemKeys.jobs(), 'list', params] as const,
};

// ─── User API ───────────────────────────────────────────────────────
export const userApi = {
  getAll: (params: UserFilter) =>
    apiClient.get('/users', { params }).then((res) => unwrapPaged<UserDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/users/${id}`).then((res) => unwrap<UserDto>(res)),

  create: (data: CreateUserRequest) =>
    apiClient.post('/users', data).then((res) => unwrap<UserDto>(res)),

  update: (id: string, data: UpdateUserRequest) =>
    apiClient.put(`/users/${id}`, data).then((res) => unwrap<UserDto>(res)),

  delete: (id: string) => apiClient.delete(`/users/${id}`),
};

// ─── Role API ───────────────────────────────────────────────────────
export const roleApi = {
  getAll: (params: RoleFilter) =>
    apiClient.get('/roles', { params }).then((res) => unwrapPaged<RoleDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/roles/${id}`).then((res) => unwrap<RoleDto>(res)),

  create: (data: CreateRoleRequest) =>
    apiClient.post('/roles', data).then((res) => unwrap<RoleDto>(res)),

  update: (id: string, data: UpdateRoleRequest) =>
    apiClient.put(`/roles/${id}`, data).then((res) => unwrap<RoleDto>(res)),

  delete: (id: string) => apiClient.delete(`/roles/${id}`),
};

// ─── Permission API ─────────────────────────────────────────────────
export const permissionApi = {
  getAll: () =>
    apiClient.get('/permissions').then((res) => unwrap<PermissionGroupDto[]>(res)),
};

// ─── System Setting API ─────────────────────────────────────────────
export const systemSettingApi = {
  getAll: (params: SystemSettingFilter) =>
    apiClient.get('/system-settings', { params }).then((res) => unwrap<SystemSettingDto[]>(res)),

  update: (key: string, data: UpdateSystemSettingRequest) =>
    apiClient.put(`/system-settings/${key}`, data).then((res) => unwrap<SystemSettingDto>(res)),
};

// ─── Audit Log API ──────────────────────────────────────────────────
export const auditLogApi = {
  getAll: (params: AuditLogFilter) =>
    apiClient.get('/audit-logs', { params }).then((res) => unwrapPaged<AuditLogDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/audit-logs/${id}`).then((res) => unwrap<AuditLogDto>(res)),
};

// ─── Notification API ───────────────────────────────────────────────
export const notificationApi = {
  getAll: (params: NotificationFilter) =>
    apiClient.get('/notifications', { params }).then((res) => unwrapPaged<NotificationDto>(res)),

  markAsRead: (id: string) =>
    apiClient.put(`/notifications/${id}/read`),

  markAllAsRead: () =>
    apiClient.put('/notifications/read-all'),

  getPreferences: () =>
    apiClient.get('/notifications/preferences').then((res) => unwrap<NotificationPreferenceDto[]>(res)),

  updatePreference: (key: string, enabled: boolean) =>
    apiClient.put(`/notifications/preferences/${key}`, { enabled }),
};

// ─── Background Job API ─────────────────────────────────────────────
export const backgroundJobApi = {
  getAll: (params: BackgroundJobFilter) =>
    apiClient.get('/background-jobs', { params }).then((res) => unwrapPaged<BackgroundJobDto>(res)),

  trigger: (id: string) =>
    apiClient.post(`/background-jobs/${id}/trigger`),
};
