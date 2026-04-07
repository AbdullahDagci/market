export interface DelegationRoleDto {
  id: string;
  roleId: string;
  roleName: string;
}

export interface DelegationDto {
  id: string;
  delegatorUserId: string;
  delegatorName: string;
  delegateUserId: string;
  delegateName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: DelegationStatus;
  roles: DelegationRoleDto[];
  createdAt: string;
}

export interface DelegationListDto {
  id: string;
  delegatorName: string;
  delegateName: string;
  startDate: string;
  endDate: string;
  status: DelegationStatus;
  roleCount: number;
}

export type DelegationStatus = 'Active' | 'Expired' | 'Revoked';

export interface CreateDelegationRequest {
  delegateUserId: string;
  roleIds: string[];
  startDate: string;
  endDate: string;
  reason: string;
}

export interface DelegationFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  status?: DelegationStatus;
}
