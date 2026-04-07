// ─── Kullanıcılar ─────────────────────────────────────────────────
export interface UserDto {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  roles: { id: string; name: string }[];
  storeScopes: { id: string; name: string }[];
  warehouseScopes: { id: string; name: string }[];
  lastLoginAt: string | null;
  createdAt: string;
}

export interface CreateUserRequest {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  isActive: boolean;
  roleIds: string[];
  storeScopeIds: string[];
  warehouseScopeIds: string[];
}

export interface UpdateUserRequest {
  fullName: string;
  email: string;
  password?: string;
  phone?: string;
  isActive: boolean;
  roleIds: string[];
  storeScopeIds: string[];
  warehouseScopeIds: string[];
}

export interface UserFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  isActive?: boolean;
}

// ─── Roller ───────────────────────────────────────────────────────
export interface PermissionDto {
  id: string;
  code: string;
  name: string;
  module: string;
  description?: string;
}

export interface PermissionGroupDto {
  module: string;
  permissions: PermissionDto[];
}

export interface RoleDto {
  id: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  permissions: string[];
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissionIds: string[];
}

export type UpdateRoleRequest = CreateRoleRequest;

export interface RoleFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}

// ─── Sistem Ayarları ──────────────────────────────────────────────
export interface SystemSettingDto {
  id: string;
  key: string;
  value: string;
  description: string | null;
  category: 'general' | 'sales' | 'inventory' | 'finance';
  valueType: 'string' | 'number' | 'boolean';
}

export interface UpdateSystemSettingRequest {
  value: string;
}

export interface SystemSettingFilter {
  category?: string;
}

// ─── Audit Log ────────────────────────────────────────────────────
export interface AuditLogDto {
  id: string;
  entityType: string;
  entityId: string;
  action: 'Create' | 'Update' | 'Delete';
  userId: string;
  userName: string;
  ipAddress: string;
  oldValues: Record<string, unknown> | null;
  newValues: Record<string, unknown> | null;
  createdAt: string;
}

export interface AuditLogFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  action?: string;
  entityType?: string;
}

// ─── Bildirimler ──────────────────────────────────────────────────
export interface NotificationDto {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  isRead: boolean;
  createdAt: string;
}

export interface NotificationPreferenceDto {
  key: string;
  label: string;
  enabled: boolean;
}

export interface NotificationFilter {
  pageNumber: number;
  pageSize: number;
}

// ─── Arka Plan İşler ─────────────────────────────────────────────
export interface BackgroundJobDto {
  id: string;
  name: string;
  cronExpression: string;
  status: 'idle' | 'running' | 'failed' | 'disabled';
  lastRunAt: string | null;
  nextRunAt: string | null;
  lastError: string | null;
  createdAt: string;
}

export interface BackgroundJobFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}
