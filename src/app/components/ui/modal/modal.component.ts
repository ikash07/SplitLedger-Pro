import { Component, HostListener, input, output } from '@angular/core';
import { LucideAngularModule, X } from 'lucide-angular';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [LucideAngularModule],
  template: `
    @if (isOpen()) {
      <div
        class="backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        (mousedown)="onBackdropMouseDown($event)"
      >
        <div
          class="dialog"
          [class.dialog-sm]="size() === 'sm'"
          [class.dialog-lg]="size() === 'lg'"
        >
          <div class="header">
            <div>
              <h2 id="modal-title" class="title">{{ title() }}</h2>
              @if (subtitle()) {
                <p class="subtitle">{{ subtitle() }}</p>
              }
            </div>
            <button
              type="button"
              class="close-btn"
              aria-label="Close modal"
              (click)="closed.emit()"
            >
              <lucide-icon [img]="XIcon" [size]="18" />
            </button>
          </div>

          <div class="body">
            <ng-content />
          </div>

          <div class="footer">
            <ng-content select="[modal-footer]" />
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .backdrop {
        position: fixed;
        inset: 0;
        z-index: 900;
        background-color: rgba(15, 23, 42, 0.48);
        backdrop-filter: blur(3px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        animation: fadeIn 0.14s ease-out;
      }

      .dialog {
        width: 100%;
        max-width: 580px;
        max-height: 90vh;
        background-color: var(--bg-surface);
        border-radius: var(--radius-lg);
        border: 1px solid var(--border-subtle);
        box-shadow: var(--shadow-modal);
        display: flex;
        flex-direction: column;
        overflow: hidden;
        animation: slideUp 0.16s ease-out;
      }

      .dialog-sm {
        max-width: 440px;
      }

      .dialog-lg {
        max-width: 680px;
      }

      .header {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        padding: 18px 22px;
        border-bottom: 1px solid var(--border-subtle);
      }

      .title {
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--text-primary);
      }

      .subtitle {
        margin-top: 3px;
        font-size: 0.825rem;
        color: var(--text-secondary);
      }

      .close-btn {
        width: 32px;
        height: 32px;
        border-radius: var(--radius-sm);
        border: none;
        background: transparent;
        color: var(--text-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: background-color 0.14s ease, color 0.14s ease;
      }

      .close-btn:hover {
        background-color: var(--bg-subtle);
        color: var(--text-primary);
      }

      .body {
        padding: 20px 22px;
        overflow-y: auto;
        flex: 1;
      }

      .footer:empty {
        display: none;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        padding: 14px 22px;
        border-top: 1px solid var(--border-subtle);
        background-color: #f8fafc;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(10px) scale(0.99);
        }
        to {
          opacity: 1;
          transform: translateY(0) scale(1);
        }
      }
    `,
  ],
})
export class ModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly closed = output<void>();

  readonly XIcon = X;

  @HostListener('window:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.isOpen() && event.key === 'Escape') {
      this.closed.emit();
    }
  }

  onBackdropMouseDown(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }
}
