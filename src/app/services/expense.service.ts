import { Injectable, computed, effect, signal } from '@angular/core';
import {
  INITIAL_EXPENSES,
  INITIAL_GROUPS,
  INITIAL_MEMBERS,
  INITIAL_SETTLEMENTS,
} from '../data/seed-data';
import {
  ActiveUserSummary,
  CurrencyCode,
  Expense,
  ExpenseModalState,
  Group,
  GroupSummary,
  GroupType,
  Member,
  PaymentMethod,
  Settlement,
  ToastMessage,
} from '../models/expense.models';
import {
  calculateMemberLedger,
  isAllSettled,
  roundCurrency,
  simplifyDebts,
} from '../utils/expense-calculations';

const STORAGE_KEY = 'splitledger_state_v1';

const MEMBER_PALETTE = [
  '#0f766e',
  '#2563eb',
  '#db2777',
  '#d97706',
  '#7c3aed',
  '#059669',
  '#dc2626',
  '#4f46e5',
];

interface PersistedState {
  members: Member[];
  groups: Group[];
  expenses: Expense[];
  settlements: Settlement[];
  activeUserId: string;
  currency: CurrencyCode;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.groups) &&
        Array.isArray(parsed.expenses)
      ) {
        return {
          members: parsed.members,
          groups: parsed.groups,
          expenses: parsed.expenses,
          settlements: Array.isArray(parsed.settlements)
            ? parsed.settlements
            : [],
          activeUserId: parsed.activeUserId || parsed.members[0]?.id || 'aarav',
          currency: parsed.currency || 'INR',
        };
      }
    }
  } catch (err) {
    console.warn('Could not read saved state from localStorage:', err);
  }

  return {
    members: INITIAL_MEMBERS,
    groups: INITIAL_GROUPS,
    expenses: INITIAL_EXPENSES,
    settlements: INITIAL_SETTLEMENTS,
    activeUserId: 'aarav',
    currency: 'INR',
  };
}

@Injectable({
  providedIn: 'root',
})
export class ExpenseService {
  private readonly initial = loadInitialState();
  private toastTimer: number | null = null;

  readonly members = signal<Member[]>(this.initial.members);
  readonly groups = signal<Group[]>(this.initial.groups);
  readonly expenses = signal<Expense[]>(this.initial.expenses);
  readonly settlements = signal<Settlement[]>(this.initial.settlements);
  readonly activeUserId = signal<string>(this.initial.activeUserId);
  readonly currency = signal<CurrencyCode>(this.initial.currency);

  readonly expenseModalState = signal<ExpenseModalState>({
    isOpen: false,
    defaultGroupId: '',
    editingExpense: null,
  });

  readonly toast = signal<ToastMessage | null>(null);

  readonly activeUser = computed<Member | undefined>(() => {
    const list = this.members();
    return list.find((m) => m.id === this.activeUserId()) || list[0];
  });

  readonly overallLedger = computed(() =>
    calculateMemberLedger(this.members(), this.expenses(), this.settlements())
  );

  readonly overallTransfers = computed(() =>
    simplifyDebts(this.overallLedger())
  );

  readonly groupSummaries = computed<GroupSummary[]>(() => {
    const allMembers = this.members();
    const allExpenses = this.expenses();
    const allSettlements = this.settlements();
    const currentUser = this.activeUser();

    return this.groups().map((group) => {
      const groupMembers = allMembers.filter((m) =>
        group.memberIds.includes(m.id)
      );
      const groupExpenses = allExpenses.filter((e) => e.groupId === group.id);
      const groupSettlements = allSettlements.filter(
        (s) => s.groupId === group.id
      );

      const totalSpend = roundCurrency(
        groupExpenses.reduce((sum, exp) => sum + Number(exp.amount || 0), 0)
      );

      const ledger = calculateMemberLedger(
        groupMembers,
        groupExpenses,
        groupSettlements
      );
      const transfers = simplifyDebts(ledger);
      const activeEntry = ledger.find((l) => l.memberId === currentUser?.id);

      return {
        ...group,
        members: groupMembers,
        expenses: groupExpenses,
        settlements: groupSettlements,
        expenseCount: groupExpenses.length,
        totalSpend,
        ledger,
        transfers,
        allSettled: isAllSettled(ledger),
        activeUserNet: activeEntry ? activeEntry.netBalance : 0,
      };
    });
  });

  readonly activeUserSummary = computed<ActiveUserSummary>(() => {
    const currentUser = this.activeUser();
    const entry = this.overallLedger().find(
      (item) => item.memberId === currentUser?.id
    );
    const totalGroupSpend = roundCurrency(
      this.expenses().reduce((sum, exp) => sum + Number(exp.amount || 0), 0)
    );

    const summaries = this.groupSummaries();
    const owedToYou = roundCurrency(
      summaries
        .filter((g) => g.activeUserNet > 0.01)
        .reduce((sum, g) => sum + g.activeUserNet, 0)
    );
    const youOwe = roundCurrency(
      summaries
        .filter((g) => g.activeUserNet < -0.01)
        .reduce((sum, g) => sum + Math.abs(g.activeUserNet), 0)
    );

    return {
      totalGroupSpend,
      totalPaid: entry?.totalPaid || 0,
      totalShare: entry?.totalShare || 0,
      netBalance: entry?.netBalance || 0,
      owedToYou,
      youOwe,
    };
  });

  constructor() {
    effect(() => {
      try {
        const payload = JSON.stringify({
          members: this.members(),
          groups: this.groups(),
          expenses: this.expenses(),
          settlements: this.settlements(),
          activeUserId: this.activeUserId(),
          currency: this.currency(),
        });
        window.localStorage.setItem(STORAGE_KEY, payload);
      } catch (err) {
        console.warn('Could not save state to localStorage:', err);
      }
    });
  }

  showToast(message: string, tone: 'success' | 'neutral' = 'success'): void {
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toast.set({ id: Date.now(), message, tone });
    this.toastTimer = window.setTimeout(() => {
      this.toast.set(null);
      this.toastTimer = null;
    }, 3200);
  }

  dismissToast(): void {
    this.toast.set(null);
  }

  setActiveUserId(userId: string): void {
    this.activeUserId.set(userId);
  }

  setCurrency(currency: CurrencyCode): void {
    this.currency.set(currency);
  }

  addExpense(expenseInput: Omit<Expense, 'id'>): Expense {
    const newExpense: Expense = {
      ...expenseInput,
      id: `exp-${Date.now()}`,
      amount: roundCurrency(expenseInput.amount),
    };
    this.expenses.update((prev) => [newExpense, ...prev]);
    this.showToast(`Added "${newExpense.title}" to ledger`);
    return newExpense;
  }

  updateExpense(expenseId: string, updatedFields: Omit<Expense, 'id'>): void {
    this.expenses.update((prev) =>
      prev.map((exp) =>
        exp.id === expenseId
          ? {
              ...exp,
              ...updatedFields,
              id: expenseId,
              amount: roundCurrency(updatedFields.amount),
            }
          : exp
      )
    );
    this.showToast(`Updated "${updatedFields.title}"`);
  }

  deleteExpense(expenseId: string): void {
    const target = this.expenses().find((e) => e.id === expenseId);
    this.expenses.update((prev) => prev.filter((exp) => exp.id !== expenseId));
    this.showToast(
      target ? `Removed "${target.title}"` : 'Expense deleted',
      'neutral'
    );
  }

  createMemberRecord(input: {
    name: string;
    email?: string;
    handle?: string;
  }): Member {
    const cleanName = input.name.trim();
    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const uniqueId = `${slug || 'member'}-${Date.now().toString().slice(-4)}`;
    const color =
      MEMBER_PALETTE[this.members().length % MEMBER_PALETTE.length];

    const newMember: Member = {
      id: uniqueId,
      name: cleanName,
      email: (input.email || '').trim() || `${slug || 'user'}@example.com`,
      handle: (input.handle || '').trim() || `${slug || 'user'}@upi`,
      color,
    };
    this.members.update((prev) => [...prev, newMember]);
    return newMember;
  }

  addGroup(input: {
    name: string;
    type: GroupType;
    description: string;
    memberIds: string[];
    newMemberNames?: string[];
  }): Group {
    const currentLen = this.members().length;
    const createdMembers: Member[] = (input.newMemberNames || [])
      .map((n) => n.trim())
      .filter(Boolean)
      .map((n, idx) => {
        const slug = n.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        return {
          id: `${slug || 'member'}-${Date.now()}-${idx}`,
          name: n,
          email: `${slug || 'member'}@example.com`,
          handle: `${slug || 'member'}@upi`,
          color: MEMBER_PALETTE[(currentLen + idx) % MEMBER_PALETTE.length],
        };
      });

    if (createdMembers.length > 0) {
      this.members.update((prev) => [...prev, ...createdMembers]);
    }

    const finalMemberIds = Array.from(
      new Set([...input.memberIds, ...createdMembers.map((m) => m.id)])
    );

    const newGroup: Group = {
      id: `grp-${Date.now()}`,
      name: input.name.trim(),
      type: input.type || 'Trip',
      description: input.description.trim(),
      memberIds: finalMemberIds,
      createdAt: new Date().toISOString().slice(0, 10),
    };

    this.groups.update((prev) => [newGroup, ...prev]);
    this.showToast(`Created group "${newGroup.name}"`);
    return newGroup;
  }

  addMemberToGroup(
    groupId: string,
    input: { existingMemberId?: string; newName?: string; newHandle?: string }
  ): string | null {
    let memberIdToAdd = input.existingMemberId || '';
    let labelName = '';

    if (!memberIdToAdd && input.newName?.trim()) {
      const created = this.createMemberRecord({
        name: input.newName,
        handle: input.newHandle,
      });
      memberIdToAdd = created.id;
      labelName = created.name;
    } else {
      const found = this.members().find((m) => m.id === memberIdToAdd);
      labelName = found?.name || 'Member';
    }

    if (!memberIdToAdd) return null;

    this.groups.update((prev) =>
      prev.map((grp) =>
        grp.id === groupId && !grp.memberIds.includes(memberIdToAdd)
          ? { ...grp, memberIds: [...grp.memberIds, memberIdToAdd] }
          : grp
      )
    );
    this.showToast(`Added ${labelName} to group`);
    return memberIdToAdd;
  }

  recordSettlement(input: {
    groupId: string;
    fromMemberId: string;
    toMemberId: string;
    amount: number;
    method?: PaymentMethod;
    note?: string;
  }): Settlement {
    const newSettlement: Settlement = {
      id: `stl-${Date.now()}`,
      groupId: input.groupId || this.groups()[0]?.id || 'general',
      fromMemberId: input.fromMemberId,
      toMemberId: input.toMemberId,
      amount: roundCurrency(input.amount),
      method: input.method || 'UPI',
      date: new Date().toISOString().slice(0, 10),
      note: (input.note || '').trim(),
    };
    this.settlements.update((prev) => [newSettlement, ...prev]);
    this.showToast('Settlement payment recorded');
    return newSettlement;
  }

  deleteSettlement(settlementId: string): void {
    this.settlements.update((prev) =>
      prev.filter((s) => s.id !== settlementId)
    );
    this.showToast('Settlement record removed', 'neutral');
  }

  resetDemoData(): void {
    this.members.set(INITIAL_MEMBERS);
    this.groups.set(INITIAL_GROUPS);
    this.expenses.set(INITIAL_EXPENSES);
    this.settlements.set(INITIAL_SETTLEMENTS);
    this.activeUserId.set('aarav');
    this.currency.set('INR');
    window.localStorage.removeItem(STORAGE_KEY);
    this.showToast('Restored default demo dataset');
  }

  openExpenseModal(
    options: { defaultGroupId?: string; editingExpense?: Expense | null } = {}
  ): void {
    this.expenseModalState.set({
      isOpen: true,
      defaultGroupId: options.defaultGroupId || this.groups()[0]?.id || '',
      editingExpense: options.editingExpense || null,
    });
  }

  closeExpenseModal(): void {
    this.expenseModalState.set({
      isOpen: false,
      defaultGroupId: '',
      editingExpense: null,
    });
  }
}
