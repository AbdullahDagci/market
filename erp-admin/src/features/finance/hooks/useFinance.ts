import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  financeKeys,
  currentAccountApi,
  bankAccountApi,
  cashTransactionApi,
} from '../api/financeApi';
import type {
  CurrentAccountFilter,
  StatementFilter,
  BankAccountFilter,
  BankStatementFilter,
  CashTransactionFilter,
  ManualTransactionRequest,
} from '../types/finance';

// Current Account Hooks
export function useCurrentAccounts(params: CurrentAccountFilter) {
  return useQuery({
    queryKey: financeKeys.currentAccountList(params),
    queryFn: () => currentAccountApi.getAll(params),
  });
}

export function useCurrentAccount(id: string) {
  return useQuery({
    queryKey: financeKeys.currentAccountDetail(id),
    queryFn: () => currentAccountApi.getById(id),
    enabled: !!id,
  });
}

export function useCurrentAccountStatements(id: string, params: StatementFilter) {
  return useQuery({
    queryKey: financeKeys.currentAccountStatement(id, params),
    queryFn: () => currentAccountApi.getStatements(id, params),
    enabled: !!id,
  });
}

export function useCreateManualTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: ManualTransactionRequest) =>
      currentAccountApi.createManualTransaction(data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({
        queryKey: financeKeys.currentAccountStatements(variables.currentAccountId),
      });
      queryClient.invalidateQueries({
        queryKey: financeKeys.currentAccountDetail(variables.currentAccountId),
      });
      queryClient.invalidateQueries({
        queryKey: financeKeys.currentAccountLists(),
      });
      toast.success('Manuel işlem başarıyla oluşturuldu');
    },
    onError: () => {
      toast.error('Manuel işlem oluşturulurken hata oluştu');
    },
  });
}

// Bank Account Hooks
export function useBankAccounts(params: BankAccountFilter) {
  return useQuery({
    queryKey: financeKeys.bankAccountList(params),
    queryFn: () => bankAccountApi.getAll(params),
  });
}

export function useBankAccount(id: string) {
  return useQuery({
    queryKey: financeKeys.bankAccountDetail(id),
    queryFn: () => bankAccountApi.getById(id),
    enabled: !!id,
  });
}

export function useBankStatements(id: string, params: BankStatementFilter) {
  return useQuery({
    queryKey: financeKeys.bankStatement(id, params),
    queryFn: () => bankAccountApi.getStatements(id, params),
    enabled: !!id,
  });
}

// Cash Transaction Hooks
export function useCashTransactions(params: CashTransactionFilter) {
  return useQuery({
    queryKey: financeKeys.cashTransactionList(params),
    queryFn: () => cashTransactionApi.getAll(params),
  });
}
