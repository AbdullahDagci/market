export interface LoginRequest {
  email: string;
  password: string;
  warehouseId?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    warehouseId?: string;
    warehouseName?: string;
    roles: string[];
    permissions: string[];
  };
}

export interface WarehouseOption {
  id: string;
  name: string;
}
