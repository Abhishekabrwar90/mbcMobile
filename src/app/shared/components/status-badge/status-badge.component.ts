import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatusType = 'pending' | 'approved' | 'denied' | 'cancelled';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="status-badge" [class]="status">
      {{ label | titlecase }}
    </div>
  `,
  styles: [`
    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      white-space: nowrap;
      
      &.pending {
        background: #FFF3DF;
        color: #DC9419;
        border: 1px solid #DC9419;
      }
      
      &.approved {
        background: #DAF4EB;
        color: #1FBB82;
        border: 1px solid #1FBB82;
      }
      
      &.denied {
        background: #FFE7E7;
        color: #E93F3F;
        border: 1px solid #E93F3F;
      }
      
      &.cancelled {
        background: #F1F3F5;
        color: #6A7982;
        border: 1px solid #6A7982;
      }
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: StatusType = 'pending';
  @Input() label: string = '';
}
