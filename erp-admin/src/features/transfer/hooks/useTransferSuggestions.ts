import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { suggestionKeys, transferSuggestionApi } from '../api/transferSuggestionApi';
import type { SuggestionFilter } from '../types/transferSuggestion';

// ─── Transfer Suggestion Hooks ──────────────────────────────────────

export function useSuggestions(params: SuggestionFilter) {
  return useQuery({
    queryKey: suggestionKeys.list(params),
    queryFn: () => transferSuggestionApi.getAll(params),
  });
}

export function useSuggestion(id: string) {
  return useQuery({
    queryKey: suggestionKeys.detail(id),
    queryFn: () => transferSuggestionApi.getById(id),
    enabled: !!id,
  });
}

export function useAcceptSuggestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => transferSuggestionApi.accept(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() });
      toast.success('Öneri kabul edildi');
    },
    onError: () => toast.error('Öneri kabul edilemedi'),
  });
}

export function useRejectSuggestion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => transferSuggestionApi.reject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: suggestionKeys.lists() });
      toast.success('Öneri reddedildi');
    },
    onError: () => toast.error('Öneri reddedilemedi'),
  });
}
