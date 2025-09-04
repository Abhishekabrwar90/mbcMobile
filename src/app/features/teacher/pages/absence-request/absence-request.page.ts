import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { chevronBack, calendarOutline, documentTextOutline, peopleOutline, downloadOutline, optionsOutline, close, chevronForward, personOutline } from 'ionicons/icons';

interface FileAttachment {
  id: string;
  name: string;
  size: string;
}

@Component({
  selector: 'app-absence-request',
  templateUrl: './absence-request.page.html',
  styleUrls: ['./absence-request.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule]
})
export class AbsenceRequestPage implements OnInit {

  // Form data
  formData = {
    timeOffType: 'Vacation',
    startDate: '16/10/2024',
    endDate: '31/10/2024',
    startTime: '8:00 AM',
    endTime: '16:00 PM'
  };

  // Available shifts data
  availableShifts = [
    {
      id: '1',
      type: 'Vacation',
      leaveDate: 'Leave Date: 07 Oct, 2024',
      contactName: 'Jensen, James (Posted: 07 Oct, 2024)',
      status: 'available'
    },
    {
      id: '2',
      type: 'Vacation',
      leaveDate: 'Leave Date: 07 Oct, 2024',
      contactName: 'Pine, Sarah (Posted: 07 Oct, 2024)',
      status: 'available'
    },
    {
      id: '3',
      type: 'Maternity',
      leaveDate: 'Leave Date: 07 Oct, 2024',
      contactName: 'Peters, Eric (Posted: 07 Oct, 2024)',
      status: 'available'
    },
    {
      id: '4',
      type: 'Sick',
      leaveDate: 'Leave Date: 07 Oct, 2024',
      contactName: 'Smith, Geraldine (Posted: 07 Oct, 2024)',
      status: 'available'
    },
    {
      id: '5',
      type: 'Sick',
      leaveDate: 'Leave Date: 07 Oct, 2024',
      contactName: 'Collier, Elle (Posted: 07 Oct, 2024)',
      status: 'available'
    }
  ];

  // Form modal state
  showFormModal = false;

  // Filter state
  activeFilters = ['district', 'sort'];

  constructor(private router: Router) {
    addIcons({ chevronBack, calendarOutline, documentTextOutline, peopleOutline, downloadOutline, optionsOutline, close, chevronForward, personOutline });
  }

  ngOnInit() {
    console.log('Absence Request page loaded');
    // Auto-show the form modal when page loads
    this.showFormModal = true;
  }

  onBack() {
    this.router.navigate(['/teacher/new-common-dashboard']);
  }

  toggleFilter() {
    console.log('Filter button clicked');
    // Handle filter toggle logic
  }

  hasActiveFilters(): boolean {
    return this.activeFilters.length > 0;
  }

  removeFilter(filterType: string) {
    console.log('Remove filter:', filterType);
    this.activeFilters = this.activeFilters.filter(f => f !== filterType);
  }

  selectShift(shift: any) {
    console.log('Shift selected:', shift);
    // Handle shift selection
  }

  createAbsenceRequest() {
    console.log('Create absence request clicked');
    this.showFormModal = true;
  }

  closeFormModal() {
    console.log('Close form modal');
    this.showFormModal = false;
  }

  cancelForm() {
    console.log('Cancel form');
    this.showFormModal = false;
  }

  nextStep() {
    console.log('Next step clicked');
    // Navigate to the second form screen
    this.router.navigate(['/teacher/absence-request-form']);
  }
}
