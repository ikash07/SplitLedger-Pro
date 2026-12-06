import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BarChart3,
  Layers,
  LucideAngularModule,
  PieChart,
  Receipt,
} from 'lucide-angular';
import { AvatarComponent } from '../../components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import {
  CardComponent,
  CardHeaderComponent,
} from '../../components/ui/card/card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { StatCardComponent } from '../../components/ui/stat-card/stat-card.component';
import { ExpenseService } from '../../services/expense.service';
import {
  calculateCategoryBreakdown,
  calculateMemberLedger,
  roundCurrency,
} from '../../utils/expense-calculations';
import { formatCurrency } from '../../utils/formatters';

@Component({
  selector: 'app-analytics-page',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    StatCardComponent,
    CardComponent,
    CardHeaderComponent,
    BadgeComponent,
    AvatarComponent,
    EmptyStateComponent,
  ],
  templateUrl: './analytics-page.component.html',
})
export class AnalyticsPageComponent {
  readonly store = inject(ExpenseService);

  readonly PieChartIcon = PieChart;
  readonly BarChart3Icon = BarChart3;
  readonly LayersIcon = Layers;
  readonly ReceiptIcon = Receipt;

  readonly selectedGroupId = signal<string>('ALL');
  readonly radius = 64;

  readonly scopedExpenses = computed(() => {
    const gid = this.selectedGroupId();
    const list = this.store.expenses();
    return gid === 'ALL' ? list : list.filter((e) => e.groupId === gid);
  });

  readonly scopedMembers = computed(() => {
    const gid = this.selectedGroupId();
    const members = this.store.members();
    if (gid === 'ALL') return members;
    const grp = this.store.groups().find((g) => g.id === gid);
    return grp ? members.filter((m) => grp.memberIds.includes(m.id)) : members;
  });

  readonly scopedSettlements = computed(() => {
    const gid = this.selectedGroupId();
    const list = this.store.settlements();
    return gid === 'ALL' ? list : list.filter((s) => s.groupId === gid);
  });

  readonly totalSpend = computed(() =>
    roundCurrency(
      this.scopedExpenses().reduce(
        (sum, exp) => sum + Number(exp.amount || 0),
        0
      )
    )
  );

  readonly avgBill = computed(() => {
    const count = this.scopedExpenses().length;
    return count > 0 ? roundCurrency(this.totalSpend() / count) : 0;
  });

  readonly categories = computed(() =>
    calculateCategoryBreakdown(this.scopedExpenses())
  );

  readonly memberStats = computed(() =>
    calculateMemberLedger(
      this.scopedMembers(),
      this.scopedExpenses(),
      this.scopedSettlements()
    )
  );

  readonly topPayerName = computed(() => {
    const sorted = this.memberStats()
      .slice()
      .sort((a, b) => b.totalPaid - a.totalPaid);
    return sorted[0]?.member.name.split(' ')[0] || '—';
  });

  readonly splitModeBreakdown = computed(() => {
    const exps = this.scopedExpenses();
    const counts = exps.reduce(
      (acc, exp) => {
        const key = exp.splitMode || 'equal';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      },
      { equal: 0, exact: 0, percentage: 0 } as Record<string, number>
    );

    const totalCount = exps.length || 1;
    return [
      {
        id: 'equal',
        label: 'Equal Split',
        count: counts['equal'],
        pct: roundCurrency((counts['equal'] / totalCount) * 100),
        color: '#0f766e',
      },
      {
        id: 'exact',
        label: 'Exact Amounts',
        count: counts['exact'],
        pct: roundCurrency((counts['exact'] / totalCount) * 100),
        color: '#2563eb',
      },
      {
        id: 'percentage',
        label: 'Percentage (%)',
        count: counts['percentage'],
        pct: roundCurrency((counts['percentage'] / totalCount) * 100),
        color: '#d97706',
      },
    ];
  });

  readonly maxMemberFigure = computed(() =>
    Math.max(
      1,
      ...this.memberStats().flatMap((m) => [m.totalPaid, m.totalShare])
    )
  );

  readonly donutSegments = computed(() => {
    const circumference = 2 * Math.PI * this.radius;
    let cumulativeOffset = 0;
    return this.categories().map((cat) => {
      const length = (cat.percentage / 100) * circumference;
      const segment = {
        ...cat,
        strokeDasharray: `${length} ${Math.max(0, circumference - length)}`,
        strokeDashoffset: -cumulativeOffset,
      };
      cumulativeOffset += length;
      return segment;
    });
  });

  readonly sortedGroupSummaries = computed(() => {
    const allSpend = Math.max(
      1,
      this.store.expenses().reduce((s, e) => s + Number(e.amount || 0), 0)
    );
    return this.store
      .groupSummaries()
      .slice()
      .sort((a, b) => b.totalSpend - a.totalSpend)
      .map((grp) => ({
        ...grp,
        pct: roundCurrency((grp.totalSpend / allSpend) * 100),
      }));
  });

  memberPct(val: number): number {
    return Math.round((val / this.maxMemberFigure()) * 100);
  }

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }
}
