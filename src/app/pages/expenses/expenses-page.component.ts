import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  Download,
  FilterX,
  LucideAngularModule,
  Plus,
  Receipt,
  Search,
} from 'lucide-angular';
import { map } from 'rxjs';
import { ExpenseItemComponent } from '../../components/expenses/expense-item/expense-item.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { ButtonComponent } from '../../components/ui/button/button.component';
import { CardComponent } from '../../components/ui/card/card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { EXPENSE_CATEGORIES } from '../../data/seed-data';
import { ExpenseService } from '../../services/expense.service';
import {
  filterAndSortExpenses,
  roundCurrency,
} from '../../utils/expense-calculations';
import { exportExpensesToCsv, formatCurrency } from '../../utils/formatters';

@Component({
  selector: 'app-expenses-page',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    CardComponent,
    ButtonComponent,
    BadgeComponent,
    EmptyStateComponent,
    ExpenseItemComponent,
  ],
  templateUrl: './expenses-page.component.html',
})
export class ExpensesPageComponent {
  readonly store = inject(ExpenseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = EXPENSE_CATEGORIES;
  readonly SearchIcon = Search;
  readonly DownloadIcon = Download;
  readonly PlusIcon = Plus;
  readonly FilterXIcon = FilterX;
  readonly ReceiptIcon = Receipt;

  private readonly queryParams = toSignal(
    this.route.queryParamMap.pipe(map((p) => p)),
    { initialValue: this.route.snapshot.queryParamMap }
  );

  readonly query = signal(this.route.snapshot.queryParamMap.get('q') || '');

  readonly groupId = computed(
    () => this.queryParams().get('group') || 'ALL'
  );
  readonly category = computed(
    () => this.queryParams().get('category') || 'ALL'
  );
  readonly paidBy = computed(
    () => this.queryParams().get('payer') || 'ALL'
  );
  readonly splitMode = computed(
    () => this.queryParams().get('mode') || 'ALL'
  );
  readonly sortBy = computed(
    () => this.queryParams().get('sort') || 'date-desc'
  );

  readonly filteredExpenses = computed(() =>
    filterAndSortExpenses(this.store.expenses(), {
      query: this.query(),
      groupId: this.groupId(),
      category: this.category(),
      paidBy: this.paidBy(),
      splitMode: this.splitMode(),
      sortBy: this.sortBy(),
    })
  );

  readonly filteredTotal = computed(() =>
    roundCurrency(
      this.filteredExpenses().reduce(
        (sum, exp) => sum + Number(exp.amount || 0),
        0
      )
    )
  );

  readonly groupMap = computed(
    () => new Map(this.store.groups().map((g) => [g.id, g]))
  );

  readonly hasActiveFilters = computed(
    () =>
      Boolean(this.query().trim()) ||
      this.groupId() !== 'ALL' ||
      this.category() !== 'ALL' ||
      this.paidBy() !== 'ALL' ||
      this.splitMode() !== 'ALL'
  );

  updateParam(key: string, value: string): void {
    const nextParams: Record<string, string | null> = {
      ...this.route.snapshot.queryParams,
    };
    if (!value || value === 'ALL' || (key === 'sort' && value === 'date-desc')) {
      nextParams[key] = null;
    } else {
      nextParams[key] = value;
    }
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: nextParams,
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }

  handleClearFilters(): void {
    this.query.set('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true,
    });
  }

  exportCsv(): void {
    exportExpensesToCsv(
      this.filteredExpenses(),
      this.store.members(),
      this.store.groups(),
      this.store.currency()
    );
  }

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }
}
