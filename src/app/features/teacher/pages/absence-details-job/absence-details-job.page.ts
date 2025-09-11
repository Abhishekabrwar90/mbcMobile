import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, AlertController, LoadingController, ToastController } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { AbsenceService, AbsenceRequest, SubstituteDetails } from '../../services/absence.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-absence-details-job',
  templateUrl: './absence-details-job.page.html',
  styleUrls: ['./absence-details-job.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, HeaderComponent]
})
export class AbsenceDetailsJobPage implements OnInit, OnDestroy {
  
  requestId: string = '';
  
  // View state
  currentView: 'job' | 'substitute' = 'job';
  
  // Data loading and edit states
  isLoading: boolean = false;
  isEditMode: boolean = false;
  hasUnsavedChanges: boolean = false;
  originalAbsenceData: AbsenceRequest | null = null;
  originalSubstituteData: SubstituteDetails | null = null;
  
  // Subscriptions
  private subscriptions = new Subscription();
  
  // Dynamic data
  absenceData: AbsenceRequest = {
    timeOffType: '',
    substitutePreference: '',
    startDate: '',
    endDate: '',
    notes: '',
    absenceStatus: 'Pending',
    substituteStatus: 'Unfilled',
    documents: []
  };

  substituteData: SubstituteDetails = {
    name: '',
    type: 'Internal',
    contactEmail: '',
    contactNumber: '',
    notes: ''
  };
  
  // Form options
  timeOffTypes = ['SICK', 'VACATION', 'PERSONAL', 'MATERNITY', 'EMERGENCY'];
  substitutePreferences = ['INTERNAL', 'EXTERNAL', 'NO_PREFERENCE'];
  
  // Expansion states
  availableShiftsExpanded: boolean = true;
  absenceDashboardExpanded: boolean = true;
  
  // Filter data
  appliedFilters: string[] = ['Bay District Schools', 'Shift Date: Newest First'];
  
  // Legacy computed property for attached documents (backward compatibility)
  get attachedDocuments() {
    return this.absenceData.documents || [];
  }
  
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
    private navController: NavController,
    private absenceService: AbsenceService,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) { }

  ngOnInit() {
    // Get the request ID from query parameters (dashboard passes it as queryParams)
    this.requestId = this.route.snapshot.queryParamMap.get('id') || 
                     this.route.snapshot.paramMap.get('id') || '';
    console.log('Absence Details (Job) - Request ID:', this.requestId);
    
    // Check if there's a view parameter to determine initial view
    const initialView = this.route.snapshot.queryParamMap.get('view');
    if (initialView === 'substitute') {
      this.currentView = 'substitute';
    } else {
      this.currentView = 'job';
    }
    console.log('Initial view:', this.currentView);
    
    // Subscribe to loading state
    const loadingSub = this.absenceService.loading$.subscribe(loading => {
      this.isLoading = loading;
    });
    this.subscriptions.add(loadingSub);
    
    // Load actual absence details
    this.loadAbsenceDetails();
    
    // Check for unsaved changes before leaving
    this.setupBeforeUnloadWarning();
  }
  
  private loadAbsenceDetails() {
    if (!this.requestId) {
      console.error('No request ID provided');
      this.showError('Invalid absence request ID');
      return;
    }

    console.log('Loading absence details for request:', this.requestId);
    
    const absenceSub = this.absenceService.getAbsenceRequest(this.requestId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.absenceData = { ...response.data };
          this.originalAbsenceData = { ...response.data };
          console.log('Absence data loaded:', this.absenceData);
          
          // Load substitute details if this is a substitute view
          if (this.currentView === 'substitute') {
            this.loadSubstituteDetails();
          }
        } else {
          this.showError(response.message || 'Failed to load absence details');
        }
      },
      error: (error) => {
        console.error('Error loading absence details:', error);
        this.showError('Failed to load absence details. Please try again.');
      }
    });
    this.subscriptions.add(absenceSub);
  }
  
  private loadSubstituteDetails() {
    const substituteSub = this.absenceService.getSubstituteDetails(this.requestId).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.substituteData = { ...response.data };
          this.originalSubstituteData = { ...response.data };
          console.log('Substitute data loaded:', this.substituteData);
        } else {
          console.warn('No substitute details found:', response.message);
        }
      },
      error: (error) => {
        console.error('Error loading substitute details:', error);
        // Don't show error for substitute details as it might not exist yet
      }
    });
    this.subscriptions.add(substituteSub);
  }
  
  private setupBeforeUnloadWarning() {
    window.addEventListener('beforeunload', (e) => {
      if (this.hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = 'You have unsaved changes. Are you sure you want to leave?';
      }
    });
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
  
  async switchToJobView() {
    console.log('Switch to job view');
    
    if (this.hasUnsavedChanges) {
      const shouldSwitch = await this.confirmUnsavedChanges();
      if (!shouldSwitch) return;
    }
    
    this.currentView = 'job';
  }

  async switchToSubstituteView() {
    console.log('Switch to substitute view');
    
    if (this.hasUnsavedChanges) {
      const shouldSwitch = await this.confirmUnsavedChanges();
      if (!shouldSwitch) return;
    }
    
    this.currentView = 'substitute';
    
    // Load substitute details if not loaded yet
    if (!this.originalSubstituteData) {
      this.loadSubstituteDetails();
    }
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
    
    const docToDownload = this.attachedDocuments.find(doc => doc.name === documentName);
    if (!docToDownload?.id) {
      this.showError('Document not found');
      return;
    }
    
    const downloadSub = this.absenceService.downloadDocument(docToDownload.id).subscribe({
      next: (blob) => {
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = documentName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        this.showSuccess('Document downloaded successfully');
      },
      error: (error) => {
        console.error('Error downloading document:', error);
        this.showError('Failed to download document');
      }
    });
    this.subscriptions.add(downloadSub);
  }
  
  async onSaveChanges() {
    console.log('Save changes clicked');
    
    if (!this.hasUnsavedChanges) {
      this.showInfo('No changes to save');
      return;
    }
    
    if (!this.validateForm()) {
      return;
    }
    
    const loading = await this.loadingController.create({
      message: 'Saving changes...',
      spinner: 'crescent'
    });
    await loading.present();
    
    const saveData = {
      timeOffType: this.absenceData.timeOffType,
      substitutePreference: this.absenceData.substitutePreference,
      startDate: this.absenceData.startDate,
      endDate: this.absenceData.endDate,
      notes: this.absenceData.notes
    };
    
    const saveSub = this.absenceService.updateAbsenceRequest(this.requestId, saveData).subscribe({
      next: async (response) => {
        await loading.dismiss();
        
        if (response.success && response.data) {
          this.absenceData = { ...response.data };
          this.originalAbsenceData = { ...response.data };
          this.hasUnsavedChanges = false;
          this.isEditMode = false;
          
          await this.showSuccess('Changes saved successfully');
          console.log('Absence updated successfully:', response.data);
        } else {
          await this.showError(response.message || 'Failed to save changes');
        }
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('Error saving changes:', error);
        await this.showError('Failed to save changes. Please try again.');
      }
    });
    this.subscriptions.add(saveSub);
  }
  
  async onCancelAbsence() {
    console.log('Cancel absence clicked');
    
    const alert = await this.alertController.create({
      header: 'Cancel Absence Request',
      message: 'Are you sure you want to cancel this absence request? This action cannot be undone.',
      buttons: [
        {
          text: 'No, Keep Request',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Yes, Cancel Request',
          cssClass: 'danger',
          handler: () => {
            this.performCancelAbsence();
          }
        }
      ]
    });
    
    await alert.present();
  }
  
  private async performCancelAbsence() {
    const loading = await this.loadingController.create({
      message: 'Cancelling absence request...',
      spinner: 'crescent'
    });
    await loading.present();
    
    const cancelSub = this.absenceService.cancelAbsenceRequest(this.requestId).subscribe({
      next: async (response) => {
        await loading.dismiss();
        
        if (response.success) {
          await this.showSuccess('Absence request cancelled successfully');
          
          // Navigate back to dashboard
          setTimeout(() => {
            this.router.navigate(['/teacher/new-common-dashboard']);
          }, 1500);
        } else {
          await this.showError(response.message || 'Failed to cancel absence request');
        }
      },
      error: async (error) => {
        await loading.dismiss();
        console.error('Error cancelling absence:', error);
        await this.showError('Failed to cancel absence request. Please try again.');
      }
    });
    this.subscriptions.add(cancelSub);
  }
  
  // Navigate back to dashboard
  async goBack() {
    console.log('Going back to previous screen');
    
    if (this.hasUnsavedChanges) {
      const shouldLeave = await this.confirmUnsavedChanges();
      if (!shouldLeave) return;
    }
    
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
  
  // Form field change handlers
  onFieldChange() {
    this.hasUnsavedChanges = this.checkForChanges();
  }
  
  onNotesChange(value: string) {
    this.absenceData.notes = value;
    this.onFieldChange();
  }
  
  onTimeOffTypeChange(value: string) {
    this.absenceData.timeOffType = value;
    this.onFieldChange();
  }
  
  onSubstitutePreferenceChange(value: string) {
    this.absenceData.substitutePreference = value;
    this.onFieldChange();
  }
  
  onStartDateChange(value: string) {
    this.absenceData.startDate = value;
    this.onFieldChange();
  }
  
  onEndDateChange(value: string) {
    this.absenceData.endDate = value;
    this.onFieldChange();
  }
  
  toggleEditMode() {
    this.isEditMode = !this.isEditMode;
    
    if (!this.isEditMode && this.hasUnsavedChanges) {
      // Reset to original data if cancelling edit
      this.resetToOriginalData();
    }
  }
  
  private checkForChanges(): boolean {
    if (!this.originalAbsenceData) return false;
    
    return (
      this.absenceData.timeOffType !== this.originalAbsenceData.timeOffType ||
      this.absenceData.substitutePreference !== this.originalAbsenceData.substitutePreference ||
      this.absenceData.startDate !== this.originalAbsenceData.startDate ||
      this.absenceData.endDate !== this.originalAbsenceData.endDate ||
      this.absenceData.notes !== this.originalAbsenceData.notes
    );
  }
  
  private resetToOriginalData() {
    if (this.originalAbsenceData) {
      this.absenceData = { ...this.originalAbsenceData };
    }
    if (this.originalSubstituteData) {
      this.substituteData = { ...this.originalSubstituteData };
    }
    this.hasUnsavedChanges = false;
  }
  
  private validateForm(): boolean {
    if (!this.absenceData.timeOffType) {
      this.showError('Please select a time off type');
      return false;
    }
    
    if (!this.absenceData.substitutePreference) {
      this.showError('Please select a substitute preference');
      return false;
    }
    
    if (!this.absenceData.startDate) {
      this.showError('Please select a start date');
      return false;
    }
    
    if (!this.absenceData.endDate) {
      this.showError('Please select an end date');
      return false;
    }
    
    // Validate date range
    const startDate = new Date(this.absenceData.startDate);
    const endDate = new Date(this.absenceData.endDate);
    
    if (endDate < startDate) {
      this.showError('End date must be after start date');
      return false;
    }
    
    return true;
  }
  
  private async confirmUnsavedChanges(): Promise<boolean> {
    return new Promise(async (resolve) => {
      const alert = await this.alertController.create({
        header: 'Unsaved Changes',
        message: 'You have unsaved changes. Do you want to discard them?',
        buttons: [
          {
            text: 'Cancel',
            role: 'cancel',
            handler: () => resolve(false)
          },
          {
            text: 'Discard Changes',
            handler: () => {
              this.resetToOriginalData();
              resolve(true);
            }
          }
        ]
      });
      
      await alert.present();
    });
  }
  
  private async showSuccess(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 3000,
      position: 'top',
      color: 'success'
    });
    await toast.present();
  }
  
  private async showError(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 4000,
      position: 'top',
      color: 'danger'
    });
    await toast.present();
  }
  
  private async showInfo(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color: 'medium'
    });
    await toast.present();
  }
  
  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }
}