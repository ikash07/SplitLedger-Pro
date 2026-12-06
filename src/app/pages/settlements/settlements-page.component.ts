import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ArrowLeftRight,
  CheckCircle2,
  History,
  LucideAngularModule,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-angular';
import { SettleUpModalComponent } from '../../components/expenses/settle-up-modal/settle-up-modal.component';
import { AvatarComponent } from '../../components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { ButtonComponent } from '../../components/ui/button/button.component';
import {
  CardComponent,
  CardHeaderComponent,
} from '../../components/ui/card/card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { StatCardComponent } from '../../components/ui/stat-card/stat-card.component';
import { SimplifiedTransfer } from '../../models/expense.models';
import { ExpenseService } from '../../services/expense.service';
import { countRawDebtEdges } from '../../utils/expense-calculations';
import { formatCurrency, formatShortDate } from '../../utils/formatters';

@Component({
  selector: 'app-settlements-page',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    StatCardComponent,
    CardComponent,
    CardHeaderComponent,
    ButtonComponent,
    BadgeComponent,
    AvatarComponent,
    EmptyStateComponent,
    SettleUpModalComponent,
  ],
  templateUrl: './settlements-page.component.html',
})
export class SettlementsPageComponent {
  readonly store = inject(ExpenseService);

  readonly ArrowLeftRightIcon = ArrowLeftRight;
  readonly SparklesIcon = Sparkles;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly HistoryIcon = History;
  readonly Trash2Icon = Trash2;
  readonly PlusIcon = Plus;

  readonly scopeGroupId = signal<string>('ALL');
  readonly modalOpen = signal(false);
  readonly presetTransfer = signal<SimplifiedTransfer | null>(null);

  readonly activeScope = computed(() => {
    const scope = this.scopeGroupId();
    if (scope === 'ALL') {
      return {
        ledger: this.store.overallLedger(),
        transfers: this.store.overallTransfers(),
        rawEdges: countRawDebtEdges(this.store.expenses()),
        history: this.store.settlements(),
      };
    }

    const foundGroup = this.store
      .groupSummaries()
      .find((g) => g.id === scope);
    if (!foundGroup) {
      return {
        ledger: this.store.overallLedger(),
        transfers: this.store.overallTransfers(),
        rawEdges: 0,
        history: [],
      };
    }

    return {
      ledger: foundGroup.ledger,
      transfers: foundGroup.transfers,
      rawEdges: countRawDebtEdges(foundGroup.expenses),
      history: foundGroup.settlements,
    };
  });

  readonly memberMap = computed(
    () => new Map(this.store.members().map((m) => [m.id, m]))
  );

  readonly groupMap = computed(
    () => new Map(this.store.groups().map((g) => [g.id, g]))
  );

  readonly sortedLedger = computed(() =>
    this.activeScope()
      .ledger.slice()
      .sort((a, b) => b.netBalance - a.netBalance)
  );

  readonly maxAbsBalance = computed(() =>
    Math.max(
      1,
      ...this.activeScope().ledger.map((l) => Math.abs(l.netBalance))
    )
  );

  readonly savedEdges = computed(() =>
    Math.max(
      0,
      this.activeScope().rawEdges - this.activeScope().transfers.length
    )
  );

  openCustomSettlement(): void {
    this.presetTransfer.set(null);
    this.modalOpen.set(true);
  }

  openPresetSettlement(tr: SimplifiedTransfer): void {
    const scope = this.scopeGroupId();
    this.presetTransfer.set({
      ...tr,
      groupId: scope !== 'ALL' ? scope : this.store.groups()[0]?.id,
    });
    this.modalOpen.set(true);
  }

  transferDirection(tr: SimplifiedTransfer): 'incoming' | 'outgoing' | 'neutral' {
    const activeId = this.store.activeUserId();
    if (tr.toId === activeId) return 'incoming';
    if (tr.fromId === activeId) return 'outgoing';
    return 'neutral';
  }

  barPct(netBalance: number): number {
    return Math.round((Math.abs(netBalance) / this.maxAbsBalance()) * 100);
  }

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }

  fmtDate(dateStr: string): string {
    return formatShortDate(dateStr);
  }
}
