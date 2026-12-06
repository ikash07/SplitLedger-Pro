import { Component, computed, input } from '@angular/core';
import { Member } from '../../../models/expense.models';
import { getInitials } from '../../../utils/formatters';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg';

const SIZE_PX: Record<AvatarSize, number> = {
  xs: 24,
  sm: 30,
  md: 36,
  lg: 44,
};

@Component({
  selector: 'app-avatar',
  standalone: true,
  template: `
    <span
      [title]="title() || name()"
      [attr.aria-label]="name()"
      [style.width.px]="dimension()"
      [style.height.px]="dimension()"
      [style.font-size.px]="fontSize()"
      [style.background-color]="color() + '18'"
      [style.color]="color()"
      [style.border]="'1.5px solid ' + color() + '40'"
      class="avatar-circle"
    >
      {{ initials() }}
    </span>
  `,
  styles: [
    `
      .avatar-circle {
        border-radius: 50%;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        flex-shrink: 0;
        letter-spacing: 0.02em;
        user-select: none;
      }
    `,
  ],
})
export class AvatarComponent {
  readonly name = input<string>('User');
  readonly color = input<string>('#0f766e');
  readonly size = input<AvatarSize>('md');
  readonly title = input<string>('');

  readonly dimension = computed(() => SIZE_PX[this.size()] || SIZE_PX.md);
  readonly fontSize = computed(() => Math.round(this.dimension() * 0.38));
  readonly initials = computed(() => getInitials(this.name()));
}

@Component({
  selector: 'app-avatar-stack',
  standalone: true,
  imports: [AvatarComponent],
  template: `
    <div class="avatar-stack">
      @for (member of visibleMembers(); track member.id; let idx = $index) {
        <div
          class="stack-ring"
          [style.margin-left.px]="idx === 0 ? 0 : -8"
        >
          <app-avatar
            [name]="member.name"
            [color]="member.color"
            [size]="size()"
            [title]="member.name"
          />
        </div>
      }
      @if (overflowCount() > 0) {
        <span
          class="overflow-chip"
          [style.width.px]="dimension()"
          [style.height.px]="dimension()"
        >
          +{{ overflowCount() }}
        </span>
      }
    </div>
  `,
  styles: [
    `
      .avatar-stack {
        display: inline-flex;
        align-items: center;
      }

      .stack-ring {
        border-radius: 50%;
        background-color: #ffffff;
        padding: 1.5px;
        display: inline-flex;
      }

      .overflow-chip {
        margin-left: -6px;
        border-radius: 50%;
        background-color: #f1f5f9;
        border: 1.5px solid #cbd5e1;
        color: #475569;
        font-size: 0.72rem;
        font-weight: 700;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }
    `,
  ],
})
export class AvatarStackComponent {
  readonly members = input<Member[]>([]);
  readonly size = input<AvatarSize>('sm');
  readonly max = input<number>(5);

  readonly visibleMembers = computed(() =>
    this.members().slice(0, this.max())
  );
  readonly overflowCount = computed(() =>
    Math.max(0, this.members().length - this.visibleMembers().length)
  );
  readonly dimension = computed(() => SIZE_PX[this.size()] || SIZE_PX.sm);
}
