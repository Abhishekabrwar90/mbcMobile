import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

export interface AbsenceRequestDetail {
  id: string;
  employeeName: string;
  status: 'available' | 'approved' | 'pending' | 'denied' | 'cancelled';
  createdBy: string;
  numberOfDays: number;
  substituteCount: number;
  createdDate: string;
  leaveDate: string;
  reason?: string;
}

@Component({
  selector: 'app-absence-request-modal',
  templateUrl: './absence-request-modal.component.html',
  styleUrls: ['./absence-request-modal.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class AbsenceRequestModalComponent {
  @Input() request: AbsenceRequestDetail | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() edit = new EventEmitter<AbsenceRequestDetail>();
  @Output() approve = new EventEmitter<AbsenceRequestDetail>();
  @Output() reject = new EventEmitter<AbsenceRequestDetail>();

  constructor(private modalCtrl: ModalController) {}

  onClose(): void {
    this.close.emit();
    this.modalCtrl.dismiss();
  }

  onEdit(): void {
    this.edit.emit(this.request!);
    this.modalCtrl.dismiss();
  }

  onApprove(): void {
    this.approve.emit(this.request!);
    this.modalCtrl.dismiss();
  }

  onReject(): void {
    this.reject.emit(this.request!);
    this.modalCtrl.dismiss();
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'denied': return 'danger';
      case 'cancelled': return 'medium';
      case 'available': return 'primary';
      default: return 'medium';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  canEdit(): boolean {
    return this.request?.status === 'pending';
  }

  canApprove(): boolean {
    return this.request?.status === 'pending';
  }

  canReject(): boolean {
    return this.request?.status === 'pending';
  }
}
