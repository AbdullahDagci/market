import type { ApiResponse, PagedResult } from './types';

/**
 * Axios interceptor response.data döndürür = { success, data, errors, meta }.
 * Bu helper .data alanını çıkarır.
 */
export function unwrap<T>(res: unknown): T {
  const envelope = res as ApiResponse<T>;
  return envelope.data as T;
}

/**
 * Paged API response parse eder. Hem paged hem array formatını destekler:
 * - data: { items: [...], totalCount, ... }  → paged
 * - data: [...]  → array (paged formatına çevirir)
 */
export function unwrapPaged<T>(res: unknown): PagedResult<T> {
  const envelope = res as ApiResponse<any>;
  const data = envelope.data;

  if (Array.isArray(data)) {
    return {
      items: data as T[],
      totalCount: data.length,
      pageNumber: 1,
      pageSize: data.length || 20,
      totalPages: 1,
    };
  }

  return {
    items: (data?.items ?? []) as T[],
    totalCount: data?.totalCount ?? 0,
    pageNumber: data?.pageNumber ?? 1,
    pageSize: data?.pageSize ?? 20,
    totalPages: data?.totalPages ?? 0,
  };
}

/**
 * API response'u SelectOption[] formatına çevirir.
 * apiClient.get() sonrası gelen envelope'u doğru parse eder.
 */
export function toSelectOptions(
  res: unknown,
  valueKey = 'id',
  labelFn: ((item: any) => string) | string = 'name',
): Array<{ value: string; label: string }> {
  const envelope = res as any;
  const data = envelope?.data ?? envelope;

  let items: any[];
  if (Array.isArray(data)) {
    items = data;
  } else if (data?.items && Array.isArray(data.items)) {
    items = data.items;
  } else {
    items = [];
  }

  const getLabelFn = typeof labelFn === 'string'
    ? (item: any) => item[labelFn]
    : labelFn;

  return items.map((item: any) => ({
    value: String(item[valueKey]),
    label: getLabelFn(item),
  }));
}
