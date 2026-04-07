import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  SuggestionDto,
  SuggestionListDto,
  SuggestionFilter,
} from '../types/transferSuggestion';

// ─── Query Keys ─────────────────────────────────────────────────────
export const suggestionKeys = {
  all: ['transfer', 'suggestions'] as const,
  lists: () => [...suggestionKeys.all, 'list'] as const,
  list: (params: SuggestionFilter) => [...suggestionKeys.lists(), params] as const,
  details: () => [...suggestionKeys.all, 'detail'] as const,
  detail: (id: string) => [...suggestionKeys.details(), id] as const,
};

// ─── Transfer Suggestion API ────────────────────────────────────────
export const transferSuggestionApi = {
  getAll: (params: SuggestionFilter) =>
    apiClient.get('/transfer-suggestions', { params }).then((res) => unwrapPaged<SuggestionListDto>(res)),

  getById: (id: string) =>
    apiClient.get(`/transfer-suggestions/${id}`).then((res) => unwrap<SuggestionDto>(res)),

  accept: (id: string) =>
    apiClient.put(`/transfer-suggestions/${id}/accept`).then((res) => unwrap<SuggestionDto>(res)),

  reject: (id: string) =>
    apiClient.put(`/transfer-suggestions/${id}/reject`).then((res) => unwrap<SuggestionDto>(res)),
};
