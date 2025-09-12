import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { catchError, map, delay } from 'rxjs/operators';

export interface AbsenceRequest {
  id?: string;
  timeOffType: string;
  substitutePreference: string;
  startDate: string;
  endDate: string;
  startDateISO?: string;
  endDateISO?: string;
  notes: string;
  absenceStatus: 'Pending' | 'Approved' | 'Denied' | 'Cancelled';
  substituteStatus: 'Filled' | 'Unfilled' | 'Not Required';
  documents: AttachedDocument[];
  createdDate?: string;
  lastModified?: string;
}

export interface AttachedDocument {
  id: string;
  name: string;
  url?: string;
  size?: number;
  type?: string;
}

export interface SubstituteDetails {
  id?: string;
  name: string;
  type: 'Internal' | 'External';
  contactEmail: string;
  contactNumber: string;
  notes: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  errors?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class AbsenceService {
  private baseUrl = 'https://api.yourschoolsystem.com/api/v1'; // Replace with your actual API URL
  private loadingSubject = new BehaviorSubject<boolean>(false);
  
  public loading$ = this.loadingSubject.asObservable();

  constructor(private http: HttpClient) { }

  private getHttpOptions() {
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.getAuthToken()}` // Implement your auth token logic
      })
    };
  }

  private getAuthToken(): string {
    // Implement your authentication token retrieval logic
    return localStorage.getItem('authToken') || '';
  }

  private setLoading(loading: boolean) {
    this.loadingSubject.next(loading);
  }

  /**
   * Get absence request details by ID
   */
  getAbsenceRequest(id: string): Observable<ApiResponse<AbsenceRequest>> {
    this.setLoading(true);
    
    // For demo purposes, returning mock data. Replace with actual API call:
    // return this.http.get<ApiResponse<AbsenceRequest>>(`${this.baseUrl}/absence-requests/${id}`, this.getHttpOptions())
    
    // Mock data that corresponds to the dashboard absence requests
    const mockDataMap: { [key: string]: AbsenceRequest } = {
      '1': {
        id: '1',
        timeOffType: 'VACATION',
        substitutePreference: 'INTERNAL',
        startDate: '07/10/2024',
        endDate: '09/10/2024',
        notes: 'Annual vacation time with family. Will be out for a well-deserved break.',
        absenceStatus: 'Approved',
        substituteStatus: 'Filled',
        documents: [
          { id: 'doc1-1', name: 'VacationRequest.pdf' },
          { id: 'doc1-2', name: 'TravelItinerary.pdf' }
        ],
        createdDate: '05/10/2024',
        lastModified: '06/10/2024'
      },
      '2': {
        id: '2',
        timeOffType: 'MATERNITY',
        substitutePreference: 'EXTERNAL',
        startDate: '15/10/2024',
        endDate: '15/01/2025',
        notes: 'Maternity leave for newborn care. Long-term substitute required.',
        absenceStatus: 'Pending',
        substituteStatus: 'Unfilled',
        documents: [
          { id: 'doc2-1', name: 'MaternityLeaveForm.pdf' },
          { id: 'doc2-2', name: 'DoctorNote.pdf' }
        ],
        createdDate: '01/10/2024',
        lastModified: '02/10/2024'
      },
      '3': {
        id: '3',
        timeOffType: 'SICK',
        substitutePreference: 'INTERNAL',
        startDate: '03/10/2024',
        endDate: '03/10/2024',
        notes: 'Feeling unwell, need to rest and recover. Single day absence.',
        absenceStatus: 'Denied',
        substituteStatus: 'Not Required',
        documents: [
          { id: 'doc3-1', name: 'SickLeaveNote.pdf' }
        ],
        createdDate: '02/10/2024',
        lastModified: '02/10/2024'
      },
      '4': {
        id: '4',
        timeOffType: 'PERSONAL',
        substitutePreference: 'INTERNAL',
        startDate: '12/10/2024',
        endDate: '13/10/2024',
        notes: 'Personal family matters requiring attention. Two-day absence.',
        absenceStatus: 'Approved',
        substituteStatus: 'Filled',
        documents: [
          { id: 'doc4-1', name: 'PersonalLeaveRequest.pdf' }
        ],
        createdDate: '08/10/2024',
        lastModified: '09/10/2024'
      }
    };
    
    const mockData = mockDataMap[id] || {
      id: id,
      timeOffType: 'SICK',
      substitutePreference: 'INTERNAL',
      startDate: '16/10/2024',
      endDate: '31/10/2024',
      notes: 'Default absence request details.',
      absenceStatus: 'Pending',
      substituteStatus: 'Filled',
      documents: [
        { id: '1', name: 'FileNameUpload.pdf' },
        { id: '2', name: 'FileNameUpload.pdf' }
      ],
      createdDate: '15/10/2024',
      lastModified: '15/10/2024'
    };

    return of({
      success: true,
      data: mockData,
      message: 'Absence request retrieved successfully'
    }).pipe(
      delay(1000), // Simulate network delay
      catchError(this.handleError),
      map(response => {
        this.setLoading(false);
        return response;
      })
    );
  }

  /**
   * Update absence request
   */
  updateAbsenceRequest(id: string, absenceData: Partial<AbsenceRequest>): Observable<ApiResponse<AbsenceRequest>> {
    this.setLoading(true);
    
    // For demo purposes, returning success. Replace with actual API call:
    // return this.http.put<ApiResponse<AbsenceRequest>>(`${this.baseUrl}/absence-requests/${id}`, absenceData, this.getHttpOptions())
    
    const updatedData: AbsenceRequest = {
      ...absenceData,
      id: id,
      lastModified: new Date().toLocaleDateString('en-GB')
    } as AbsenceRequest;

    return of({
      success: true,
      data: updatedData,
      message: 'Absence request updated successfully'
    }).pipe(
      delay(1500), // Simulate network delay
      catchError(this.handleError),
      map(response => {
        this.setLoading(false);
        return response;
      })
    );
  }

  /**
   * Cancel absence request
   */
  cancelAbsenceRequest(id: string, reason?: string): Observable<ApiResponse<AbsenceRequest>> {
    this.setLoading(true);
    
    const cancelData = {
      absenceStatus: 'Cancelled' as const,
      cancellationReason: reason,
      cancelledDate: new Date().toISOString()
    };
    
    // For demo purposes, returning success. Replace with actual API call:
    // return this.http.put<ApiResponse<AbsenceRequest>>(`${this.baseUrl}/absence-requests/${id}/cancel`, cancelData, this.getHttpOptions())
    
    return of({
      success: true,
      data: {
        id: id,
        timeOffType: 'SICK',
        substitutePreference: 'INTERNAL',
        startDate: '16/10/2024',
        endDate: '31/10/2024',
        notes: 'Cancelled by user',
        absenceStatus: 'Cancelled',
        substituteStatus: 'Not Required',
        documents: []
      } as AbsenceRequest,
      message: 'Absence request cancelled successfully'
    }).pipe(
      delay(1200), // Simulate network delay
      catchError(this.handleError),
      map(response => {
        this.setLoading(false);
        return response;
      })
    );
  }

  /**
   * Get substitute details for absence request
   */
  getSubstituteDetails(absenceId: string): Observable<ApiResponse<SubstituteDetails>> {
    this.setLoading(true);
    
    // For demo purposes, returning mock data. Replace with actual API call:
    const mockSubstituteMap: { [key: string]: SubstituteDetails } = {
      '1': {
        id: 'sub-001',
        name: 'Sarah Martinez',
        type: 'Internal',
        contactEmail: 'sarah.martinez@school.edu',
        contactNumber: '(555) 123-4567',
        notes: 'Experienced math teacher, excellent with vacation coverage.'
      },
      '2': {
        id: 'sub-002',
        name: 'Michael Thompson',
        type: 'External',
        contactEmail: 'michael.thompson@substaffing.com',
        contactNumber: '(555) 234-5678',
        notes: 'Long-term substitute specialist, perfect for maternity leave coverage.'
      },
      '3': {
        id: 'sub-003',
        name: 'No Substitute Assigned',
        type: 'Internal',
        contactEmail: 'coverage@school.edu',
        contactNumber: '(555) 345-6789',
        notes: 'Request was denied, no substitute assignment made.'
      },
      '4': {
        id: 'sub-004',
        name: 'Jennifer Lopez',
        type: 'Internal',
        contactEmail: 'jennifer.lopez@school.edu',
        contactNumber: '(555) 456-7890',
        notes: 'History department substitute, reliable for personal leave coverage.'
      }
    };
    
    const mockSubstitute = mockSubstituteMap[absenceId] || {
      id: 'sub-default',
      name: 'Kelly Jones',
      type: 'External',
      contactEmail: 'kelly.jones@testemail.com',
      contactNumber: '(303) 646 6321',
      notes: 'Default substitute assignment details.'
    };

    return of({
      success: true,
      data: mockSubstitute,
      message: 'Substitute details retrieved successfully'
    }).pipe(
      delay(800),
      catchError(this.handleError),
      map(response => {
        this.setLoading(false);
        return response;
      })
    );
  }

  /**
   * Download document
   */
  downloadDocument(documentId: string): Observable<Blob> {
    this.setLoading(true);
    
    // For demo purposes, return mock blob. Replace with actual API call:
    // return this.http.get(`${this.baseUrl}/documents/${documentId}/download`, { 
    //   responseType: 'blob',
    //   ...this.getHttpOptions() 
    // })
    
    const mockBlob = new Blob(['Mock file content'], { type: 'application/pdf' });
    
    return of(mockBlob).pipe(
      delay(500),
      catchError(this.handleError),
      map(blob => {
        this.setLoading(false);
        return blob;
      })
    );
  }

  private handleError = (error: any) => {
    this.setLoading(false);
    console.error('AbsenceService Error:', error);
    
    let errorMessage = 'An unexpected error occurred';
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return throwError(() => ({
      success: false,
      message: errorMessage,
      errors: [errorMessage]
    }));
  };
}
