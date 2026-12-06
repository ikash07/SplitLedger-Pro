import { Component, input, output } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <button
      [type]="type()"
      [disabled]="disabled()"
      class="button"
      [class]="variant() + ' ' + size()"
      [class.full-width]="fullWidth()"
      (click)="clicked.emit($event)"
    >
      @if (icon(); as ic) {
        <lucide-icon
          [img]="ic"
          [size]="size() === 'sm' ? 15 : 17"
          [strokeWidth]="2.1"
        />
      }
      <ng-content />
    </button>
  `,
  styles: [
    `
      .button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        font-weight: 600;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        cursor: pointer;
        white-space: nowrap;
        transition: background-color 0.15s ease, border-color 0.15s ease,
          color 0.15s ease, transform 0.08s ease, box-shadow 0.15s ease;
        user-select: none;
      }

      .button:active:not(:disabled) {
        transform: translateY(1px);
      }

      .button:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--focus-ring);
      }

      .button:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }

      .sm {
        padding: 6px 11px;
        font-size: 0.8125rem;
      }

      .md {
        padding: 9px 15px;
        font-size: 0.875rem;
      }

      .lg {
        padding: 11px 20px;
        font-size: 0.9375rem;
      }

      .full-width {
        width: 100%;
      }

      .primary {
        background-color: var(--brand-primary);
        color: var(--text-inverse);
        box-shadow: var(--shadow-xs);
      }

      .primary:hover:not(:disabled) {
        background-color: var(--brand-primary-hover);
      }

      .secondary {
        background-color: var(--bg-surface);
        color: var(--text-primary);
        border-color: var(--border-subtle);
        box-shadow: var(--shadow-xs);
      }

      .secondary:hover:not(:disabled) {
        background-color: var(--bg-subtle);
        border-color: var(--border-strong);
      }

      .outline {
        background-color: transparent;
        color: var(--brand-primary);
        border-color: var(--brand-soft-border);
      }

      .outline:hover:not(:disabled) {
        background-color: #f0fdfa;
        border-color: var(--brand-primary);
      }

      .ghost {
        background-color: transparent;
        color: var(--text-secondary);
      }

      .ghost:hover:not(:disabled) {
        background-color: var(--bg-subtle);
        color: var(--text-primary);
      }

      .danger {
        background-color: var(--negative-bg);
        color: var(--negative-ink);
        border-color: var(--negative-border);
      }

      .danger:hover:not(:disabled) {
        background-color: #ffe4e6;
      }
    `,
  ],
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('primary');
  readonly size = input<ButtonSize>('md');
  readonly icon = input<LucideIconData | null>(null);
  readonly fullWidth = input<boolean>(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly disabled = input<boolean>(false);
  readonly clicked = output<MouseEvent>();
}
