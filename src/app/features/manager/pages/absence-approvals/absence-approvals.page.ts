import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { StatusBadgeComponent, StatusType } from '../../../../shared/components/status-badge/status-badge.component';
import { NavigationService, NavigationItem } from '../../../../core/services/navigation.service';

@Component({
  selector: 'app-absence-approvals',
  templateUrl: './absence-approvals.page.html',
  styleUrls: ['./absence-approvals.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, StatusBadgeComponent]
})
export class AbsenceApprovalsPage implements OnInit {
  pendingApprovals: any[] = [];
  navigationItems: NavigationItem[] = [];

  constructor(private navigationService: NavigationService) {}

  ngOnInit() {
    this.loadAbsenceRequests();
    this.navigationItems = this.navigationService.getManagerNavigation();
    console.log('Absence Approvals Page Loaded');
    console.log('Pending Approvals:', this.pendingApprovals);
    console.log('Navigation Items:', this.navigationItems);
  }

  loadAbsenceRequests() {
    // Mock data based on the screenshot
    this.pendingApprovals = [
      {
        id: 1,
        teacherName: 'Jensen, James',
        teacherEmail: 'james.jensen@school.edu',
        startDate: new Date('2024-10-07'),
        endDate: new Date('2024-10-09'),
        reason: 'Vacation',
        type: 'Vacation',
        status: 'Approved',
        submittedDate: new Date('2024-10-07'),
        description: 'Annual vacation'
      },
      {
        id: 2,
        teacherName: 'Pine, Sarah',
        teacherEmail: 'sarah.pine@school.edu',
        startDate: new Date('2024-10-07'),
        endDate: new Date('2024-10-09'),
        reason: 'Maternity Leave',
        type: 'Maternity',
        status: 'Pending',
        submittedDate: new Date('2024-10-07'),
        description: 'Maternity leave'
      },
      {
        id: 3,
        teacherName: 'Peters, Eric',
        teacherEmail: 'eric.peters@school.edu',
        startDate: new Date('2024-10-07'),
        endDate: new Date('2024-10-09'),
        reason: 'Sick Leave',
        type: 'Sick',
        status: 'Cancelled',
        submittedDate: new Date('2024-10-07'),
        description: 'Sick leave'
      },
      {
        id: 4,
        teacherName: 'Smith, Geraldine',
        teacherEmail: 'geraldine.smith@school.edu',
        startDate: new Date('2024-10-07'),
        endDate: new Date('2024-10-09'),
        reason: 'Sick Leave',
        type: 'Sick',
        status: 'Denied',
        submittedDate: new Date('2024-10-07'),
        description: 'Sick leave'
      }
    ];
  }

  getDaysDifference(startDate: Date, endDate: Date): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays + 1; // Include both start and end dates
  }

  getSubstituteText(approval: any): string {
    if (approval.status === 'Approved') {
      return 'Filled';
    } else if (approval.status === 'Denied') {
      return 'Open';
    } else if (approval.status === 'Pending') {
      return 'Open';
    } else if (approval.status === 'Cancelled') {
      return 'None Needed';
    } else {
      return 'None Needed';
    }
  }

  getStatusType(status: string): StatusType {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'pending';
      case 'approved':
        return 'approved';
      case 'denied':
        return 'denied';
      case 'cancelled':
        return 'cancelled';
      default:
        return 'pending';
    }
  }

  onViewDetails(approval: any) {
    console.log('View approval details:', approval);
  }

  onApprove(approval: any) {
    console.log('Approve absence:', approval);
  }

  onReject(approval: any) {
    console.log('Reject absence:', approval);
  }

  navigateToSection(route: string) {
    this.navigationService.navigateToRoleDashboard('Manager');
  }

  createAbsenceRequest() {
    console.log('Create absence request');
  }

  trackByFn(index: number, item: any): any {
    return item.id || index;
  }
}
