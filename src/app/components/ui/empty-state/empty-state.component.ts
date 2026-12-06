import { Component, input } from '@angular/core';
import { LucideAngularModule, LucideIconData } from 'lucide-angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    <div class="empty-box">
      @if (icon(); as ic) {
        <div class="icon-badge">
          <lucide-icon [img]="ic" [size]="21" />
        </div>
      }
      <h4>{{ title() }}</h4>
      @if (description()) {
        <p>{{ description() }}</p>
      }
      <div class="action-slot">
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      .empty-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 38px 20px;
        border-radius: var(--radius-md);
        border: 1px dashed var(--border-strong);
        background-color: #f8fafc;
        gap: 10px;
      }

      .icon-badge {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background-color: #ffffff;
        border: 1px solid var(--border-subtle);
        color: var(--brand-primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-shadow: var(--shadow-xs);
      }

      h4 {
        font-size: 0.975rem;
        font-weight: 700;
      }

      p {
        font-size: 0.84rem;
        color: var(--text-secondary);
        max-width: 400px;
      }

      .action-slot:empty {
        display: none;
      }

      .action-slot {
        margin-top: 6px;
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly icon = input<LucideIconData | null>(null);
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
