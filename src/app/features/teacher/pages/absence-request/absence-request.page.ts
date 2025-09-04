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


  // Filter state
  activeFilters = ['district', 'sort'];

  constructor(private router: Router) {
    addIcons({ chevronBack, calendarOutline, documentTextOutline, peopleOutline, downloadOutline, optionsOutline, close, chevronForward, personOutline });
  }

  ngOnInit() {
    console.log('Absence Request page loaded');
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


  nextStep() {
    console.log('Next step clicked');
    // Navigate to the second form screen
    this.router.navigate(['/teacher/absence-request-form']);
  }
}
