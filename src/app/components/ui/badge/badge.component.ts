import { Component, input } from '@angular/core';
import { BadgeTone } from '../../../models/expense.models';

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <span
      class="badge"
      [class]="tone()"
      [style.background-color]="customBg() || null"
      [style.color]="customColor() || null"
      [style.border-color]="customBorder() || null"
    >
      <ng-content />
    </span>
  `,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 9px;
        border-radius: var(--radius-pill);
        font-size: 0.75rem;
        font-weight: 600;
        line-height: 1.3;
        border: 1px solid transparent;
        white-space: nowrap;
      }

      .neutral {
        background-color: var(--bg-subtle);
        color: var(--text-secondary);
        border-color: var(--border-subtle);
      }

      .brand {
        background-color: #f0fdfa;
        color: var(--brand-primary);
        border-color: var(--brand-soft-border);
      }

      .positive {
        background-color: var(--positive-bg);
        color: var(--positive-ink);
        border-color: var(--positive-border);
      }

      .negative {
        background-color: var(--negative-bg);
        color: var(--negative-ink);
        border-color: var(--negative-border);
      }

      .warning {
        background-color: var(--warning-bg);
        color: var(--warning-ink);
        border-color: var(--warning-border);
      }

      .info {
        background-color: var(--info-bg);
        color: var(--info-ink);
        border-color: var(--info-border);
      }
    `,
  ],
})
export class BadgeComponent {
  readonly tone = input<BadgeTone>('neutral');
  readonly customBg = input<string>('');
  readonly customColor = input<string>('');
  readonly customBorder = input<string>('');
}
