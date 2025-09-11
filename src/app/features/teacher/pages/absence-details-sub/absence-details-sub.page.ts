import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { HeaderComponent } from '../../../../shared/components/header/header.component';

@Component({
  selector: 'app-absence-details-sub',
  templateUrl: './absence-details-sub.page.html',
  styleUrls: ['./absence-details-sub.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HeaderComponent]
})
export class AbsenceDetailsSubPage implements OnInit {
  
  requestId: string = '';
  
  // View state
  currentView: 'job' | 'substitute' = 'substitute';
  
  // Expansion states
  availableShiftsExpanded: boolean = true;
  absenceDashboardExpanded: boolean = true;
  
  // Filter data
  appliedFilters: string[] = ['Bay District Schools', 'Shift Date: Newest First'];
  
  // Mock data for the absence request
  absenceData = {
    timeOffType: 'SICK',
    substitutePreference: 'INTERNAL',
    startDate: '16/10/2024',
    endDate: '31/10/2024',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.',
    absenceStatus: 'Pending',
    substituteStatus: 'Filled',
    documents: [
      'FileNameUpload.pdf',
      'FileNameUpload.pdf'
    ]
  };
  
  // Mock data for substitute details
  substituteData = {
    name: 'Kelly Jones',
    type: 'External',
    contactEmail: 'Kellyjones@testemail.com',
    contactNumber: '(303) 646 6321',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.'
  };

  attachedDocuments = [
    { id: '1', name: 'FileNameUpload.pdf' },
    { id: '2', name: 'FileNameUpload.pdf' }
  ];
  
  // Mock data for statistics
  statisticsData = {
    available: 17,
    approved: 3,
    pending: 2,
    denied: 1
  };
  
  // Mock data for available shifts
  availableShifts = [
    {
      id: 1,
      type: 'Vacation',
      leaveDate: '07 Oct, 2024',
      postedBy: 'Jensen, James',
      postedDate: '07 Oct, 2024',
      status: 'Available'
    },
    {
      id: 2,
      type: 'Vacation',
      leaveDate: '07 Oct, 2024',
      postedBy: 'Pine, Sarah',
      postedDate: '07 Oct, 2024',
      status: 'Available'
    },
    {
      id: 3,
      type: 'Maternity',
      leaveDate: '07 Oct, 2024',
      postedBy: 'Peters, Eric',
      postedDate: '07 Oct, 2024',
      status: 'Available'
    },
    {
      id: 4,
      type: 'Sick',
      leaveDate: '07 Oct, 2024',
      postedBy: 'Smith, Geraldine',
      postedDate: '07 Oct, 2024',
      status: 'Available'
    },
    {
      id: 5,
      type: 'Sick',
      leaveDate: '07 Oct, 2024',
      postedBy: 'Collier, Elle',
      postedDate: '07 Oct, 2024',
      status: 'Not Available'
    }
  ];
  
  // Mock data for dashboard items
  dashboardItems = [
    {
      id: 1,
      title: 'et excepturi laudantium',
      date: '12/31/2024, 12:00PM CST',
      assignedTo: 'Jason Reed',
      status: 'Not Scheduled'
    }
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private navController: NavController
  ) { }

  ngOnInit() {
    // Get the request ID from route parameters or query parameters
    this.requestId = this.route.snapshot.paramMap.get('id') || 
                     this.route.snapshot.queryParamMap.get('id') || '';
    console.log('Absence Details (Sub) - Request ID:', this.requestId);
    
    // In a real app, you would fetch the substitute details using this ID
    this.loadSubstituteDetails();
  }
  
  private loadSubstituteDetails() {
    // Mock implementation - in a real app, you would call a service
    // to fetch the substitute details using the requestId
    console.log('Loading substitute details for request:', this.requestId);
  }
  
  onFilterClick() {
    console.log('Filter clicked');
    // Implement filter functionality
  }
  
  onFilterChipRemove(filterType: string) {
    console.log('Remove filter:', filterType);
    // Implement filter removal
  }
  
  onTaskCardClick(shiftId: number) {
    console.log('Task card clicked:', shiftId);
    // Navigate to shift details or perform action
  }
  
  onDashboardItemMenu(itemId: number) {
    console.log('Dashboard item menu clicked:', itemId);
    // Show action sheet or menu
  }
  
  onAbsenceRequestClick() {
    console.log('Absence request button clicked');
    // Navigate to create absence request or show form
    this.router.navigate(['/teacher/absence-request-form']);
  }
  
  onJobDetailsClick() {
    console.log('Job details button clicked');
    // Navigate to job details page
    this.router.navigate(['/teacher/absence-details-job'], {
      queryParams: { id: this.requestId }
    });
  }

  navigateToJobDetails() {
    console.log('Navigate to job details');
    this.router.navigate(['/teacher/absence-details-job'], {
      queryParams: { id: this.requestId }
    });
  }

  toggleAvailableShifts() {
    this.availableShiftsExpanded = !this.availableShiftsExpanded;
  }

  removeFilter(filter: string) {
    this.appliedFilters = this.appliedFilters.filter(f => f !== filter);
  }

  trackByShiftId(index: number, shift: any): string {
    return shift.id.toString();
  }
  
  onSubstituteDetailsClick() {
    console.log('Substitute details button clicked');
    // Current page - could refresh data or show additional details
  }
  
  onDocumentDownload(documentName: string) {
    console.log('Download document:', documentName);
    // Implement document download
  }
  
  onContactEmail() {
    console.log('Contact email clicked:', this.substituteData.contactEmail);
    // Open email client or show email options
    window.open(`mailto:${this.substituteData.contactEmail}`);
  }
  
  onContactNumber() {
    console.log('Contact number clicked:', this.substituteData.contactNumber);
    // Open phone dialer or show call options
    window.open(`tel:${this.substituteData.contactNumber}`);
  }
  
  // Form navigation methods
  switchToJobView() {
    console.log('Switching to Job Details view');
    this.currentView = 'job';
  }

  switchToSubstituteView() {
    console.log('Switching to Substitute Details view');
    this.currentView = 'substitute';
  }

  // Form action methods
  onSaveChanges() {
    console.log('Save changes clicked');
    // Handle save logic here
  }

  onCancelAbsence() {
    console.log('Cancel absence clicked');
    // Handle cancellation logic here
  }

  // Navigate back to dashboard
  goBack() {
    this.navController.back();
  }

  // Header actions
  onMenuClick() {
    console.log('Menu clicked from header');
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
  }
}