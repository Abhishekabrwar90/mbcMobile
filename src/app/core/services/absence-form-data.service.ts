import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { DashboardAbsenceRequest } from './absence-request.service';

export interface AbsenceFormPreset {
  timeOffType?: string;
  startDate?: string;
  endDate?: string;
  substitutePreference?: string;
  notes?: string;
  fromDashboard?: boolean;
  dashboardContext?: {
    requestId?: string;
    action?: 'new' | 'edit' | 'copy';
  };
}

@Injectable({
  providedIn: 'root'
})
export class AbsenceFormDataService {
  private formPresetSubject = new BehaviorSubject<AbsenceFormPreset | null>(null);
  public formPreset$ = this.formPresetSubject.asObservable();

  constructor() {}

  /**
   * Set preset form data for the absence request form
   */
  setFormPreset(preset: AbsenceFormPreset): void {
    console.log('🎯 Setting form preset:', preset);
    this.formPresetSubject.next(preset);
  }

  /**
   * Get current form preset and clear it
   */
  getAndClearFormPreset(): AbsenceFormPreset | null {
    const currentPreset = this.formPresetSubject.value;
    console.log('📥 Getting and clearing form preset:', currentPreset);
    
    // Clear the preset after consumption
    this.formPresetSubject.next(null);
    
    return currentPreset;
  }

  /**
   * Clear form preset without consuming
   */
  clearFormPreset(): void {
    console.log('🧹 Clearing form preset');
    this.formPresetSubject.next(null);
  }

  /**
   * Create preset from existing absence request (for copying/editing)
   */
  createPresetFromAbsenceRequest(request: any): AbsenceFormPreset {
    return {
      timeOffType: request.timeOffType || request.type,
      startDate: request.startDate,
      endDate: request.endDate,
      substitutePreference: request.substitutePreference || 'Internal',
      notes: request.notes,
      fromDashboard: true,
      dashboardContext: {
        requestId: request.id,
        action: 'copy'
      }
    };
  }

  /**
   * Create smart defaults based on user preferences or recent requests
   */
  createSmartDefaults(userPreferences?: any): AbsenceFormPreset {
    // Get tomorrow as default start date
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // End date same as start date for single day by default
    const endDate = new Date(tomorrow);
    
    return {
      timeOffType: userPreferences?.defaultTimeOffType || 'Vacation',
      startDate: tomorrow.toISOString(),
      endDate: endDate.toISOString(),
      substitutePreference: userPreferences?.defaultSubstitutePreference || 'Internal',
      notes: '',
      fromDashboard: true,
      dashboardContext: {
        action: 'new'
      }
    };
  }

  /**
   * Create preset for specific time off type
   */
  createPresetForType(timeOffType: string): AbsenceFormPreset {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const endDate = new Date(tomorrow);
    
    // Adjust defaults based on type
    let defaultNotes = '';
    let defaultDuration = 1; // days
    
    switch (timeOffType.toLowerCase()) {
      case 'sick':
        defaultNotes = 'Not feeling well, need time to recover';
        defaultDuration = 1;
        break;
      case 'vacation':
        defaultNotes = 'Vacation time for rest and relaxation';
        defaultDuration = 5; // typical week
        break;
      case 'personal':
        defaultNotes = 'Personal matters requiring attention';
        defaultDuration = 1;
        break;
      case 'maternity':
        defaultNotes = 'Maternity leave for childcare';
        defaultDuration = 90; // typical maternity leave
        break;
      case 'emergency':
        defaultNotes = 'Emergency situation requiring immediate attention';
        defaultDuration = 1;
        break;
      default:
        defaultNotes = '';
        defaultDuration = 1;
    }
    
    // Set end date based on default duration
    endDate.setDate(endDate.getDate() + defaultDuration - 1);
    
    return {
      timeOffType: timeOffType,
      startDate: tomorrow.toISOString(),
      endDate: endDate.toISOString(),
      substitutePreference: 'Internal',
      notes: defaultNotes,
      fromDashboard: true,
      dashboardContext: {
        action: 'new'
      }
    };
  }

  /**
   * Create preset for editing an existing absence request
   */
  createPresetForEditing(request: DashboardAbsenceRequest): AbsenceFormPreset {
    console.log('✏️ Creating preset for editing absence request:', request);
    
    return {
      timeOffType: request.type || '',
      startDate: request.startDate || '',
      endDate: request.endDate || '',
      substitutePreference: request.substitutePreference || '',
      notes: request.notes || '',
      fromDashboard: true,
      dashboardContext: {
        requestId: request.id,
        action: 'edit'
      }
    };
  }
}
