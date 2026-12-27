export type TxType = 'income' | 'expense';

export interface Category {
  id: string;
  type: TxType;
  name_en: string;
  name_ur: string;
}

export interface Tx {
  id: string;
  type: TxType;
  amount: number;
  categoryId: string;
  description: string;
  date: string;
}

export interface BudgetRow {
  categoryId: string;
  budget: number;
  spent: number;
}

export interface TxInput {
  clientId: string;
  type: TxType;
  amount: string;
  categoryId: string;
  description: string;
  date: string;
}

export type ErrorCode =
  | 'amount' | 'category' | 'date' | 'description' | 'categoryName' | 'categoryExists'
  | 'pinFormat' | 'pinWrong' | 'pinMismatch' | 'locked' | 'auth' | 'setup' | 'server';

export type Result<T = undefined> =
  | { ok: true; data: T }
  | { ok: false; error: ErrorCode };
