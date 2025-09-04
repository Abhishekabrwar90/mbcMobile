import { Component, Input, Output, EventEmitter } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

interface AbsenceData {
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  pendingRequests: number;
  type: 'vacation' | 'sick' | 'personal' | 'other';
}

@Component({
  selector: 'app-absence-dashboard',
  templateUrl: './absence-dashboard.component.html',
  styleUrls: ['./absence-dashboard.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class AbsenceDashboardComponent {
  @Input() absenceData: AbsenceData = {
    totalDays: 25,
    usedDays: 8,
    remainingDays: 17,
    pendingRequests: 2,
    type: 'vacation'
  };

  @Input() title: string = 'Absence Dashboard';
  @Input() showInvertedArrow: boolean = true;
  @Input() isExpanded: boolean = true;
  @Output() toggleExpanded = new EventEmitter<void>();

  constructor() {}

  onToggleExpanded(): void {
    this.toggleExpanded.emit();
  }

  getProgressPercentage(): number {
    return (this.absenceData.usedDays / this.absenceData.totalDays) * 100;
  }

  getRemainingPercentage(): number {
    return (this.absenceData.remainingDays / this.absenceData.totalDays) * 100;
  }

  getTypeColor(): string {
    switch (this.absenceData.type) {
      case 'vacation':
        return 'success';
      case 'sick':
        return 'warning';
      case 'personal':
        return 'primary';
      case 'other':
        return 'medium';
      default:
        return 'primary';
    }
  }

  getTypeIcon(): string {
    switch (this.absenceData.type) {
      case 'vacation':
        return 'beach';
      case 'sick':
        return 'medical';
      case 'personal':
        return 'person';
      case 'other':
        return 'calendar';
      default:
        return 'calendar';
    }
  }
}
