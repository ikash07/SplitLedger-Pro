import { Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ChevronDown,
  ChevronUp,
  LucideAngularModule,
  Pencil,
  Trash2,
} from 'lucide-angular';
import {
  CurrencyCode,
  Expense,
  Group,
  Member,
} from '../../../models/expense.models';
import { roundCurrency } from '../../../utils/expense-calculations';
import {
  formatCurrency,
  formatShortDate,
  getCategoryMeta,
} from '../../../utils/formatters';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { BadgeComponent } from '../../ui/badge/badge.component';
import { ButtonComponent } from '../../ui/button/button.component';

const SPLIT_LABELS: Record<string, string> = {
  equal: 'Equal Split',
  exact: 'Exact Amounts',
  percentage: 'Percentage %',
};

@Component({
  selector: 'app-expense-item',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    BadgeComponent,
    ButtonComponent,
    AvatarComponent,
  ],
  templateUrl: './expense-item.component.html',
  styleUrl: './expense-item.component.css',
})
export class ExpenseItemComponent {
  readonly expense = input.required<Expense>();
  readonly members = input<Member[]>([]);
  readonly group = input<Group | undefined>(undefined);
  readonly activeUserId = input<string>('');
  readonly currency = input<CurrencyCode>('INR');
  readonly showGroupLink = input<boolean>(true);
  readonly allowEdit = input<boolean>(true);
  readonly allowDelete = input<boolean>(true);

  readonly editExpense = output<Expense>();
  readonly deleteExpense = output<string>();

  readonly expanded = signal(false);

  readonly ChevronDownIcon = ChevronDown;
  readonly ChevronUpIcon = ChevronUp;
  readonly PencilIcon = Pencil;
  readonly Trash2Icon = Trash2;

  readonly memberMap = computed(
    () => new Map(this.members().map((m) => [m.id, m]))
  );

  readonly payer = computed(() =>
    this.memberMap().get(this.expense().paidBy)
  );

  readonly categoryMeta = computed(() =>
    getCategoryMeta(this.expense().category)
  );

  readonly splitLabel = computed(
    () => SPLIT_LABELS[this.expense().splitMode] || 'Equal Split'
  );

  readonly activeShare = computed(() => {
    const split = this.expense().splits.find(
      (s) => s.memberId === this.activeUserId()
    );
    return split ? Number(split.amount) : 0;
  });

  readonly personalDelta = computed(() => {
    const exp = this.expense();
    const activePaid =
      exp.paidBy === this.activeUserId() ? Number(exp.amount) : 0;
    return roundCurrency(activePaid - this.activeShare());
  });

  readonly dateParts = computed(() => {
    const parsed = new Date(`${this.expense().date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) {
      return { month: 'EXP', day: '--' };
    }
    return {
      month: parsed.toLocaleDateString('en-US', { month: 'short' }),
      day: String(parsed.getDate()).padStart(2, '0'),
    };
  });

  toggleExpanded(): void {
    this.expanded.update((v) => !v);
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.toggleExpanded();
    }
  }

  fmtCurrency(val: number): string {
    return formatCurrency(val, this.currency());
  }

  fmtAbsCurrency(val: number): string {
    return formatCurrency(Math.abs(val), this.currency());
  }

  fmtDate(dateStr: string): string {
    return formatShortDate(dateStr);
  }

  fmtPct(pct: number): string {
    const num = Number(pct || 0);
    return num.toFixed(num % 1 === 0 ? 0 : 1);
  }

  memberName(id: string): string {
    return this.memberMap().get(id)?.name || id;
  }

  memberColor(id: string): string {
    return this.memberMap().get(id)?.color || '#0f766e';
  }
}
