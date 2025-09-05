import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack, calendarOutline, menuOutline, chevronDown, downloadOutline, addOutline } from 'ionicons/icons';
import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { DatePickerModalComponent } from '../../../../shared/components/date-picker-modal/date-picker-modal.component';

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

  // Current step tracker
  currentStep = 1;
  totalSteps = 2;

  // Form data
  formData = {
    timeOffType: 'VACATION',
    startDate: '16/10/2024',
    endDate: '31/10/2024',
    startTime: '8:00 AM',
    endTime: '16:00 PM',
    position: 'Substitute (Covering for John Clark)',
    classification: 'Classification 1',
    substitutePreference: 'Internal',
    notes: 'Eos et earum maxime at nisi voluptatibus quis incidunt.'
  };

  // Date picker modal states
  // Date constraints for ion-datetime
  minDate = new Date().toISOString();
  maxDate = new Date(new Date().getFullYear() + 1, 11, 31).toISOString();

  // File attachments
  attachedFiles: FileAttachment[] = [
    { id: '1', name: 'FileNameUpload.pdf', size: '2.5 MB' },
    { id: '2', name: 'FileNameUpload.pdf', size: '1.8 MB' }
  ];

  constructor(private router: Router, private modalController: ModalController) {
    addIcons({ chevronBack, calendarOutline, menuOutline, chevronDown, downloadOutline, addOutline });
  }

  ngOnInit() {
    console.log('Absence Request Form page loaded');
    console.log('Component initialized successfully');
    console.log('Current step:', this.currentStep);
    console.log('Date constraints - Min:', this.minDate, 'Max:', this.maxDate);
  }

  private parseDate(dateString: string): Date {
    // Parse date in DD/MM/YYYY format
    const parts = dateString.split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
    }
    return new Date();
  }

  private formatDate(date: Date): string {
    // Format date as DD/MM/YYYY
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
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

  onSubmit() {
    if (this.currentStep < this.totalSteps) {
      // Move to next step
      this.currentStep++;
      console.log('Moving to step:', this.currentStep);
    } else {
      // Submit the form
      console.log('Submitting absence request:', this.formData);
      // Here you would typically submit the form data to an API
      // For now, just navigate back to dashboard
      this.router.navigate(['/teacher/new-common-dashboard']);
    }
  }

  onNext() {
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

  // Test method to verify ModalController works - opens date picker
  async testModal() {
    console.log('=== TEST MODAL CLICKED - Opening Date Picker ===');
    
    try {
      const modal = await this.modalController.create({
        component: DatePickerModalComponent,
        componentProps: {
          selectedDate: this.formData.startDate,
          title: 'Test Date Picker',
          minDate: this.minDate,
          maxDate: this.maxDate
        }
      });
      
      console.log('Test modal created successfully');
      
      modal.onDidDismiss().then((result) => {
        console.log('Test modal dismissed with result:', result);
        if (result.data) {
          const selectedDate = this.formatDate(result.data);
          console.log('Date selected from test modal:', selectedDate);
          // Update the start date with the selected date
          this.formData.startDate = selectedDate;
        }
      });
      
      console.log('About to present test modal...');
      await modal.present();
      console.log('Test modal presented successfully');
      
    } catch (error) {
      console.error('Error creating/presenting test modal:', error);
      alert('Error opening date picker: ' + (error as Error).message);
    }
  }

  // Date picker handlers using ModalController with ion-datetime
  async openStartDatePicker() {
    console.log('=== CLICK DETECTED: Opening start date picker ===');
    console.log('Current start date:', this.formData.startDate);
    console.log('Min date:', this.minDate);
    console.log('Max date:', this.maxDate);
    
    try {
      const modal = await this.modalController.create({
        component: DatePickerModalComponent,
        componentProps: {
          selectedDate: this.formData.startDate,
          title: 'Select Start Date',
          minDate: this.minDate,
          maxDate: this.maxDate
        }
      });
      
      console.log('Modal created successfully');
      
      modal.onDidDismiss().then((result) => {
        console.log('Modal dismissed with result:', result);
        if (result.data) {
          this.formData.startDate = this.formatDate(result.data);
          console.log('Start date selected:', this.formData.startDate);
        }
      });
      
      console.log('About to present modal...');
      await modal.present();
      console.log('Modal presented successfully');
      
    } catch (error) {
      console.error('Error creating/presenting modal:', error);
    }
  }

  async openEndDatePicker() {
    console.log('Opening end date picker');
    
    const modal = await this.modalController.create({
      component: DatePickerModalComponent,
      componentProps: {
        selectedDate: this.formData.endDate,
        title: 'Select End Date',
        minDate: this.minDate,
        maxDate: this.maxDate
      }
    });
    
    modal.onDidDismiss().then((result) => {
      if (result.data) {
        this.formData.endDate = this.formatDate(result.data);
        console.log('End date selected:', this.formData.endDate);
      }
    });
    
    await modal.present();
  }


}
