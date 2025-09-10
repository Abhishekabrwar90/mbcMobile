import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { HeaderComponent } from '../../../../shared/components/header/header.component';

@Component({
  selector: 'app-absence-details-job',
  templateUrl: './absence-details-job.page.html',
  styleUrls: ['./absence-details-job.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, HeaderComponent]
})
export class AbsenceDetailsJobPage implements OnInit {
  
  requestId: string = '';
  
  // View state
  currentView: 'job' | 'substitute' = 'job';
  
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

  attachedDocuments = [
    { id: '1', name: 'FileNameUpload.pdf' },
    { id: '2', name: 'FileNameUpload.pdf' }
  ];

  // Mock data for substitute details
  substituteData = {
    name: 'Kelly Jones',
    type: 'External',
    contactEmail: 'Kellyjones@testemail.com',
    contactNumber: '(303) 646 6321',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.'
  };
  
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
    // Get the request ID from route parameters
    this.requestId = this.route.snapshot.paramMap.get('id') || '';
    console.log('Absence Details (Job) - Request ID:', this.requestId);
    
    // Check if there's a view parameter to determine initial view
    const initialView = this.route.snapshot.queryParamMap.get('view');
    if (initialView === 'substitute') {
      this.currentView = 'substitute';
    } else {
      this.currentView = 'job';
    }
    console.log('Initial view:', this.currentView);
    
    // In a real app, you would fetch the absence details using this ID
    this.loadAbsenceDetails();
  }
  
  private loadAbsenceDetails() {
    // Mock implementation - in a real app, you would call a service
    // to fetch the absence request details using the requestId
    console.log('Loading absence details for request:', this.requestId);
  }
  
  toggleAvailableShifts() {
    this.availableShiftsExpanded = !this.availableShiftsExpanded;
    console.log('Available shifts expanded:', this.availableShiftsExpanded);
  }
  
  toggleAbsenceDashboard() {
    this.absenceDashboardExpanded = !this.absenceDashboardExpanded;
    console.log('Absence dashboard expanded:', this.absenceDashboardExpanded);
  }
  
  onFilterClick(event: Event) {
    event.stopPropagation();
    console.log('Filter clicked');
    // Implement filter functionality
  }
  
  onFilterChipRemove(filterType: string) {
    console.log('Remove filter:', filterType);
    this.appliedFilters = this.appliedFilters.filter(filter => filter !== filterType);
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
    // Switch to job details view or perform action
  }
  
  switchToJobView() {
    console.log('Switch to job view');
    this.currentView = 'job';
  }

  switchToSubstituteView() {
    console.log('Switch to substitute view');
    this.currentView = 'substitute';
  }

  onContactEmail() {
    console.log('Contact email clicked');
    // Open email app with pre-filled email
    window.location.href = `mailto:${this.substituteData.contactEmail}`;
  }

  onContactNumber() {
    console.log('Contact number clicked');
    // Open phone app with pre-filled number
    window.location.href = `tel:${this.substituteData.contactNumber}`;
  }
  
  onDocumentDownload(documentName: string) {
    console.log('Download document:', documentName);
    // Implement document download
  }
  
  onSaveChanges() {
    console.log('Save changes clicked');
    // Implement save functionality
    // Show success toast and navigate back
  }
  
  onCancelAbsence() {
    console.log('Cancel absence clicked');
    // Show confirmation dialog and handle cancellation
  }
  
  // Navigate back to dashboard
  goBack() {
    console.log('Going back to previous screen');
    // Try navigation back, with fallback to dashboard
    try {
      this.navController.back();
    } catch (error) {
      // Fallback to dashboard if navigation fails
      console.log('NavController back failed, navigating to dashboard');
      this.router.navigate(['/teacher/new-common-dashboard']);
    }
  }

  // Header event handlers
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