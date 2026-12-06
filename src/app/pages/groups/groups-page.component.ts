import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  ArrowRight,
  LucideAngularModule,
  Plus,
  Users,
} from 'lucide-angular';
import { CreateGroupModalComponent } from '../../components/expenses/create-group-modal/create-group-modal.component';
import { AvatarStackComponent } from '../../components/ui/avatar/avatar.component';
import { BadgeComponent } from '../../components/ui/badge/badge.component';
import { ButtonComponent } from '../../components/ui/button/button.component';
import { EmptyStateComponent } from '../../components/ui/empty-state/empty-state.component';
import { GROUP_TYPES } from '../../data/seed-data';
import { Group } from '../../models/expense.models';
import { ExpenseService } from '../../services/expense.service';
import { formatCurrency, formatShortDate } from '../../utils/formatters';

@Component({
  selector: 'app-groups-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    ButtonComponent,
    BadgeComponent,
    AvatarStackComponent,
    EmptyStateComponent,
    CreateGroupModalComponent,
  ],
  templateUrl: './groups-page.component.html',
  styleUrl: './groups-page.component.css',
})
export class GroupsPageComponent {
  readonly store = inject(ExpenseService);
  private readonly router = inject(Router);

  readonly groupTypes = GROUP_TYPES;
  readonly PlusIcon = Plus;
  readonly UsersIcon = Users;
  readonly ArrowRightIcon = ArrowRight;

  readonly typeFilter = signal<string>('ALL');
  readonly createModalOpen = signal(false);

  readonly visibleGroups = computed(() => {
    const filter = this.typeFilter();
    const summaries = this.store.groupSummaries();
    if (filter === 'ALL') return summaries;
    return summaries.filter((g) => g.type === filter);
  });

  countForType(typeId: string): number {
    return this.store.groupSummaries().filter((g) => g.type === typeId).length;
  }

  fmt(val: number): string {
    return formatCurrency(val, this.store.currency());
  }

  fmtAbs(val: number): string {
    return formatCurrency(Math.abs(val), this.store.currency());
  }

  fmtDate(dateStr: string): string {
    return formatShortDate(dateStr);
  }

  openGroup(id: string): void {
    this.router.navigate(['/groups', id]);
  }

  onGroupCreated(created: Group): void {
    this.router.navigate(['/groups', created.id]);
  }
}
