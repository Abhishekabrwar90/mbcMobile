import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface DashboardAbsenceRequest {
  id: string;
  type: string;
  status: 'approved' | 'pending' | 'denied' | 'cancelled';
  leaveDate: string;
  leaveDays: number;
  substitute: string;
  dateCreated?: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  position?: string;
  classification?: string;
  substitutePreference?: string;
  notes?: string;
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  id: string;
  name: string;
  size: string;
  data?: string;
  mimeType?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AbsenceRequestService {
  private absenceRequestsSubject = new BehaviorSubject<DashboardAbsenceRequest[]>([
    {
      id: '1',
      type: 'Vacation',
      status: 'approved',
      leaveDate: '07 Oct, 2024',
      leaveDays: 3,
      substitute: 'Filled',
      dateCreated: '05 Oct, 2024',
      startDate: '07 Oct, 2024',
      endDate: '09 Oct, 2024',
      startTime: '08:00',
      endTime: '16:00',
      position: 'Math Teacher',
      classification: 'Full-time',
      substitutePreference: 'Internal',
      notes: 'Annual vacation time with family'
    },
    {
      id: '2',
      type: 'Maternity',
      status: 'pending',
      leaveDate: '15 Oct, 2024',
      leaveDays: 90,
      substitute: 'None',
      dateCreated: '01 Oct, 2024',
      startDate: '15 Oct, 2024',
      endDate: '15 Jan, 2025',
      startTime: '08:00',
      endTime: '16:00',
      position: 'Science Teacher',
      classification: 'Full-time',
      substitutePreference: 'External',
      notes: 'Maternity leave for newborn care'
    },
    {
      id: '3',
      type: 'Sick',
      status: 'denied',
      leaveDate: '03 Oct, 2024',
      leaveDays: 1,
      substitute: 'Filled',
      dateCreated: '02 Oct, 2024',
      startDate: '03 Oct, 2024',
      endDate: '03 Oct, 2024',
      startTime: '08:00',
      endTime: '16:00',
      position: 'English Teacher',
      classification: 'Full-time',
      substitutePreference: 'Internal',
      notes: 'Feeling unwell, need to rest'
    },
    {
      id: '4',
      type: 'Personal',
      status: 'approved',
      leaveDate: '12 Oct, 2024',
      leaveDays: 2,
      substitute: 'Filled',
      dateCreated: '08 Oct, 2024',
      startDate: '12 Oct, 2024',
      endDate: '13 Oct, 2024',
      startTime: '08:00',
      endTime: '16:00',
      position: 'History Teacher',
      classification: 'Full-time',
      substitutePreference: 'Internal',
      notes: 'Personal family matters requiring attention'
    }
  ]);

  public absenceRequests$ = this.absenceRequestsSubject.asObservable();

  constructor() {}

  /**
   * Get all absence requests
   */
  getAbsenceRequests(): Observable<DashboardAbsenceRequest[]> {
    return this.absenceRequests$;
  }

  /**
   * Get current absence requests array
   */
  getCurrentAbsenceRequests(): DashboardAbsenceRequest[] {
    return this.absenceRequestsSubject.value;
  }

  /**
   * Add a new absence request
   */
  addAbsenceRequest(formData: any): DashboardAbsenceRequest {
    const currentRequests = this.getCurrentAbsenceRequests();
    
    // Calculate leave days
    const startDate = new Date(formData.startDateISO);
    const endDate = new Date(formData.endDateISO);
    const timeDiff = endDate.getTime() - startDate.getTime();
    const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // +1 to include both start and end day

    // Generate a new ID
    const newId = (Math.max(...currentRequests.map(r => parseInt(r.id) || 0)) + 1).toString();

    // Create formatted dates
    const formatDate = (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric' 
      });
    };

    const newRequest: DashboardAbsenceRequest = {
      id: newId,
      type: this.capitalizeFirst(formData.timeOffType || 'Vacation'),
      status: 'pending', // New requests are always pending
      leaveDate: formatDate(formData.startDateISO),
      leaveDays: daysDiff,
      substitute: 'None', // Default for new requests
      dateCreated: formatDate(new Date().toISOString()),
      startDate: formatDate(formData.startDateISO),
      endDate: formatDate(formData.endDateISO),
      startTime: formData.startTime || '08:00',
      endTime: formData.endTime || '16:00',
      position: formData.position || 'Teacher',
      classification: formData.classification || 'Full-time',
      substitutePreference: formData.substitutePreference || 'Internal',
      notes: formData.notes || 'No additional notes provided',
      attachments: formData.attachedFiles || []
    };

    // Add to the beginning of the array (newest first)
    const updatedRequests = [newRequest, ...currentRequests];
    this.absenceRequestsSubject.next(updatedRequests);

    console.log('✅ New absence request added:', newRequest);
    return newRequest;
  }

  /**
   * Delete an absence request
   */
  deleteAbsenceRequest(id: string): boolean {
    const currentRequests = this.getCurrentAbsenceRequests();
    const updatedRequests = currentRequests.filter(request => request.id !== id);
    
    if (updatedRequests.length < currentRequests.length) {
      this.absenceRequestsSubject.next(updatedRequests);
      console.log(`🗑️ Absence request ${id} deleted`);
      return true;
    }
    
    console.warn(`⚠️ Absence request ${id} not found`);
    return false;
  }

  /**
   * Update absence request status
   */
  updateAbsenceRequestStatus(id: string, status: 'approved' | 'pending' | 'denied' | 'cancelled'): boolean {
    const currentRequests = this.getCurrentAbsenceRequests();
    const requestIndex = currentRequests.findIndex(request => request.id === id);
    
    if (requestIndex !== -1) {
      const updatedRequests = [...currentRequests];
      updatedRequests[requestIndex] = { ...updatedRequests[requestIndex], status };
      this.absenceRequestsSubject.next(updatedRequests);
      console.log(`📝 Absence request ${id} status updated to ${status}`);
      return true;
    }
    
    console.warn(`⚠️ Absence request ${id} not found for status update`);
    return false;
  }

  /**
   * Update an existing absence request with new data
   */
  updateAbsenceRequest(id: string, updatedData: any): DashboardAbsenceRequest | null {
    const currentRequests = this.getCurrentAbsenceRequests();
    const requestIndex = currentRequests.findIndex(request => request.id === id);
    
    if (requestIndex !== -1) {
      // Convert form data to dashboard request format
      const updatedRequest: DashboardAbsenceRequest = {
        ...currentRequests[requestIndex], // Keep existing data
        type: updatedData.timeOffType || currentRequests[requestIndex].type,
        startDate: updatedData.startDate || currentRequests[requestIndex].startDate,
        endDate: updatedData.endDate || currentRequests[requestIndex].endDate,
        substitutePreference: updatedData.substitutePreference || currentRequests[requestIndex].substitutePreference,
        notes: updatedData.notes || currentRequests[requestIndex].notes,
        leaveDate: updatedData.startDate || currentRequests[requestIndex].leaveDate, // Update display date
        // Calculate leave days if dates changed
        leaveDays: this.calculateLeaveDays(updatedData.startDate, updatedData.endDate) || currentRequests[requestIndex].leaveDays
      };

      const updatedRequests = [...currentRequests];
      updatedRequests[requestIndex] = updatedRequest;
      this.absenceRequestsSubject.next(updatedRequests);
      
      console.log('✅ Absence request updated successfully:', updatedRequest);
      return updatedRequest;
    }
    
    console.error(`❌ Request with id ${id} not found for update`);
    return null;
  }

  /**
   * Calculate number of leave days between two dates
   */
  private calculateLeaveDays(startDate?: string, endDate?: string): number {
    if (!startDate || !endDate) return 1;
    
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1; // Include both start and end days
      return diffDays;
    } catch (error) {
      console.error('Error calculating leave days:', error);
      return 1;
    }
  }

  /**
   * Get absence request by ID
   */
  getAbsenceRequestById(id: string): DashboardAbsenceRequest | undefined {
    return this.getCurrentAbsenceRequests().find(request => request.id === id);
  }

  /**
   * Helper method to capitalize first letter
   */
  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Get dashboard statistics
   */
  getDashboardStats() {
    const requests = this.getCurrentAbsenceRequests();
    const approved = requests.filter(r => r.status === 'approved').length;
    const pending = requests.filter(r => r.status === 'pending').length;
    const denied = requests.filter(r => r.status === 'denied').length;
    
    return {
      available: Math.max(20 - approved, 0), // Assuming 20 total days available
      approved,
      pending,
      denied
    };
  }
}






