import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-absence-history',
  templateUrl: './absence-history.page.html',
  styleUrls: ['./absence-history.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class AbsenceHistoryPage {
  absenceHistory: any[] = [
    {
      id: 1,
      date: '2024-01-15',
      reason: 'Medical Appointment',
      status: 'Approved',
      type: 'Sick Leave',
      approvedBy: 'Manager Name',
      approvedDate: '2024-01-10'
    },
    {
      id: 2,
      date: '2024-01-20',
      reason: 'Personal Emergency',
      status: 'Rejected',
      type: 'Personal Leave',
      approvedBy: 'Manager Name',
      approvedDate: '2024-01-18',
      rejectionReason: 'Insufficient notice period'
    },
    {
      id: 3,
      date: '2024-01-25',
      reason: 'Family Event',
      status: 'Approved',
      type: 'Personal Leave',
      approvedBy: 'Manager Name',
      approvedDate: '2024-01-22'
    }
  ];

  constructor() {}

  onViewDetails(absence: any) {
    console.log('View absence details:', absence);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'Approved': return 'success';
      case 'Rejected': return 'danger';
      case 'Pending': return 'warning';
      default: return 'medium';
    }
  }
}
