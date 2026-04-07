// ─── Teslimat Takvimi (Delivery Schedule) ────────────────────────────

export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const DAY_OF_WEEK_LABELS: Record<DayOfWeek, string> = {
  0: 'Pazar',
  1: 'Pazartesi',
  2: 'Salı',
  3: 'Çarşamba',
  4: 'Perşembe',
  5: 'Cuma',
  6: 'Cumartesi',
};

export interface ScheduleDto {
  id: string;
  storeId: string;
  storeName: string;
  warehouseId: string;
  warehouseName: string;
  dayOfWeek: DayOfWeek;
  cutoffTime: string;       // "HH:mm"
  deliveryTime: string;     // "HH:mm"
  isActive: boolean;
  exceptions: ScheduleExceptionDto[];
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleListDto {
  id: string;
  storeName: string;
  warehouseName: string;
  dayOfWeek: DayOfWeek;
  cutoffTime: string;
  deliveryTime: string;
  isActive: boolean;
  exceptionCount: number;
  createdAt: string;
}

export interface ScheduleExceptionDto {
  id: string;
  date: string;             // "YYYY-MM-DD"
  reason: string | null;
  isAdditional: boolean;    // true = ek teslimat, false = iptal
  alternativeTime: string | null; // "HH:mm" — ek teslimat saati
}

export interface CreateScheduleRequest {
  storeId: string;
  warehouseId: string;
  dayOfWeek: number;
  cutoffTime: string;
  deliveryTime: string;
}

export interface UpdateScheduleRequest {
  storeId: string;
  warehouseId: string;
  dayOfWeek: number;
  cutoffTime: string;
  deliveryTime: string;
  isActive?: boolean;
}

export interface CreateExceptionRequest {
  date: string;
  reason?: string;
  isAdditional: boolean;
  alternativeTime?: string;
}

export interface NextDeliveryDto {
  storeId: string;
  storeName: string;
  nextDeliveryDate: string;
  nextDeliveryTime: string;
  cutoffDate: string;
  cutoffTime: string;
}

export interface ScheduleFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
  dayOfWeek?: number;
}
