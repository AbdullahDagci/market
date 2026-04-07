export enum OkcDeviceStatus {
  Active = 'Active',
  Inactive = 'Inactive',
  Maintenance = 'Maintenance',
  Disconnected = 'Disconnected',
}

export enum ConnectionType {
  TCP = 'TCP',
  Serial = 'Serial',
  USB = 'USB',
}

export interface ZReportDto {
  id: string;
  okcDeviceId: string;
  reportNumber: string;
  reportDate: string;
  totalSales: number;
  totalReturns: number;
  createdAt: string;
}

export interface OkcDeviceDto {
  id: string;
  storeId: string;
  storeName: string;
  cashRegisterId: string;
  cashRegisterName: string;
  brand: string;
  model: string;
  serialNumber: string;
  status: OkcDeviceStatus;
  connectionType: ConnectionType;
  ipAddress: string | null;
  port: number | null;
  isActive: boolean;
  lastZReportDate: string | null;
  zReports: ZReportDto[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateOkcDeviceRequest {
  storeId: string;
  cashRegisterId: string;
  brand: string;
  model: string;
  serialNumber: string;
  connectionType: ConnectionType;
  ipAddress?: string;
  port?: number;
}

export interface UpdateOkcDeviceRequest extends CreateOkcDeviceRequest {
  isActive?: boolean;
}

export interface ChangeOkcStatusRequest {
  status: OkcDeviceStatus;
}

export interface OkcDeviceFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
  status?: OkcDeviceStatus;
}
