export interface LoginRequest {
  pin: string;
  storeId: string;
  cashRegisterId: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    permissions: string[];
  };
}

export interface StoreListItem {
  id: string;
  name: string;
  code: string;
}

export interface CashRegisterListItem {
  id: string;
  name: string;
  code: string;
  storeId: string;
  isActive: boolean;
}

export interface CashSessionDto {
  id: string;
  storeId: string;
  registerId: string;
  openedBy: string;
  openedAt: string;
  closedBy: string | null;
  closedAt: string | null;
  openingBalance: number;
  closingBalance: number;
  expectedBalance: number;
  difference: number;
  status: 'Open' | 'Closed';
  notes: string | null;
}

export interface OpenSessionRequest {
  storeId: string;
  registerId: string;
  openingBalance: number;
}

export interface CloseSessionRequest {
  closingBalance: number;
}

export interface SessionSummary {
  totalCash: number;
  totalCard: number;
  totalOther: number;
  totalSales: number;
  totalReturns: number;
  netTotal: number;
  transactionCount: number;
  expectedCash: number;
}
