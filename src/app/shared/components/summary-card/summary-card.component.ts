import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type SummaryCardType = 'pending' | 'approved' | 'denied' | 'cancelled';

@Component({
  selector: 'app-summary-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="summary-card" [class]="type">
      <div class="card-content">
        <div class="card-number">{{ number }}</div>
        <div class="card-label">{{ label }}</div>
      </div>
    </div>
  `,
  styles: [`
    .summary-card {
      background: #ffffff;
      border: 2px solid transparent;
      border-radius: 12px;
      padding: 16px 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }

      &.pending {
        border-color: #ffc107;
        .card-number { color: #856404; }
        .card-label { color: #856404; }
      }
      
      &.approved {
        border-color: #28a745;
        .card-number { color: #155724; }
        .card-label { color: #155724; }
      }
      
      &.denied {
        border-color: #dc3545;
        .card-number { color: #721c24; }
        .card-label { color: #721c24; }
      }
      
      &.cancelled {
        border-color: #6c757d;
        .card-number { color: #495057; }
        .card-label { color: #495057; }
      }

      .card-content {
        text-align: center;
      }
      
      .card-number {
        font-size: 24px;
        font-weight: 700;
        margin-bottom: 4px;
        line-height: 1;
      }
      
      .card-label {
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.5px;
      }
    }
  `]
})
export class SummaryCardComponent {
  @Input() type: SummaryCardType = 'pending';
  @Input() number: number = 0;
  @Input() label: string = '';
}
