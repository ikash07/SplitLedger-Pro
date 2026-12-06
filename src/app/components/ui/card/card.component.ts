import { Component, input } from '@angular/core';

@Component({
  selector: 'app-card',
  standalone: true,
  template: `
    <div
      class="card"
      [class]="'pad-' + padding()"
      [class.interactive]="interactive()"
    >
      <ng-content />
    </div>
  `,
  styles: [
    `
      .card {
        background-color: var(--bg-surface);
        border: 1px solid var(--border-subtle);
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-xs);
        display: flex;
        flex-direction: column;
        transition: border-color 0.16s ease, box-shadow 0.16s ease,
          transform 0.16s ease;
      }

      .interactive {
        cursor: pointer;
      }

      .interactive:hover {
        border-color: var(--border-strong);
        box-shadow: var(--shadow-sm);
        transform: translateY(-1px);
      }

      .pad-none {
        padding: 0;
      }

      .pad-sm {
        padding: 14px 16px;
      }

      .pad-md {
        padding: 20px;
      }

      .pad-lg {
        padding: 24px;
      }
    `,
  ],
})
export class CardComponent {
  readonly padding = input<'none' | 'sm' | 'md' | 'lg'>('md');
  readonly interactive = input<boolean>(false);
}

@Component({
  selector: 'app-card-header',
  standalone: true,
  template: `
    <div class="header">
      <div class="title-group">
        <h3 class="title">{{ title() }}</h3>
        @if (subtitle()) {
          <p class="subtitle">{{ subtitle() }}</p>
        }
      </div>
      <div>
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-bottom: 14px;
        margin-bottom: 14px;
        border-bottom: 1px solid var(--border-subtle);
      }

      .title-group {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .title {
        font-size: 1rem;
        font-weight: 700;
        color: var(--text-primary);
      }

      .subtitle {
        font-size: 0.8125rem;
        color: var(--text-muted);
      }
    `,
  ],
})
export class CardHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
}
