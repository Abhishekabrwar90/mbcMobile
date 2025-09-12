import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule, AlertController, LoadingController, ToastController, IonSelect, IonDatetime, IonTextarea } from '@ionic/angular';
import { Router, ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { AbsenceService, AbsenceRequest, SubstituteDetails } from '../../services/absence.service';
import { AbsenceRequestService, DashboardAbsenceRequest, FileAttachment } from '../../../../core/services/absence-request.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-absence-details-job',
  templateUrl: './absence-details-job.page.html',
  styleUrls: ['./absence-details-job.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, IonicModule, HeaderComponent]
})
export class AbsenceDetailsJobPage implements OnInit, AfterViewInit, OnDestroy {
  
  @ViewChild('timeOffTypeSelect') timeOffTypeSelect!: IonSelect;
  @ViewChild('startDatePicker') startDatePicker!: IonDatetime;
  @ViewChild('endDatePicker') endDatePicker!: IonDatetime;
  @ViewChild('substitutePreferenceSelect') substitutePreferenceSelect!: IonSelect;
  @ViewChild('notesTextarea') notesTextarea!: IonTextarea;
  
  requestId: string = '';
  
  // View state
  currentView: 'job' | 'substitute' = 'job';
  
  // Data loading and edit states
  isLoading: boolean = false;
  hasUnsavedChanges: boolean = false;
  originalAbsenceData: AbsenceRequest | null = null;
  originalSubstituteData: SubstituteDetails | null = null;
  
  // Subscriptions
  private subscriptions = new Subscription();
  
  // Dynamic data
  absenceData: AbsenceRequest = {
    timeOffType: 'Vacation',
    substitutePreference: 'Internal',
    startDate: '2024-12-20T00:00:00.000Z',
    endDate: '2025-01-03T00:00:00.000Z',
    notes: 'Annual vacation time with family. Will be out for a well-deserved break during the winter holidays. All lesson plans have been prepared and shared with the substitute teacher.',
    absenceStatus: 'Pending',
    substituteStatus: 'Filled',
    documents: [
      { id: '1', name: 'VacationRequest.pdf', size: 1200, url: '' },
      { id: '2', name: 'TravelItinerary.pdf', size: 800, url: '' }
    ]
  };

  substituteData: SubstituteDetails = {
    name: 'Dr. Michael Thompson',
    type: 'Internal',
    contactEmail: 'michael.thompson@school.edu',
    contactNumber: '+1 (555) 789-0123',
    notes: 'Experienced mathematics teacher with 15+ years in education. Familiar with current curriculum and teaching methods. Available for the entire absence period.'
  };

  
  // Form options
  timeOffTypes = ['Sick', 'Vacation', 'Personal', 'Maternity', 'Emergency'];
  substitutePreferences = ['Internal', 'External', 'No Preference'];
  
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
    private absenceRequestService: AbsenceRequestService,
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
    
    // Initialize original data for change detection
    this.originalAbsenceData = { ...this.absenceData };
    console.log('Original data initialized:', this.originalAbsenceData);
    
    // Debug: Log current form data values
    console.log('🚀 Form data at ngOnInit:');
    console.log('  timeOffType:', this.absenceData.timeOffType);
    console.log('  startDate:', this.absenceData.startDate);
    console.log('  endDate:', this.absenceData.endDate);
    console.log('  substitutePreference:', this.absenceData.substitutePreference);
    console.log('  notes:', this.absenceData.notes);
    
    // Ensure form components are ready for data binding (iOS fix)
    setTimeout(() => {
      console.log('🔄 Re-triggering change detection for iOS');
      this.checkForChanges();
    }, 100);
    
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

  ngAfterViewInit() {
    // Additional iOS-specific initialization after views are ready
    setTimeout(() => {
      console.log('🍎 iOS AfterViewInit: Ensuring form values are properly set');
      console.log('  Current timeOffType:', this.absenceData.timeOffType);
      console.log('  Current startDate:', this.absenceData.startDate);
      console.log('  Current endDate:', this.absenceData.endDate);
      console.log('  Current substitutePreference:', this.absenceData.substitutePreference);
      
      // Force change detection for iOS
      this.checkForChanges();
    }, 200);
  }
  
  private loadAbsenceDetails() {
    if (!this.requestId) {
      console.error('No request ID provided');
      this.showError('Invalid absence request ID');
      return;
    }

    console.log('Loading absence details for request:', this.requestId);
    
    // Get the actual absence request data
    const dashboardRequest = this.absenceRequestService.getAbsenceRequestById(this.requestId);
    
    if (dashboardRequest) {
      console.log('✅ Found absence request:', dashboardRequest);
      
      // Convert dashboard request to absence data format
      this.absenceData = {
        timeOffType: dashboardRequest.type || 'Vacation',
        substitutePreference: dashboardRequest.substitutePreference || 'Internal',
        startDate: dashboardRequest.startDate || new Date().toISOString(),
        endDate: dashboardRequest.endDate || new Date().toISOString(),
        startDateISO: this.convertToISODate(dashboardRequest.startDate),
        endDateISO: this.convertToISODate(dashboardRequest.endDate),
        notes: dashboardRequest.notes || '',
        absenceStatus: this.mapStatusToAbsenceStatus(dashboardRequest.status),
        substituteStatus: dashboardRequest.substitute === 'Filled' ? 'Filled' : 'Unfilled',
        documents: this.convertAttachmentsToDocuments(dashboardRequest.attachments || [])
      };
      
      // Store original data for change detection
      this.originalAbsenceData = { ...this.absenceData };
      console.log('✅ Absence data populated:', this.absenceData);
      
      // Force change detection for iOS
      setTimeout(() => {
        this.checkForChanges();
      }, 100);
      
    } else {
      console.error('❌ Absence request not found:', this.requestId);
      this.showError('Absence request not found');
    }
  }

  /**
   * Map dashboard status to absence status format
   */
  private mapStatusToAbsenceStatus(status: 'approved' | 'pending' | 'denied' | 'cancelled'): 'Pending' | 'Approved' | 'Denied' | 'Cancelled' {
    switch (status) {
      case 'approved': return 'Approved';
      case 'pending': return 'Pending';
      case 'denied': return 'Denied';
      case 'cancelled': return 'Cancelled';
      default: return 'Pending';
    }
  }

  /**
   * Convert FileAttachment[] to AttachedDocument[] format
   */
  private convertAttachmentsToDocuments(attachments: FileAttachment[]) {
    return attachments.map(attachment => ({
      id: attachment.id,
      name: attachment.name,
      size: this.parseFileSize(attachment.size),
      url: attachment.data || '', // Base64 data or URL
      type: attachment.mimeType || 'application/octet-stream'
    }));
  }

  /**
   * Parse file size string to number (in bytes)
   */
  private parseFileSize(sizeString: string): number {
    const match = sizeString.match(/(\d+\.?\d*)\s*(MB|KB|bytes?)/i);
    if (!match) return 0;
    
    const value = parseFloat(match[1]);
    const unit = match[2].toUpperCase();
    
    switch (unit) {
      case 'MB': return Math.round(value * 1024 * 1024);
      case 'KB': return Math.round(value * 1024);
      default: return Math.round(value);
    }
  }

  /**
   * Convert date string to ISO format for input[type="date"]
   */
  private convertToISODate(dateString?: string): string {
    if (!dateString) return new Date().toISOString().split('T')[0];
    
    // Try to parse the date string (could be in various formats)
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      return new Date().toISOString().split('T')[0];
    }
    
    return date.toISOString().split('T')[0];
  }

  /**
   * Handle date input changes
   */
  onDateChange(type: 'start' | 'end', isoDate: string) {
    console.log(`📅 ${type} date changed to:`, isoDate);
    
    if (type === 'start') {
      this.absenceData.startDate = new Date(isoDate).toISOString();
      this.absenceData.startDateISO = isoDate;
    } else {
      this.absenceData.endDate = new Date(isoDate).toISOString();
      this.absenceData.endDateISO = isoDate;
    }
    
    this.onFieldChange();
  }

  /**
   * Load substitute details if needed
   */
  private loadSubstituteDetailsIfNeeded() {
    if (this.currentView === 'substitute') {
      this.loadSubstituteDetails();
    }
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
    // Navigate to shift details or perform action
  }
  
  onDashboardItemMenu(itemId: number) {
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
    console.log('Contact email clicked:', this.substituteData.contactEmail);
    // Open email app  
    window.location.href = `mailto:${this.substituteData.contactEmail}`;
  }

  onContactNumber() {
    console.log('Contact number clicked:', this.substituteData.contactNumber);
    // Open phone app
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
    console.log('💾 Save changes clicked');
    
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
    
    try {
      const saveData = {
        timeOffType: this.absenceData.timeOffType,
        substitutePreference: this.absenceData.substitutePreference,
        startDate: this.absenceData.startDate,
        endDate: this.absenceData.endDate,
        notes: this.absenceData.notes
      };
      
      console.log('💾 Saving data:', saveData);
      
      // Use the new AbsenceRequestService
      const updatedRequest = this.absenceRequestService.updateAbsenceRequest(this.requestId, saveData);
      
      await loading.dismiss();
      
      if (updatedRequest) {
        // Update the local data with the saved values
        this.absenceData = {
          ...this.absenceData,
          timeOffType: updatedRequest.type,
          substitutePreference: updatedRequest.substitutePreference || this.absenceData.substitutePreference,
          startDate: updatedRequest.startDate || this.absenceData.startDate,
          endDate: updatedRequest.endDate || this.absenceData.endDate,
          notes: updatedRequest.notes || this.absenceData.notes
        };
        
        this.originalAbsenceData = { ...this.absenceData };
        this.hasUnsavedChanges = false;
        
        await this.showSuccess('Changes saved successfully');
        console.log('✅ Absence updated successfully:', updatedRequest);
      } else {
        await this.showError('Failed to save changes');
      }
    } catch (error) {
      await loading.dismiss();
      console.error('❌ Error saving changes:', error);
      await this.showError('Failed to save changes. Please try again.');
    }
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
    console.log('Field changed, checking for changes...');
    console.log('Current absenceData:', this.absenceData);
    console.log('Original absenceData:', this.originalAbsenceData);
    this.hasUnsavedChanges = this.checkForChanges();
    console.log('Has unsaved changes:', this.hasUnsavedChanges);
  }

  // Compare function for ion-select to ensure proper value binding
  compareWith = (o1: any, o2: any) => {
    return o1 === o2;
  }
  
  // Date formatting function to display dates like in Figma
  getFormattedDate(dateString: string): string {
    if (!dateString) return '';
    
    const date = new Date(dateString);
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    
    return `${day}/${month}/${year}`;
  }
  
  // Methods to open the hidden ionic components
  openTimeOffTypeSelect() {
    console.log('🔽 Opening time off type select');
    if (this.timeOffTypeSelect) {
      this.timeOffTypeSelect.open();
    }
  }
  
  openStartDatePicker() {
    console.log('📅 Opening start date picker');
    if (this.startDatePicker) {
      // For ion-datetime, we need to trigger the confirm method
      (this.startDatePicker as any).open();
    }
  }
  
  openEndDatePicker() {
    console.log('📅 Opening end date picker');
    if (this.endDatePicker) {
      // For ion-datetime, we need to trigger the confirm method
      (this.endDatePicker as any).open();
    }
  }
  
  openSubstitutePreferenceSelect() {
    console.log('🔽 Opening substitute preference select');
    if (this.substitutePreferenceSelect) {
      this.substitutePreferenceSelect.open();
    }
  }
  
  openNotesTextarea() {
    console.log('📝 Opening notes textarea');
    if (this.notesTextarea) {
      this.notesTextarea.setFocus();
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