import { Component, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Check, LucideAngularModule, UserPlus, X } from 'lucide-angular';
import { GROUP_TYPES } from '../../../data/seed-data';
import { Group, GroupType } from '../../../models/expense.models';
import { ExpenseService } from '../../../services/expense.service';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { ModalComponent } from '../../ui/modal/modal.component';

@Component({
  selector: 'app-create-group-modal',
  standalone: true,
  imports: [
    FormsModule,
    LucideAngularModule,
    ModalComponent,
    ButtonComponent,
    AvatarComponent,
  ],
  template: `
    <app-modal
      [isOpen]="isOpen()"
      title="Create Shared Group"
      subtitle="Organize trip expenses, flat bills, or event budgets with friends"
      (closed)="closed.emit()"
    >
      <form
        (ngSubmit)="handleSubmit()"
        style="display: flex; flex-direction: column; gap: 16px"
      >
        @if (error()) {
          <div class="error-alert">{{ error() }}</div>
        }

        <div class="grid-2" style="gap: 12px">
          <div class="form-field">
            <label class="form-label" for="grp-name">Group Name</label>
            <input
              id="grp-name"
              type="text"
              class="form-input"
              placeholder="e.g., Goa Beach Trip, Flat 2A Utilities"
              [ngModel]="name()"
              (ngModelChange)="name.set($event)"
              name="grpName"
            />
          </div>

          <div class="form-field">
            <label class="form-label" for="grp-type">Group Type</label>
            <select
              id="grp-type"
              class="form-select"
              [ngModel]="type()"
              (ngModelChange)="type.set($event)"
              name="grpType"
            >
              @for (gt of groupTypes; track gt.id) {
                <option [value]="gt.id">{{ gt.label }}</option>
              }
            </select>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="grp-desc">Short Description</label>
          <input
            id="grp-desc"
            type="text"
            class="form-input"
            placeholder="What expenses will you track in this group?"
            [ngModel]="description()"
            (ngModelChange)="description.set($event)"
            name="grpDesc"
          />
        </div>

        <div class="form-field">
          <span class="form-label">Select Existing Members</span>
          <div style="display: flex; flex-wrap: wrap; gap: 8px">
            @for (member of store.members(); track member.id) {
              @let selected = selectedMemberIds().includes(member.id);
              <button
                type="button"
                class="participant-pill"
                [class.selected]="selected"
                (click)="toggleMember(member.id)"
              >
                <app-avatar
                  [name]="member.name"
                  [color]="member.color"
                  size="xs"
                />
                <span>{{ member.name }}</span>
                @if (selected) {
                  <lucide-icon [img]="CheckIcon" [size]="14" />
                }
              </button>
            }
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="grp-new-member">
            Add New Participant (Optional)
          </label>
          <div style="display: flex; gap: 8px">
            <input
              id="grp-new-member"
              type="text"
              class="form-input"
              placeholder="Enter friend's full name"
              [ngModel]="newFriendInput()"
              (ngModelChange)="newFriendInput.set($event)"
              (keydown.enter)="$event.preventDefault(); handleAddNewFriend()"
              name="newFriend"
            />
            <app-button
              type="button"
              variant="secondary"
              [icon]="UserPlusIcon"
              (clicked)="handleAddNewFriend()"
            >
              Add
            </app-button>
          </div>

          @if (pendingNewNames().length > 0) {
            <div
              style="
                display: flex;
                flex-wrap: wrap;
                gap: 6px;
                margin-top: 6px;
              "
            >
              @for (friendName of pendingNewNames(); track friendName) {
                <span class="new-friend-chip">
                  + {{ friendName }}
                  <button
                    type="button"
                    (click)="removePendingFriend(friendName)"
                    class="remove-chip-btn"
                  >
                    <lucide-icon [img]="XIcon" [size]="13" />
                  </button>
                </span>
              }
            </div>
          }
        </div>
      </form>

      <div modal-footer style="display: flex; gap: 10px">
        <app-button variant="secondary" (clicked)="closed.emit()">
          Cancel
        </app-button>
        <app-button variant="primary" (clicked)="handleSubmit()">
          Create Group
        </app-button>
      </div>
    </app-modal>
  `,
  styles: [
    `
      .new-friend-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background-color: #f0fdfa;
        border: 1px solid var(--brand-soft-border);
        color: var(--brand-primary);
        font-size: 0.78rem;
        font-weight: 600;
      }

      .remove-chip-btn {
        border: none;
        background: none;
        color: inherit;
        cursor: pointer;
        padding: 0;
        display: inline-flex;
      }
    `,
  ],
})
export class CreateGroupModalComponent {
  readonly store = inject(ExpenseService);

  readonly isOpen = input<boolean>(false);
  readonly closed = output<void>();
  readonly created = output<Group>();

  readonly groupTypes = GROUP_TYPES;
  readonly CheckIcon = Check;
  readonly UserPlusIcon = UserPlus;
  readonly XIcon = X;

  readonly name = signal('');
  readonly type = signal<GroupType>('Trip');
  readonly description = signal('');
  readonly selectedMemberIds = signal<string[]>([]);
  readonly newFriendInput = signal('');
  readonly pendingNewNames = signal<string[]>([]);
  readonly error = signal('');

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const activeId = this.store.activeUserId();
      const others = this.store
        .members()
        .filter((m) => m.id !== activeId)
        .slice(0, 2)
        .map((m) => m.id);
      this.selectedMemberIds.set([activeId, ...others]);
      this.error.set('');
    });
  }

  toggleMember(id: string): void {
    this.selectedMemberIds.update((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  handleAddNewFriend(): void {
    const trimmed = this.newFriendInput().trim();
    if (!trimmed) return;
    if (!this.pendingNewNames().includes(trimmed)) {
      this.pendingNewNames.update((prev) => [...prev, trimmed]);
    }
    this.newFriendInput.set('');
  }

  removePendingFriend(friendName: string): void {
    this.pendingNewNames.update((prev) =>
      prev.filter((n) => n !== friendName)
    );
  }

  handleSubmit(): void {
    this.error.set('');
    if (!this.name().trim()) {
      this.error.set('Please enter a group name.');
      return;
    }
    if (
      this.selectedMemberIds().length + this.pendingNewNames().length <
      2
    ) {
      this.error.set(
        'Select or add at least 2 members to share expenses.'
      );
      return;
    }

    const group = this.store.addGroup({
      name: this.name(),
      type: this.type(),
      description: this.description(),
      memberIds: this.selectedMemberIds(),
      newMemberNames: this.pendingNewNames(),
    });

    this.name.set('');
    this.description.set('');
    this.pendingNewNames.set([]);
    this.closed.emit();
    this.created.emit(group);
  }
}
