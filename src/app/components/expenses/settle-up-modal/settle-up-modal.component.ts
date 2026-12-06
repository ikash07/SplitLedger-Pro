import { Component, computed, effect, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ArrowRight, LucideAngularModule } from 'lucide-angular';
import {
  PaymentMethod,
  SimplifiedTransfer,
} from '../../../models/expense.models';
import { ExpenseService } from '../../../services/expense.service';
import { formatCurrency } from '../../../utils/formatters';
import { AvatarComponent } from '../../ui/avatar/avatar.component';
import { ButtonComponent } from '../../ui/button/button.component';
import { ModalComponent } from '../../ui/modal/modal.component';

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Bank Transfer',
  'Cash',
  'Card',
];

@Component({
  selector: 'app-settle-up-modal',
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
      size="sm"
      title="Record Settlement Payment"
      subtitle="Mark a repayment between members to update net balances"
      (closed)="closed.emit()"
    >
      <form
        (ngSubmit)="handleSubmit()"
        style="display: flex; flex-direction: column; gap: 15px"
      >
        @if (error()) {
          <div class="error-alert">{{ error() }}</div>
        }

        @if (fromPerson() && toPerson()) {
          <div class="transfer-preview">
            <div style="display: flex; align-items: center; gap: 8px">
              <app-avatar
                [name]="fromPerson()!.name"
                [color]="fromPerson()!.color"
                size="sm"
              />
              <div>
                <div style="font-size: 0.82rem; font-weight: 700">
                  {{ fromPerson()!.name.split(' ')[0] }}
                </div>
                <div style="font-size: 0.7rem; color: var(--text-muted)">
                  Pays
                </div>
              </div>
            </div>

            <div class="preview-arrow tabular-nums">
              <span>{{ fmtAmount() }}</span>
              <lucide-icon [img]="ArrowRightIcon" [size]="16" />
            </div>

            <div style="display: flex; align-items: center; gap: 8px">
              <div style="text-align: right">
                <div style="font-size: 0.82rem; font-weight: 700">
                  {{ toPerson()!.name.split(' ')[0] }}
                </div>
                <div style="font-size: 0.7rem; color: var(--text-muted)">
                  Receives
                </div>
              </div>
              <app-avatar
                [name]="toPerson()!.name"
                [color]="toPerson()!.color"
                size="sm"
              />
            </div>
          </div>
        }

        <div class="grid-2" style="gap: 10px">
          <div class="form-field">
            <label class="form-label" for="stl-from">Who Paid</label>
            <select
              id="stl-from"
              class="form-select"
              [ngModel]="fromMemberId()"
              (ngModelChange)="fromMemberId.set($event)"
              name="fromMemberId"
            >
              @for (m of store.members(); track m.id) {
                <option [value]="m.id">{{ m.name }}</option>
              }
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="stl-to">Paid To</label>
            <select
              id="stl-to"
              class="form-select"
              [ngModel]="toMemberId()"
              (ngModelChange)="toMemberId.set($event)"
              name="toMemberId"
            >
              @for (m of store.members(); track m.id) {
                <option [value]="m.id">{{ m.name }}</option>
              }
            </select>
          </div>
        </div>

        <div class="grid-2" style="gap: 10px">
          <div class="form-field">
            <label class="form-label" for="stl-amount">
              Amount ({{ store.currency() }})
            </label>
            <input
              id="stl-amount"
              type="number"
              min="0"
              step="0.01"
              class="form-input tabular-nums"
              [ngModel]="amount()"
              (ngModelChange)="amount.set($event)"
              name="stlAmount"
            />
          </div>

          <div class="form-field">
            <label class="form-label" for="stl-method">Method</label>
            <select
              id="stl-method"
              class="form-select"
              [ngModel]="method()"
              (ngModelChange)="method.set($event)"
              name="stlMethod"
            >
              @for (pm of paymentMethods; track pm) {
                <option [value]="pm">{{ pm }}</option>
              }
            </select>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label" for="stl-group">Associated Group</label>
          <select
            id="stl-group"
            class="form-select"
            [ngModel]="groupId()"
            (ngModelChange)="groupId.set($event)"
            name="stlGroup"
          >
            @for (grp of store.groups(); track grp.id) {
              <option [value]="grp.id">{{ grp.name }}</option>
            }
          </select>
        </div>

        <div class="form-field">
          <label class="form-label" for="stl-note">
            Reference Note (Optional)
          </label>
          <input
            id="stl-note"
            type="text"
            class="form-input"
            placeholder="e.g., UPI Ref #402918"
            [ngModel]="note()"
            (ngModelChange)="note.set($event)"
            name="stlNote"
          />
        </div>
      </form>

      <div modal-footer style="display: flex; gap: 10px">
        <app-button variant="secondary" (clicked)="closed.emit()">
          Cancel
        </app-button>
        <app-button variant="primary" (clicked)="handleSubmit()">
          Confirm Settlement
        </app-button>
      </div>
    </app-modal>
  `,
  styles: [
    `
      .transfer-preview {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 16px;
        border-radius: var(--radius-md);
        background-color: #f0fdfa;
        border: 1px solid var(--brand-soft-border);
      }

      .preview-arrow {
        display: flex;
        flex-direction: column;
        align-items: center;
        color: var(--brand-primary);
        font-weight: 700;
        font-size: 0.9rem;
      }
    `,
  ],
})
export class SettleUpModalComponent {
  readonly store = inject(ExpenseService);

  readonly isOpen = input<boolean>(false);
  readonly presetTransfer = input<SimplifiedTransfer | null>(null);
  readonly defaultGroupId = input<string>('');
  readonly closed = output<void>();

  readonly paymentMethods = PAYMENT_METHODS;
  readonly ArrowRightIcon = ArrowRight;

  readonly groupId = signal('');
  readonly fromMemberId = signal('');
  readonly toMemberId = signal('');
  readonly amount = signal('');
  readonly method = signal<PaymentMethod>('UPI');
  readonly note = signal('');
  readonly error = signal('');

  readonly fromPerson = computed(() =>
    this.store.members().find((m) => m.id === this.fromMemberId())
  );

  readonly toPerson = computed(() =>
    this.store.members().find((m) => m.id === this.toMemberId())
  );

  constructor() {
    effect(() => {
      if (!this.isOpen()) return;
      const preset = this.presetTransfer();
      const groups = this.store.groups();
      const members = this.store.members();

      this.error.set('');
      this.groupId.set(
        preset?.groupId || this.defaultGroupId() || groups[0]?.id || ''
      );
      this.fromMemberId.set(
        preset?.fromId || members[1]?.id || members[0]?.id || ''
      );
      this.toMemberId.set(preset?.toId || members[0]?.id || '');
      this.amount.set(preset?.amount ? String(preset.amount) : '');
      this.method.set('UPI');
      this.note.set(preset ? 'Settled simplified balance' : '');
    });
  }

  fmtAmount(): string {
    return formatCurrency(Number(this.amount()) || 0, this.store.currency());
  }

  handleSubmit(): void {
    this.error.set('');
    const num = Number(this.amount());
    if (
      !this.fromMemberId() ||
      !this.toMemberId() ||
      this.fromMemberId() === this.toMemberId()
    ) {
      this.error.set('Payer and recipient must be two different members.');
      return;
    }
    if (!Number.isFinite(num) || num <= 0) {
      this.error.set('Enter a valid settlement amount greater than zero.');
      return;
    }

    this.store.recordSettlement({
      groupId: this.groupId(),
      fromMemberId: this.fromMemberId(),
      toMemberId: this.toMemberId(),
      amount: num,
      method: this.method(),
      note: this.note(),
    });
    this.closed.emit();
  }
}
