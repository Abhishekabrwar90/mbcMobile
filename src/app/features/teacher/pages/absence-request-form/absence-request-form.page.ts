import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack, calendarOutline, menuOutline, chevronDown, downloadOutline, addOutline } from 'ionicons/icons';
import { HeaderComponent } from '../../../../shared/components/header/header.component';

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

  // File attachments
  attachedFiles: FileAttachment[] = [
    { id: '1', name: 'FileNameUpload.pdf', size: '2.5 MB' },
    { id: '2', name: 'FileNameUpload.pdf', size: '1.8 MB' }
  ];

  constructor(private router: Router) {
    addIcons({ chevronBack, calendarOutline, menuOutline, chevronDown, downloadOutline, addOutline });
  }

  ngOnInit() {
    console.log('Absence Request Form page loaded');
  }

  onBack() {
    if (this.currentStep > 1) {
      // Go back to previous step
      this.currentStep--;
      console.log('Going back to step:', this.currentStep);
    } else {
      // Exit the form and go back to Available Shifts page
      console.log('Navigating back to absence-request page');
      this.router.navigate(['/teacher/absence-request']);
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
}
