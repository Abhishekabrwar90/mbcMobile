import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, AlertController, ToastController, NavController } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack, menuOutline, chevronDown, downloadOutline, addOutline, calendarOutline, timeOutline } from 'ionicons/icons';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { AbsenceRequestService } from '../../../../core/services/absence-request.service';
import { AbsenceFormDataService, AbsenceFormPreset } from '../../../../core/services/absence-form-data.service';

interface FileAttachment {
  id: string;
  name: string;
  size: string;
}

@Component({
  selector: 'app-absence-request-form',
  templateUrl: './absence-request-form.page.html',
  styleUrls: ['./absence-request-form.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, HeaderComponent]
})
export class AbsenceRequestFormPage implements OnInit {

  // ViewChild references for input fields
  @ViewChild('startDateInput') startDateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('endDateInput') endDateInput!: ElementRef<HTMLInputElement>;
  @ViewChild('startTimeInput') startTimeInput!: ElementRef<HTMLInputElement>;
  @ViewChild('endTimeInput') endTimeInput!: ElementRef<HTMLInputElement>;

  // Current step tracker
  currentStep = 1;
  totalSteps = 2;

  // Form data
  formData = {
    timeOffType: 'VACATION',
    startDate: '',
    endDate: '',
    startDateISO: '',
    endDateISO: '',
    startTime: '',
    endTime: '',
    position: 'Substitute (Covering for John Clark)',
    classification: 'TEACHER_ELEMENTARY',
    substitutePreference: 'INTERNAL',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.'
  };

  // Job Classification Options
  jobClassificationOptions = [
    { value: 'TEACHER_ELEMENTARY', label: 'Elementary Teacher' },
    { value: 'TEACHER_MIDDLE', label: 'Middle School Teacher' },
    { value: 'TEACHER_HIGH', label: 'High School Teacher' },
    { value: 'TEACHER_SPECIAL_ED', label: 'Special Education Teacher' },
    { value: 'TEACHER_ESL', label: 'ESL Teacher' },
    { value: 'TEACHER_PE', label: 'Physical Education Teacher' },
    { value: 'TEACHER_ART', label: 'Art Teacher' },
    { value: 'TEACHER_MUSIC', label: 'Music Teacher' },
    { value: 'TEACHER_LIBRARIAN', label: 'Teacher Librarian' },
    { value: 'SUBSTITUTE_TEACHER', label: 'Substitute Teacher' },
    { value: 'PRINCIPAL', label: 'Principal' },
    { value: 'VICE_PRINCIPAL', label: 'Vice Principal' },
    { value: 'COUNSELOR', label: 'School Counselor' },
    { value: 'NURSE', label: 'School Nurse' },
    { value: 'SECRETARY', label: 'Administrative Secretary' },
    { value: 'CUSTODIAN', label: 'Custodian' },
    { value: 'MAINTENANCE', label: 'Maintenance Staff' },
    { value: 'FOOD_SERVICE', label: 'Food Service Worker' },
    { value: 'BUS_DRIVER', label: 'Bus Driver' },
    { value: 'PARAPROFESSIONAL', label: 'Paraprofessional/Aide' },
    { value: 'SECURITY', label: 'Security Officer' },
    { value: 'IT_SUPPORT', label: 'IT Support Staff' }
  ];

  // Substitute Preference Options
  substitutePreferenceOptions = [
    { value: 'INTERNAL', label: 'Internal' },
    { value: 'EXTERNAL', label: 'External' }
  ];

  // Date constraints for HTML5 date inputs
  minDateISO = new Date().toISOString().split('T')[0];
  maxDateISO = new Date(new Date().getFullYear() + 1, 11, 31).toISOString().split('T')[0];

  // File attachments
  attachedFiles: FileAttachment[] = [
    { id: '1', name: 'FileNameUpload.pdf', size: '2.5 MB' },
    { id: '2', name: 'FileNameUpload.pdf', size: '1.8 MB' }
  ];

  constructor(
    private router: Router,
    private navController: NavController,
    private absenceRequestService: AbsenceRequestService,
    private alertController: AlertController,
    private toastController: ToastController,
    private absenceFormDataService: AbsenceFormDataService
  ) {
    addIcons({ chevronBack, menuOutline, chevronDown, downloadOutline, addOutline, calendarOutline, timeOutline });
  }

  ngOnInit() {
    console.log('Absence Request Form page loaded');
    console.log('Component initialized successfully');
    console.log('Current step:', this.currentStep);
    console.log('Date constraints - Min:', this.minDateISO, 'Max:', this.maxDateISO);
    
    // Check for preset data from dashboard navigation
    this.applyFormPresets();
  }

  /**
   * Apply form presets if available from dashboard navigation
   */
  private applyFormPresets(): void {
    const preset = this.absenceFormDataService.getAndClearFormPreset();
    
    if (preset) {
      console.log('📋 Applying form preset from dashboard:', preset);
      
      // Apply preset values to form data
      if (preset.timeOffType) {
        this.formData.timeOffType = preset.timeOffType.toUpperCase();
      }
      
      if (preset.startDate) {
        this.formData.startDateISO = new Date(preset.startDate).toISOString().split('T')[0];
        this.formData.startDate = this.formatDateForDisplay(preset.startDate);
      }
      
      if (preset.endDate) {
        this.formData.endDateISO = new Date(preset.endDate).toISOString().split('T')[0];
        this.formData.endDate = this.formatDateForDisplay(preset.endDate);
      }
      
      if (preset.substitutePreference) {
        this.formData.substitutePreference = preset.substitutePreference.toUpperCase();
      }
      
      if (preset.notes) {
        this.formData.notes = preset.notes;
      }
      
      // Show toast to indicate values were pre-populated
      if (preset.fromDashboard) {
        this.showPresetAppliedToast(preset);
      }
      
      console.log('✅ Form preset applied successfully:', this.formData);
    } else {
      console.log('ℹ️ No form preset found, using default values');
    }
  }

  /**
   * Show toast notification that values were pre-populated
   */
  private async showPresetAppliedToast(preset: AbsenceFormPreset): Promise<void> {
    const action = preset.dashboardContext?.action || 'preset';
    let message = '';
    
    switch (action) {
      case 'copy':
        message = '📋 Form pre-filled from copied request';
        break;
      case 'new':
        message = '🎯 Form pre-filled with smart defaults';
        break;
      default:
        message = '✨ Form pre-filled from dashboard';
    }
    
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'top',
      color: 'success'
    });
    
    await toast.present();
  }

  /**
   * Format date for display in the form
   */
  private formatDateForDisplay(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }


  onBack() {
    if (this.currentStep > 1) {
      // Go back to previous step
      this.currentStep--;
      console.log('Going back to step:', this.currentStep);
    } else {
      // Exit the form and go back to dashboard
      console.log('Navigating back to dashboard');
      this.router.navigate(['/teacher/new-common-dashboard']);
    }
  }

  async onSubmit() {
    console.log('📋 onSubmit called - Current step:', this.currentStep, 'Total steps:', this.totalSteps);
    console.log('📋 Form data:', this.formData);
    
    if (this.currentStep < this.totalSteps) {
      // Validate current step before proceeding
      const validationResult = this.validateCurrentStep();
      console.log('📋 Step validation result:', validationResult);
      
      if (!validationResult.isValid) {
        console.log('❌ Validation failed, showing alert');
        await this.showAlert('Missing Information', validationResult.message);
        return;
      }
      
      // Move to next step
      this.currentStep++;
      console.log('📋 Moving to step:', this.currentStep);
    } else {
      // On final step - submit form
      console.log('📋 Final step reached - submitting form...');
      console.log('📋 About to call submitAbsenceRequest');
      
      // Direct submission without validation delays
      await this.submitAbsenceRequest();
    }
  }

  async submitAbsenceRequest() {
    console.log('🚀 submitAbsenceRequest called');
    console.log('🚀 Form data being submitted:', this.formData);
    console.log('🚀 Current router URL:', this.router.url);
    
    try {
      // Add the absence request to the service
      const newRequest = this.absenceRequestService.addAbsenceRequest(this.formData);
      console.log('✅ Absence request submitted successfully:', newRequest);
      
      // IMMEDIATE navigation - no waiting for toast
      console.log('🏠 Navigating to dashboard IMMEDIATELY...');
      
      // Try multiple navigation methods
      try {
        // Method 1: Standard router navigation
        console.log('🔄 Trying Method 1: Standard router.navigate');
        const navigationResult = await this.router.navigate(['/teacher/new-common-dashboard']);
        console.log('🎯 Navigation result:', navigationResult);
        
        if (navigationResult) {
          console.log('✅ Standard navigation successful');
          // Show quick success message after navigation
          const toast = await this.toastController.create({
            message: '✅ Request submitted!',
            duration: 1500,
            position: 'top',
            color: 'success'
          });
          await toast.present();
        } else {
          throw new Error('Navigation returned false');
        }
        
      } catch (navError) {
        console.error('❌ Method 1 failed:', navError);
        
        try {
          // Method 2: Ionic NavController
          console.log('🔄 Trying Method 2: NavController.navigateRoot');
          await this.navController.navigateRoot('/teacher/new-common-dashboard');
          console.log('✅ NavController navigation successful');
          
          // Show success message
          const toast = await this.toastController.create({
            message: '✅ Request submitted!',
            duration: 1500,
            position: 'top',
            color: 'success'
          });
          await toast.present();
          
        } catch (navControllerError) {
          console.error('❌ Method 2 failed:', navControllerError);
          
          // Method 3: Force URL change
          console.log('🔄 Trying Method 3: window.location.href');
          window.location.href = '/teacher/new-common-dashboard';
        }
      }
      
    } catch (error) {
      console.error('❌ Error submitting absence request:', error);
      await this.showAlert('Submission Failed', 'There was an error submitting your absence request. Please try again.');
    }
  }


  onNext() {
    console.log('🔥 onNext() called - button clicked!');
    console.log('🔥 Current step before onSubmit:', this.currentStep);
    this.onSubmit();
  }

  onDownloadFile(file: FileAttachment) {
    console.log('Downloading file:', file.name);
    // Implement file download logic
  }

  onAddAttachment() {
    console.log('Add attachment clicked');
    // Implement file upload logic
  }

  // Header event handlers
  onMenuClick() {
    console.log('Menu clicked');
    // Handle menu click
  }

  onAccountSettingsClick() {
    console.log('Account Settings clicked');
    // Navigate to account settings
  }

  onAppearanceClick() {
    console.log('Appearance clicked');
    // Navigate to appearance settings
  }

  onPrivacySafetyClick() {
    console.log('Privacy and Safety clicked');
    // Navigate to privacy settings
  }

  onNotificationsClick() {
    console.log('Notifications clicked');
    // Navigate to notifications settings
  }


  // Helper method to show alerts
  async showAlert(header: string, message: string) {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK']
    });
    await alert.present();
  }

  // Validation method for current step
  validateCurrentStep(): { isValid: boolean; message: string } {
    if (this.currentStep === 1) {
      return this.validateStep1();
    } else if (this.currentStep === 2) {
      return this.validateStep2();
    }
    return { isValid: true, message: '' };
  }

  // Validate Step 1: Date and Time Selection
  private validateStep1(): { isValid: boolean; message: string } {
    const errors: string[] = [];

    // Check Time Off Type
    if (!this.formData.timeOffType || this.formData.timeOffType.trim() === '') {
      errors.push('Time Off Type');
    }

    // Check Start Date
    if (!this.formData.startDateISO || this.formData.startDateISO.trim() === '') {
      errors.push('Start Date');
    }

    // Check End Date
    if (!this.formData.endDateISO || this.formData.endDateISO.trim() === '') {
      errors.push('End Date');
    }

    // Check Start Time
    if (!this.formData.startTime || this.formData.startTime.trim() === '') {
      errors.push('Start Time');
    }

    // Check End Time
    if (!this.formData.endTime || this.formData.endTime.trim() === '') {
      errors.push('End Time');
    }

    // Validate date logic
    if (this.formData.startDateISO && this.formData.endDateISO) {
      const startDate = new Date(this.formData.startDateISO);
      const endDate = new Date(this.formData.endDateISO);
      
      if (endDate < startDate) {
        errors.push('End Date must be after Start Date');
      }
    }

    // Validate time logic for same day
    if (this.formData.startDateISO && this.formData.endDateISO && 
        this.formData.startTime && this.formData.endTime &&
        this.formData.startDateISO === this.formData.endDateISO) {
      if (this.formData.endTime <= this.formData.startTime) {
        errors.push('End Time must be after Start Time for same day requests');
      }
    }

    if (errors.length > 0) {
      let message = 'Please fill in the following required fields:\n\n';
      message += errors.join('\n');
      return { isValid: false, message };
    }

    return { isValid: true, message: '' };
  }

  // Validate Step 2: Additional Details
  private validateStep2(): { isValid: boolean; message: string } {
    const errors: string[] = [];

    // Position is pre-filled but check if it exists
    if (!this.formData.position || this.formData.position.trim() === '') {
      errors.push('Position');
    }

    // Classification is pre-filled but check if it exists
    if (!this.formData.classification || this.formData.classification.trim() === '') {
      errors.push('Classification');
    }

    // Substitute Preference is pre-filled but check if it exists
    if (!this.formData.substitutePreference || this.formData.substitutePreference.trim() === '') {
      errors.push('Substitute Preference');
    }

    // Notes are optional, no validation needed

    if (errors.length > 0) {
      let message = 'Please fill in the following required fields:\n\n';
      message += errors.join('\n');
      return { isValid: false, message };
    }

    return { isValid: true, message: '' };
  }

  // Check if current step is valid (for UI binding)
  isCurrentStepValid(): boolean {
    return this.validateCurrentStep().isValid;
  }


}
