import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  ArrowLeftRight,
  CheckCircle2,
  LayoutDashboard,
  LucideAngularModule,
  PieChart,
  Plus,
  Receipt,
  RotateCcw,
  Split,
  Users,
} from 'lucide-angular';
import { CURRENCIES } from '../../../data/seed-data';
import { CurrencyCode } from '../../../models/expense.models';
import { ExpenseService } from '../../../services/expense.service';
import { AddExpenseModalComponent } from '../../expenses/add-expense-modal/add-expense-modal.component';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { ButtonComponent } from '../../ui/button/button.component';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideAngularModule,
    ButtonComponent,
    AvatarComponent,
    AddExpenseModalComponent,
  ],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent {
  readonly store = inject(ExpenseService);

  readonly currencies = CURRENCIES;
  readonly SplitIcon = Split;
  readonly PlusIcon = Plus;
  readonly RotateCcwIcon = RotateCcw;
  readonly CheckCircle2Icon = CheckCircle2;

  readonly navRoutes = computed(() => [
    {
      to: '/',
      label: 'Overview',
      icon: LayoutDashboard,
      exact: true,
      badge: null as string | number | null,
    },
    {
      to: '/groups',
      label: 'Shared Groups',
      icon: Users,
      exact: false,
      badge: this.store.groupSummaries().length,
    },
    {
      to: '/expenses',
      label: 'Expenses Ledger',
      icon: Receipt,
      exact: false,
      badge: this.store.expenses().length,
    },
    {
      to: '/settlements',
      label: 'Settle Up',
      icon: ArrowLeftRight,
      exact: false,
      badge: this.store.overallTransfers().length || '0',
    },
    {
      to: '/analytics',
      label: 'Insights',
      icon: PieChart,
      exact: false,
      badge: null as string | number | null,
    },
  ]);

  onUserChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setActiveUserId(select.value);
  }

  onCurrencyChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.store.setCurrency(select.value as CurrencyCode);
  }

  dotColor(net: number): string {
    if (net > 0.01) return 'var(--positive-ink)';
    if (net < -0.01) return 'var(--negative-ink)';
    return '#94a3b8';
  }

  dotTitle(net: number): string {
    if (net > 0.01) return 'Owed to you';
    if (net < -0.01) return 'You owe';
    return 'Settled';
  }
}
