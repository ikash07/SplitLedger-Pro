import { Component, input } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

type StatTone = 'neutral' | 'brand' | 'positive' | 'negative';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="stat-card">
      <div class="top-row">
        <span class="label">{{ label() }}</span>
        @if (icon(); as ic) {
          <span class="icon-box" [class]="tone() + '-icon'">
            <lucide-icon [img]="ic" [size]="18" [strokeWidth]="2" />
          </span>
        }
      </div>
      <div>
        <div class="value tabular-nums" [class]="tone() + '-text'">
          {{ value() }}
        </div>
        @if (subtext()) {
          <p class="subtext">{{ subtext() }}</p>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .stat-card {
        background-color: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        padding: 18px 20px;
        box-shadow: var(--shadow-xs);
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 10px;
      }

      .top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }

      .label {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--text-secondary);
      }

      .icon-box {
        width: 34px;
        height: 34px;
        border-radius: var(--radius-sm);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .neutral-icon {
        background-color: var(--bg-subtle);
        color: var(--text-secondary);
      }

      .brand-icon {
        background-color: #f0fdfa;
        color: var(--brand-primary);
      }

      .positive-icon {
        background-color: var(--positive-bg);
        color: var(--positive-ink);
      }

      .negative-icon {
        background-color: var(--negative-bg);
        color: var(--negative-ink);
      }

      .value {
        font-family: var(--font-display);
        font-size: 1.55rem;
        font-weight: 700;
        letter-spacing: -0.025em;
        line-height: 1.15;
      }

      .neutral-text {
        color: var(--text-primary);
      }

      .positive-text {
        color: var(--positive-ink);
      }

      .negative-text {
        color: var(--negative-ink);
      }

      .brand-text {
        color: var(--brand-primary);
      }

      .subtext {
        font-size: 0.78rem;
        color: var(--text-muted);
        margin-top: 2px;
      }
    `,
  ],
})
export class StatCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly subtext = input<string>('');
  readonly icon = input<LucideIconData | null>(null);
  readonly tone = input<StatTone>('neutral');
}
