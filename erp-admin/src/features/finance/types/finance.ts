// Current Account Types
export enum CurrentAccountType {
  Customer = 0,
  Supplier = 1,
}

export enum TransactionType {
  Debit = 0,
  Credit = 1,
}

export interface CurrentAccountDto {
  id: string;
  code: string;
  name: string;
  accountType: CurrentAccountType;
  entityId?: string | null;
  balance: number;
  phone?: string | null;
  email?: string | null;
  notes?: string | null;
}

export interface CurrentAccountDetailDto extends CurrentAccountDto {
}

export interface CurrentAccountStatementDto {
  id: string;
  accountId: string;
  transactionType: TransactionType;
  amount: number;
  documentType?: string | null;
  documentId?: string | null;
  description: string;
  transactionDate: string;
  runningBalance: number;
}

export interface ManualTransactionRequest {
  currentAccountId: string;
  transactionType: TransactionType;
  amount: number;
  description: string;
  documentReference?: string;
}

export interface CurrentAccountFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  accountType?: CurrentAccountType;
}

export interface StatementFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  startDate?: string;
  endDate?: string;
}

// Bank Account Types
export enum BankTransactionType {
  Deposit = 'Deposit',
  Withdrawal = 'Withdrawal',
  Transfer = 'Transfer',
  Fee = 'Fee',
  Interest = 'Interest',
}

export interface BankAccountDto {
  id: string;
  name: string;
  bankName: string;
  accountNo: string;
  iban: string;
  balance: number;
}

export interface BankAccountDetailDto extends BankAccountDto {
  branchName?: string;
  currencyCode: string;
  createdAt: string;
}

export interface BankStatementDto {
  id: string;
  date: string;
  transactionType: BankTransactionType;
  amount: number;
  description: string;
  documentReference?: string;
  runningBalance: number;
}

export interface BankAccountFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
}

export interface BankStatementFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  startDate?: string;
  endDate?: string;
}

// Cash Transaction Types
export enum CashTransactionType {
  CashIn = 'CashIn',
  CashOut = 'CashOut',
  Sale = 'Sale',
  Return = 'Return',
}

export interface CashTransactionDto {
  id: string;
  date: string;
  transactionType: CashTransactionType;
  amount: number;
  description: string;
  storeName: string;
  storeId: string;
  cashSessionId?: string;
}

export interface CashTransactionFilter {
  pageNumber: number;
  pageSize: number;
  sortField?: string;
  sortDirection?: string;
  search?: string;
  storeId?: string;
  transactionType?: CashTransactionType;
  startDate?: string;
  endDate?: string;
}
