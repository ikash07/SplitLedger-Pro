import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AlertCircle, Check, LucideAngularModule } from 'lucide-angular';
import { EXPENSE_CATEGORIES } from '../../../data/seed-data';
import { SplitMode } from '../../../models/expense.models';
import { ExpenseService } from '../../../services/expense.service';
import {
  calculateEqualSplits,
  calculatePercentageSplits,
  roundCurrency,
} from '../../../utils/expense-calculations';
import { formatCurrency } from '../../../utils/formatters';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { BadgeComponent } from '../../ui/badge/badge.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { ModalComponent } from '../../ui/modal/modal.component';

@Component({
  selector: 'app-add-expense-modal',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    ModalComponent,
    ButtonComponent,
    AvatarComponent,
    BadgeComponent,
  ],
  templateUrl: './add-expense-modal.component.html',
})
export class AddExpenseModalComponent {
  readonly store = inject(ExpenseService);

  readonly CheckIcon = Check;
  readonly AlertCircleIcon = AlertCircle;
  readonly categories = EXPENSE_CATEGORIES;

  readonly groupId = signal('');
  readonly title = signal('');
  readonly amount = signal('');
  readonly category = signal('Food & Dining');
  readonly date = signal('2026-10-31');
  readonly paidBy = signal('');
  readonly notes = signal('');
  readonly splitMode = signal<SplitMode>('equal');
  readonly selectedIds = signal<string[]>([]);
  readonly exactMap = signal<Record<string, string>>({});
  readonly pctMap = signal<Record<string, string>>({});
  readonly errorMsg = signal('');

  readonly selectedGroup = computed(() => {
    const groups = this.store.groups();
    return groups.find((g) => g.id === this.groupId()) || groups[0];
  });

  readonly groupMembers = computed(() => {
    const grp = this.selectedGroup();
    if (!grp) return [];
    return this.store.members().filter((m) => grp.memberIds.includes(m.id));
  });

  readonly numericAmount = computed(() => {
    const val = Number(this.amount());
    return val > 0 ? roundCurrency(val) : 0;
  });

  readonly computedSplits = computed(() => {
    const ids = this.selectedIds();
    const total = this.numericAmount();
    const mode = this.splitMode();

    if (ids.length === 0) return [];
    if (mode === 'equal') {
      return calculateEqualSplits(total, ids);
    }
    if (mode === 'percentage') {
      return calculatePercentageSplits(total, ids, this.pctMap());
    }

    const eMap = this.exactMap();
    return ids.map((memberId) => {
      const val = roundCurrency(Number(eMap[memberId] || 0));
      const pct = total > 0 ? roundCurrency((val / total) * 100) : 0;
      return { memberId, amount: val, percentage: pct };
    });
  });

  readonly allocatedAmount = computed(() =>
    roundCurrency(
      this.computedSplits().reduce(
        (sum, item) => sum + Number(item.amount || 0),
        0
      )
    )
  );

  readonly allocatedPct = computed(() => {
    const pMap = this.pctMap();
    return roundCurrency(
      this.selectedIds().reduce(
        (sum, memberId) => sum + Number(pMap[memberId] || 0),
        0
      )
    );
  });

  readonly exactMatches = computed(
    () =>
      Math.abs(this.allocatedAmount() - this.numericAmount()) <= 0.02 &&
      this.numericAmount() > 0
  );

  readonly pctMatches = computed(
    () => Math.abs(this.allocatedPct() - 100) <= 0.05
  );

  constructor() {
    effect(() => {
      const state = this.store.expenseModalState();
      if (!state.isOpen) return;

      this.errorMsg.set('');
      const groups = this.store.groups();
      const activeUserId = this.store.activeUserId();

      if (state.editingExpense) {
        const exp = state.editingExpense;
        this.groupId.set(exp.groupId);
        this.title.set(exp.title);
        this.amount.set(String(exp.amount));
        this.category.set(exp.category || 'Food & Dining');
        this.date.set(exp.date || '2026-10-31');
        this.paidBy.set(exp.paidBy);
        this.notes.set(exp.notes || '');
        this.splitMode.set(exp.splitMode || 'equal');

        this.selectedIds.set(exp.splits.map((s) => s.memberId));
        const initExact: Record<string, string> = {};
        const initPct: Record<string, string> = {};
        exp.splits.forEach((s) => {
          initExact[s.memberId] = String(s.amount);
          initPct[s.memberId] = String(s.percentage ?? 0);
        });
        this.exactMap.set(initExact);
        this.pctMap.set(initPct);
      } else {
        const targetGroup =
          groups.find((g) => g.id === state.defaultGroupId) || groups[0];
        const gId = targetGroup?.id || '';
        const gMemberIds = targetGroup?.memberIds || [];
        this.groupId.set(gId);
        this.title.set('');
        this.amount.set('');
        this.category.set('Food & Dining');
        this.date.set(new Date().toISOString().slice(0, 10));
        this.paidBy.set(
          gMemberIds.includes(activeUserId)
            ? activeUserId
            : gMemberIds[0] || ''
        );
        this.notes.set('');
        this.splitMode.set('equal');
        this.selectedIds.set(gMemberIds);

        const evenPct =
          gMemberIds.length > 0 ? roundCurrency(100 / gMemberIds.length) : 0;
        const nextPct: Record<string, string> = {};
        const nextExact: Record<string, string> = {};
        gMemberIds.forEach((id, idx) => {
          nextExact[id] = '';
          nextPct[id] =
            idx === 0
              ? String(
                  roundCurrency(
                    100 - evenPct * Math.max(0, gMemberIds.length - 1)
                  )
                )
              : String(evenPct);
        });
        this.exactMap.set(nextExact);
        this.pctMap.set(nextPct);
      }
    });
  }

  onGroupChange(nextGroupId: string): void {
    this.groupId.set(nextGroupId);
    const nextGroup = this.store.groups().find((g) => g.id === nextGroupId);
    if (!nextGroup) return;

    const ids = nextGroup.memberIds;
    const activeUserId = this.store.activeUserId();
    this.selectedIds.set(ids);
    this.paidBy.set(
      ids.includes(activeUserId) ? activeUserId : ids[0] || ''
    );

    const evenPct = ids.length > 0 ? roundCurrency(100 / ids.length) : 0;
    const nextPct: Record<string, string> = {};
    const nextExact: Record<string, string> = {};
    ids.forEach((id, idx) => {
      nextExact[id] = '';
      nextPct[id] =
        idx === 0
          ? String(roundCurrency(100 - evenPct * Math.max(0, ids.length - 1)))
          : String(evenPct);
    });
    this.exactMap.set(nextExact);
    this.pctMap.set(nextPct);
  }

  toggleParticipant(memberId: string): void {
    const prev = this.selectedIds();
    const next = prev.includes(memberId)
      ? prev.filter((id) => id !== memberId)
      : [...prev, memberId];
    this.selectedIds.set(next);

    if (next.length > 0) {
      const even = roundCurrency(100 / next.length);
      const rebalanced: Record<string, string> = {};
      next.forEach((id, idx) => {
        rebalanced[id] =
          idx === 0
            ? String(roundCurrency(100 - even * Math.max(0, next.length - 1)))
            : String(even);
      });
      this.pctMap.update((old) => ({ ...old, ...rebalanced }));
    }
  }

  selectAllMembers(): void {
    this.selectedIds.set(this.groupMembers().map((m) => m.id));
  }

  fillEqualIntoExact(): void {
    const equal = calculateEqualSplits(
      this.numericAmount(),
      this.selectedIds()
    );
    const next: Record<string, string> = {};
    equal.forEach((item) => {
      next[item.memberId] = String(item.amount);
    });
    this.exactMap.update((prev) => ({ ...prev, ...next }));
  }

  fillEvenPercentages(): void {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    const even = roundCurrency(100 / ids.length);
    const next: Record<string, string> = {};
    ids.forEach((id, idx) => {
      next[id] =
        idx === 0
          ? String(roundCurrency(100 - even * Math.max(0, ids.length - 1)))
          : String(even);
    });
    this.pctMap.update((prev) => ({ ...prev, ...next }));
  }

  updateExact(memberId: string, value: string): void {
    this.exactMap.update((prev) => ({ ...prev, [memberId]: value }));
  }

  updatePct(memberId: string, value: string): void {
    this.pctMap.update((prev) => ({ ...prev, [memberId]: value }));
  }

  handleSubmit(): void {
    this.errorMsg.set('');

    if (!this.title().trim()) {
      this.errorMsg.set('Please enter an expense description.');
      return;
    }
    if (this.numericAmount() <= 0) {
      this.errorMsg.set('Please enter a valid total amount greater than zero.');
      return;
    }
    if (!this.groupId()) {
      this.errorMsg.set('Please select a group.');
      return;
    }
    if (this.selectedIds().length === 0) {
      this.errorMsg.set(
        'Select at least one participant to split this expense.'
      );
      return;
    }
    if (
      this.splitMode() === 'exact' &&
      Math.abs(this.allocatedAmount() - this.numericAmount()) > 0.02
    ) {
      const diff = roundCurrency(this.numericAmount() - this.allocatedAmount());
      this.errorMsg.set(
        diff > 0
          ? `Exact shares are short by ${this.fmt(diff)}.`
          : `Exact shares exceed the bill by ${this.fmt(Math.abs(diff))}.`
      );
      return;
    }
    if (
      this.splitMode() === 'percentage' &&
      Math.abs(this.allocatedPct() - 100) > 0.05
    ) {
      this.errorMsg.set(
        `Percentages currently add up to ${this.allocatedPct()}%. They must equal 100%.`
      );
      return;
    }

    const payload = {
      groupId: this.groupId(),
      title: this.title().trim(),
      amount: this.numericAmount(),
      category: this.category(),
      paidBy: this.paidBy(),
      date: this.date(),
      splitMode: this.splitMode(),
      notes: this.notes().trim(),
      splits: this.computedSplits(),
    };

    const editing = this.store.expenseModalState().editingExpense;
    if (editing) {
      this.store.updateExpense(editing.id, payload);
    } else {
      this.store.addExpense(payload);
    }

    this.store.closeExpenseModal();
  }

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }

  memberById(id: string) {
    return this.store.members().find((m) => m.id === id);
  }

  splitForMember(id: string) {
    return this.computedSplits().find((s) => s.memberId === id);
  }
}
