import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { StatusTagComponent, StatusType } from '../status-tag/status-tag.component';

export interface AbsenceRequest {
  name: string;
  createdDate: string;
  leaveDays: number;
  substitute: string;
  status: StatusType;
}

@Component({
  selector: 'app-absence-request-card',
  standalone: true,
  imports: [CommonModule, IonicModule, StatusTagComponent],
  template: `
    <div class="request-item" (click)="onClick()">
      <div class="request-header">
        <div class="request-name">{{ request.name }}</div>
        <app-status-tag [status]="request.status" [label]="request.status"></app-status-tag>
      </div>
      
      <div class="request-details">
        <div class="detail-row">
          <span class="detail-label">Created:</span>
          <span class="detail-value">{{ request.createdDate }}</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Leave Days:</span>
          <span class="detail-value">{{ request.leaveDays }} days</span>
        </div>
        <div class="detail-row">
          <span class="detail-label">Substitute:</span>
          <span class="detail-value">{{ request.substitute }}</span>
        </div>
      </div>
      
      <ion-icon name="chevron-forward-outline" class="chevron-icon"></ion-icon>
    </div>
  `,
  styles: [`
    .request-item {
      background: #ffffff;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      cursor: pointer;
      transition: transform 0.2s ease;
      position: relative;
      
      &:hover {
        transform: translateY(-2px);
      }
    }

    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
      
      .request-name {
        font-size: 16px;
        font-weight: 600;
        color: #00263A;
      }
    }

    .request-details {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      
      .detail-label {
        color: #627180;
        font-weight: 500;
      }
      
      .detail-value {
        color: #00263A;
        font-weight: 400;
      }
    }

    .chevron-icon {
      position: absolute;
      top: 16px;
      right: 16px;
      font-size: 20px;
      color: #627180;
    }
  `]
})
export class AbsenceRequestCardComponent {
  @Input() request!: AbsenceRequest;
  @Output() click = new EventEmitter<AbsenceRequest>();

  onClick() {
    this.click.emit(this.request);
  }
}
