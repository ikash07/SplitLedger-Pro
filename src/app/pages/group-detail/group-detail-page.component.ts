import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  LucideAngularModule,
  Plus,
  Receipt,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-angular';
import { map } from 'rxjs';
import { ExpenseItemComponent } from '../../components/expenses/expense-item/expense-item.component';
import { SettleUpModalComponent } from '../../components/expenses/settle-up-modal/settle-up-modal.component';
import { AvatarComponent } from '../../components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { ButtonComponent } from '../../components/ui/button/button.component';
import {
  CardComponent,
  CardHeaderComponent,
} from '../../components/ui/card/card.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { ModalComponent } from '../../components/ui/modal/modal.component';
import { StatCardComponent } from '../../components/ui/stat-card/stat-card.component';
import { SimplifiedTransfer } from '../../models/expense.models';
import { ExpenseService } from '../../services/expense.service';
import { filterAndSortExpenses } from '../../utils/expense-calculations';
import { formatCurrency, formatShortDate } from '../../utils/formatters';

@Component({
  selector: 'app-group-detail-page',
  standalone: true,
  imports: [
    FormsModule,
    RouterLink,
    LucideAngularModule,
    ButtonComponent,
    BadgeComponent,
    CardComponent,
    CardHeaderComponent,
    StatCardComponent,
    AvatarComponent,
    ModalComponent,
    EmptyStateComponent,
    ExpenseItemComponent,
    SettleUpModalComponent,
  ],
  templateUrl: './group-detail-page.component.html',
  styleUrl: './group-detail-page.component.css',
})
export class GroupDetailPageComponent {
  readonly store = inject(ExpenseService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly ChevronRightIcon = ChevronRight;
  readonly PlusIcon = Plus;
  readonly UserPlusIcon = UserPlus;
  readonly ReceiptIcon = Receipt;
  readonly UsersIcon = Users;
  readonly WalletIcon = Wallet;
  readonly CheckCircle2Icon = CheckCircle2;
  readonly ArrowLeftIcon = ArrowLeft;

  readonly groupId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('groupId') || '')),
    { initialValue: '' }
  );

  readonly activeTab = signal<'expenses' | 'balances' | 'settle'>('expenses');
  readonly settlePreset = signal<SimplifiedTransfer | null>(null);
  readonly addMemberOpen = signal(false);
  readonly selectedExistingId = signal('');
  readonly newMemberName = signal('');
  readonly newMemberHandle = signal('');

  readonly group = computed(() =>
    this.store.groupSummaries().find((g) => g.id === this.groupId())
  );

  readonly sortedGroupExpenses = computed(() => {
    const grp = this.group();
    return grp
      ? filterAndSortExpenses(grp.expenses, { sortBy: 'date-desc' })
      : [];
  });

  readonly nonGroupMembers = computed(() => {
    const grp = this.group();
    if (!grp) return [];
    return this.store.members().filter((m) => !grp.memberIds.includes(m.id));
  });

  readonly memberFirstNames = computed(() => {
    const grp = this.group();
    return grp ? grp.members.map((m) => m.name.split(' ')[0]).join(', ') : '';
  });

  readonly maxAbsNet = computed(() => {
    const grp = this.group();
    if (!grp || grp.ledger.length === 0) return 1;
    return Math.max(1, ...grp.ledger.map((e) => Math.abs(e.netBalance)));
  });

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }

  fmtAbs(val: number): string {
    return formatCurrency(Math.abs(val), this.store.currency());
  }

  fmtDate(dateStr: string): string {
    return formatShortDate(dateStr);
  }

  barPct(netBalance: number): number {
    return Math.round((Math.abs(netBalance) / this.maxAbsNet()) * 100);
  }

  transferDirection(tr: SimplifiedTransfer): 'incoming' | 'outgoing' | 'neutral' {
    const activeId = this.store.activeUserId();
    if (tr.toId === activeId) return 'incoming';
    if (tr.fromId === activeId) return 'outgoing';
    return 'neutral';
  }

  backToGroups(): void {
    this.router.navigate(['/groups']);
  }

  onPickExisting(id: string): void {
    this.selectedExistingId.set(id);
    if (id) this.newMemberName.set('');
  }

  onTypeNewName(val: string): void {
    this.newMemberName.set(val);
    if (val) this.selectedExistingId.set('');
  }

  handleAddMemberSubmit(): void {
    const grp = this.group();
    if (!grp) return;
    if (!this.selectedExistingId() && !this.newMemberName().trim()) return;

    this.store.addMemberToGroup(grp.id, {
      existingMemberId: this.selectedExistingId(),
      newName: this.newMemberName(),
      newHandle: this.newMemberHandle(),
    });
    this.selectedExistingId.set('');
    this.newMemberName.set('');
    this.newMemberHandle.set('');
    this.addMemberOpen.set(false);
  }
}
