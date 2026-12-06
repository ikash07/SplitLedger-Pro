import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Layers,
  LucideAngularModule,
  Plus,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-angular';
import { CreateGroupModalComponent } from '../../components/expenses/create-group-modal/create-group-modal.component';
import { ExpenseItemComponent } from '../../components/expenses/expense-item/expense-item.component';
import { SettleUpModalComponent } from '../../components/expenses/settle-up-modal/settle-up-modal.component';
import {
  AvatarComponent,
  AvatarStackComponent,
} from '../../components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { ButtonComponent } from '../../components/ui/button/button.component';
import {
  CardComponent,
  CardHeaderComponent,
} from '../../components/ui/card/card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { StatCardComponent } from '../../components/ui/stat-card/stat-card.component';
import { Group, SimplifiedTransfer } from '../../models/expense.models';
import { ExpenseService } from '../../services/expense.service';
import {
  calculateCategoryBreakdown,
  filterAndSortExpenses,
} from '../../utils/expense-calculations';
import { formatCurrency } from '../../utils/formatters';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    StatCardComponent,
    CardComponent,
    CardHeaderComponent,
    ButtonComponent,
    BadgeComponent,
    AvatarComponent,
    AvatarStackComponent,
    EmptyStateComponent,
    ExpenseItemComponent,
    SettleUpModalComponent,
    CreateGroupModalComponent,
  ],
  templateUrl: './dashboard-page.component.html',
  styleUrl: './dashboard-page.component.css',
})
export class DashboardPageComponent {
  readonly store = inject(ExpenseService);
  private readonly router = inject(Router);

  readonly WalletIcon = Wallet;
  readonly TrendingUpIcon = TrendingUp;
  readonly TrendingDownIcon = TrendingDown;
  readonly LayersIcon = Layers;
  readonly ArrowRightIcon = ArrowRight;
  readonly PlusIcon = Plus;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly ArrowLeftRightIcon = ArrowLeftRight;

  readonly settlePreset = signal<SimplifiedTransfer | null>(null);
  readonly createGroupOpen = signal(false);

  readonly recentExpenses = computed(() =>
    filterAndSortExpenses(this.store.expenses(), { sortBy: 'date-desc' }).slice(
      0,
      4
    )
  );

  readonly topCategories = computed(() =>
    calculateCategoryBreakdown(this.store.expenses()).slice(0, 4)
  );

  readonly groupMap = computed(
    () => new Map(this.store.groups().map((g) => [g.id, g]))
  );

  fmt(amount: number): string {
    return formatCurrency(amount, this.store.currency());
  }

  fmtAbs(amount: number): string {
    return formatCurrency(Math.abs(amount), this.store.currency());
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }

  onGroupCreated(grp: Group): void {
    this.router.navigate(['/groups', grp.id]);
  }

  transferDirection(tr: SimplifiedTransfer): 'incoming' | 'outgoing' | 'neutral' {
    const activeId = this.store.activeUserId();
    if (tr.toId === activeId) return 'incoming';
    if (tr.fromId === activeId) return 'outgoing';
    return 'neutral';
  }
}
