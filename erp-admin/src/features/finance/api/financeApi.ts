import apiClient from '../../../lib/api/client';
import { unwrap, unwrapPaged } from '../../../lib/api/helpers';
import type {
  CurrentAccountDto,
  CurrentAccountDetailDto,
  CurrentAccountStatementDto,
  CurrentAccountFilter,
  StatementFilter,
  ManualTransactionRequest,
  BankAccountDto,
  BankAccountDetailDto,
  BankStatementDto,
  BankAccountFilter,
  BankStatementFilter,
  CashTransactionDto,
  CashTransactionFilter,
} from '../types/finance';

// Query Keys
export const financeKeys = {
  currentAccounts: ['current-accounts'] as const,
  currentAccountLists: () => [...financeKeys.currentAccounts, 'list'] as const,
  currentAccountList: (params: CurrentAccountFilter) => [...financeKeys.currentAccountLists(), params] as const,
  currentAccountDetails: () => [...financeKeys.currentAccounts, 'detail'] as const,
  currentAccountDetail: (id: string) => [...financeKeys.currentAccountDetails(), id] as const,
  currentAccountStatements: (id: string) => [...financeKeys.currentAccounts, 'statements', id] as const,
  currentAccountStatement: (id: string, params: StatementFilter) => [...financeKeys.currentAccountStatements(id), params] as const,

  bankAccounts: ['bank-accounts'] as const,
  bankAccountLists: () => [...financeKeys.bankAccounts, 'list'] as const,
  bankAccountList: (params: BankAccountFilter) => [...financeKeys.bankAccountLists(), params] as const,
  bankAccountDetails: () => [...financeKeys.bankAccounts, 'detail'] as const,
  bankAccountDetail: (id: string) => [...financeKeys.bankAccountDetails(), id] as const,
  bankStatements: (id: string) => [...financeKeys.bankAccounts, 'statements', id] as const,
  bankStatement: (id: string, params: BankStatementFilter) => [...financeKeys.bankStatements(id), params] as const,

  cashTransactions: ['cash-transactions'] as const,
  cashTransactionLists: () => [...financeKeys.cashTransactions, 'list'] as const,
  cashTransactionList: (params: CashTransactionFilter) => [...financeKeys.cashTransactionLists(), params] as const,
};

// Current Account API
export const currentAccountApi = {
  getAll: (params: CurrentAccountFilter) =>
    apiClient
      .get('/current-accounts', { params })
      .then((res) => unwrapPaged<CurrentAccountDto>(res)),

  getById: (id: string) =>
    apiClient
      .get(`/current-accounts/${id}`)
      .then((res) => unwrap<CurrentAccountDetailDto>(res)),

  getStatements: (id: string, params: StatementFilter) =>
    apiClient
      .get(`/current-accounts/${id}/statement`, { params })
      .then((res) => unwrapPaged<CurrentAccountStatementDto>(res)),

  createManualTransaction: (data: ManualTransactionRequest) =>
    apiClient
      .post(`/current-accounts/${data.currentAccountId}/transactions`, data)
      .then((res) => unwrap<void>(res)),
};

// Bank Account API
export const bankAccountApi = {
  getAll: (params: BankAccountFilter) =>
    apiClient
      .get('/bank-accounts', { params })
      .then((res) => unwrapPaged<BankAccountDto>(res)),

  getById: (id: string) =>
    apiClient
      .get(`/bank-accounts/${id}`)
      .then((res) => unwrap<BankAccountDetailDto>(res)),

  getStatements: (id: string, params: BankStatementFilter) =>
    apiClient
      .get(`/bank-accounts/${id}/statements`, { params })
      .then((res) => unwrapPaged<BankStatementDto>(res)),
};

// Cash Transaction API
export const cashTransactionApi = {
  getAll: (params: CashTransactionFilter) =>
    apiClient
      .get('/cash-transactions', { params })
      .then((res) => unwrapPaged<CashTransactionDto>(res)),
};

// Store lookup for filters
export const financeLookupApi = {
  searchStores: (search: string) =>
    apiClient
      .get('/stores', { params: { search, pageSize: 20 } })
      .then((res) => {
        const paged = unwrapPaged<{ id: string; name: string }>(res);
        return paged.items.map((s) => ({ value: s.id, label: s.name }));
      }),
};
