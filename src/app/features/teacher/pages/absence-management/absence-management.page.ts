import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MbcButtonComponent } from '../../../../shared/components/mbc-button/mbc-button.component';

@Component({
  selector: 'app-absence-management',
  templateUrl: './absence-management.page.html',
  styleUrls: ['./absence-management.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, MbcButtonComponent]
})
export class AbsenceManagementPage {
  absences: any[] = [
    {
      id: 1,
      date: '2024-01-15',
      reason: 'Medical Appointment',
      status: 'Pending',
      type: 'Sick Leave'
    },
    {
      id: 2,
      date: '2024-01-20',
      reason: 'Personal Emergency',
      status: 'Approved',
      type: 'Personal Leave'
    }
  ];

  constructor(private router: Router) {}

  onCreateAbsence() {
    // Navigate to absence request form page
    console.log('Navigate to absence request form');
    this.router.navigate(['/teacher/absence-request-form']);
  }

  onViewAbsence(absence: any) {
    console.log('View absence:', absence);
  }
}
