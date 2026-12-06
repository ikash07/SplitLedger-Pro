export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type SplitMode = 'equal' | 'exact' | 'percentage';

export type GroupType = 'Trip' | 'Home' | 'Dining' | 'Event';

export type PaymentMethod = 'UPI' | 'Bank Transfer' | 'Cash' | 'Card';

export type BadgeTone =
  | 'neutral'
  | 'brand'
  | 'positive'
  | 'negative'
  | 'warning'
  | 'info';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  locale: string;
  label: string;
}

export interface CategoryMeta {
  id: string;
  label: string;
  color: string;
  bg: string;
}

export interface GroupTypeMeta {
  id: GroupType;
  label: string;
  accent: string;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  handle: string;
  color: string;
}

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  description: string;
  memberIds: string[];
  createdAt: string;
}

export interface ExpenseSplit {
  memberId: string;
  amount: number;
  percentage: number;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  amount: number;
  category: string;
  paidBy: string;
  date: string;
  splitMode: SplitMode;
  notes: string;
  splits: ExpenseSplit[];
}

export interface Settlement {
  id: string;
  groupId: string;
  fromMemberId: string;
  toMemberId: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  note: string;
}

export interface MemberLedgerEntry {
  memberId: string;
  member: Member;
  totalPaid: number;
  totalShare: number;
  settledOut: number;
  settledIn: number;
  netBalance: number;
}

export interface SimplifiedTransfer {
  id: string;
  fromId: string;
  fromMember: Member;
  toId: string;
  toMember: Member;
  amount: number;
  groupId?: string;
}

export interface GroupSummary extends Group {
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  expenseCount: number;
  totalSpend: number;
  ledger: MemberLedgerEntry[];
  transfers: SimplifiedTransfer[];
  allSettled: boolean;
  activeUserNet: number;
}

export interface ActiveUserSummary {
  totalGroupSpend: number;
  totalPaid: number;
  totalShare: number;
  netBalance: number;
  owedToYou: number;
  youOwe: number;
}

export interface CategoryStat extends CategoryMeta {
  amount: number;
  count: number;
  percentage: number;
}

export interface ExpenseFilters {
  query?: string;
  groupId?: string;
  category?: string;
  paidBy?: string;
  splitMode?: string;
  sortBy?: string;
}

export interface ExpenseModalState {
  isOpen: boolean;
  defaultGroupId: string;
  editingExpense: Expense | null;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'neutral';
}
