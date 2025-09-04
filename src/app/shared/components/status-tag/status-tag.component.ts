import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatusType = 'pending' | 'approved' | 'denied' | 'cancelled';

@Component({
  selector: 'app-status-tag',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="status-tag" [class]="status">
      {{ label }}
    </div>
  `,
  styles: [`
    .status-tag {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      
      &.pending {
        background: #fff3cd;
        color: #856404;
      }
      
      &.approved {
        background: #d4edda;
        color: #155724;
      }
      
      &.denied {
        background: #f8d7da;
        color: #721c24;
      }
      
      &.cancelled {
        background: #e9ecef;
        color: #495057;
      }
    }
  `]
})
export class StatusTagComponent {
  @Input() status: StatusType = 'pending';
  @Input() label: string = '';
}
