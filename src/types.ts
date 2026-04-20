export type TransactionType = 'income' | 'expense';

export type AppTheme = 'geometric' | 'midnight' | 'minimalist';

export type AppFont = 'inter' | 'space-grotesk' | 'jetbrains-mono' | 'outfit';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon?: string;
  color?: string;
}

export interface Account {
  id: string;
  name: string;
  code: 'QATAR' | 'INDIA';
  currency: Currency;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  categoryId: string;
  notes: string;
  type: TransactionType;
  accountId: string;
  isArchived?: boolean;
}

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM
  accountId: string;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
  accountId: string;
}

export interface Settlement {
  id: string;
  date: string;
  month: string; // YYYY-MM
  openingBalance: number;
  closingBalance: number;
  totalIncome: number;
  totalExpense: number;
  status: 'open' | 'closed';
}

export type Currency = {
  code: string;
  symbol: string;
  name: string;
};

export interface UserSettings {
  currency: Currency;
  categories: Category[];
  theme: AppTheme;
  font: AppFont;
  accounts: Account[];
}
