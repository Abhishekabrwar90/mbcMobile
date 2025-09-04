import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { 
  AbsenceRequest, 
  AbsenceStatistics, 
  TimeOffType, 
  Position, 
  AbsenceFilter,
  AbsenceApproval 
} from '../models/absence.model';

export abstract class AbsenceRepository {
  abstract getAbsences(userId: string, filter?: AbsenceFilter): Observable<AbsenceRequest[]>;
  abstract getAbsenceById(id: string): Observable<AbsenceRequest>;
  abstract createAbsence(absence: AbsenceRequest): Observable<AbsenceRequest>;
  abstract updateAbsence(id: string, absence: AbsenceRequest): Observable<AbsenceRequest>;
  abstract deleteAbsence(id: string): Observable<void>;
  abstract getAbsenceStatistics(userId: string): Observable<AbsenceStatistics>;
  abstract getTimeOffTypes(): Observable<TimeOffType[]>;
  abstract getPositions(): Observable<Position[]>;
  abstract approveAbsence(approval: AbsenceApproval): Observable<AbsenceRequest>;
}

@Injectable()
export class MockAbsenceRepository extends AbsenceRepository {
  private mockAbsences: AbsenceRequest[] = [
    {
      id: '1',
      timeOffType: 'Sick Leave',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-01-16'),
      startTime: '08:00',
      endTime: '16:00',
      position: 'Math Teacher',
      classification: 'Full-time',
      substitutePreference: 'Internal',
      notes: 'Not feeling well, need to rest',
      status: 'Approved',
      submittedBy: '1',
      submittedAt: new Date('2024-01-14T10:30:00'),
      approvedBy: '3',
      approvedAt: new Date('2024-01-14T14:20:00')
    },
    {
      id: '2',
      timeOffType: 'Personal Leave',
      startDate: new Date('2024-02-20'),
      endDate: new Date('2024-02-20'),
      startTime: '08:00',
      endTime: '16:00',
      position: 'Science Teacher',
      classification: 'Full-time',
      substitutePreference: 'External',
      notes: 'Family emergency',
      status: 'Pending',
      submittedBy: '1',
      submittedAt: new Date('2024-02-18T09:15:00')
    },
    {
      id: '3',
      timeOffType: 'Professional Development',
      startDate: new Date('2024-03-10'),
      endDate: new Date('2024-03-12'),
      startTime: '08:00',
      endTime: '16:00',
      position: 'English Teacher',
      classification: 'Full-time',
      substitutePreference: 'Internal',
      notes: 'Attending educational conference',
      status: 'Approved',
      submittedBy: '1',
      submittedAt: new Date('2024-03-05T11:45:00'),
      approvedBy: '3',
      approvedAt: new Date('2024-03-06T10:30:00')
    }
  ];

  private mockTimeOffTypes: TimeOffType[] = [
    { id: '1', name: 'Sick Leave', description: 'Medical or health-related absence', requiresApproval: true, maxDays: 10, isActive: true },
    { id: '2', name: 'Personal Leave', description: 'Personal or family matters', requiresApproval: true, maxDays: 5, isActive: true },
    { id: '3', name: 'Professional Development', description: 'Training or educational activities', requiresApproval: true, maxDays: 15, isActive: true },
    { id: '4', name: 'Vacation', description: 'Annual vacation time', requiresApproval: true, maxDays: 20, isActive: true },
    { id: '5', name: 'Bereavement', description: 'Death of family member', requiresApproval: false, maxDays: 3, isActive: true }
  ];

  private mockPositions: Position[] = [
    { id: '1', title: 'Math Teacher', department: 'Mathematics', classification: 'Full-time', isActive: true },
    { id: '2', title: 'Science Teacher', department: 'Science', classification: 'Full-time', isActive: true },
    { id: '3', title: 'English Teacher', department: 'English', classification: 'Full-time', isActive: true },
    { id: '4', title: 'History Teacher', department: 'Social Studies', classification: 'Full-time', isActive: true },
    { id: '5', title: 'Physical Education Teacher', department: 'Physical Education', classification: 'Full-time', isActive: true }
  ];

  getAbsences(userId: string, filter?: AbsenceFilter): Observable<AbsenceRequest[]> {
    let filteredAbsences = this.mockAbsences.filter(absence => absence.submittedBy === userId);

    if (filter) {
      if (filter.status) {
        filteredAbsences = filteredAbsences.filter(absence => absence.status === filter.status);
      }
      if (filter.dateRange) {
        filteredAbsences = filteredAbsences.filter(absence => 
          absence.startDate >= filter.dateRange!.start && absence.endDate <= filter.dateRange!.end
        );
      }
      if (filter.timeOffType) {
        filteredAbsences = filteredAbsences.filter(absence => absence.timeOffType === filter.timeOffType);
      }
    }

    return of(filteredAbsences).pipe(delay(800));
  }

  getAbsenceById(id: string): Observable<AbsenceRequest> {
    const absence = this.mockAbsences.find(a => a.id === id);
    if (absence) {
      return of(absence).pipe(delay(500));
    }
    return throwError(() => new Error('Absence not found'));
  }

  createAbsence(absence: AbsenceRequest): Observable<AbsenceRequest> {
    const newAbsence: AbsenceRequest = {
      ...absence,
      id: (this.mockAbsences.length + 1).toString(),
      status: 'Pending',
      submittedAt: new Date()
    };
    
    this.mockAbsences.push(newAbsence);
    return of(newAbsence).pipe(delay(1000));
  }

  updateAbsence(id: string, absence: AbsenceRequest): Observable<AbsenceRequest> {
    const index = this.mockAbsences.findIndex(a => a.id === id);
    if (index !== -1) {
      const updatedAbsence = { ...this.mockAbsences[index], ...absence };
      this.mockAbsences[index] = updatedAbsence;
      return of(updatedAbsence).pipe(delay(800));
    }
    return throwError(() => new Error('Absence not found'));
  }

  deleteAbsence(id: string): Observable<void> {
    const index = this.mockAbsences.findIndex(a => a.id === id);
    if (index !== -1) {
      this.mockAbsences.splice(index, 1);
      return of(void 0).pipe(delay(500));
    }
    return throwError(() => new Error('Absence not found'));
  }

  getAbsenceStatistics(userId: string): Observable<AbsenceStatistics> {
    const userAbsences = this.mockAbsences.filter(a => a.submittedBy === userId);
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();

    const monthAbsences = userAbsences.filter(a => 
      a.startDate.getMonth() === thisMonth && a.startDate.getFullYear() === thisYear
    );

    const yearAbsences = userAbsences.filter(a => a.startDate.getFullYear() === thisYear);

    const statistics: AbsenceStatistics = {
      totalAbsences: userAbsences.length,
      availableDays: 20, // Mock data
      approvedAbsences: userAbsences.filter(a => a.status === 'Approved').length,
      pendingAbsences: userAbsences.filter(a => a.status === 'Pending').length,
      deniedAbsences: userAbsences.filter(a => a.status === 'Denied').length,
      cancelledAbsences: userAbsences.filter(a => a.status === 'Cancelled').length,
      thisMonth: {
        total: monthAbsences.length,
        approved: monthAbsences.filter(a => a.status === 'Approved').length,
        pending: monthAbsences.filter(a => a.status === 'Pending').length,
        denied: monthAbsences.filter(a => a.status === 'Denied').length
      },
      thisYear: {
        total: yearAbsences.length,
        approved: yearAbsences.filter(a => a.status === 'Approved').length,
        pending: yearAbsences.filter(a => a.status === 'Pending').length,
        denied: yearAbsences.filter(a => a.status === 'Denied').length
      }
    };

    return of(statistics).pipe(delay(600));
  }

  getTimeOffTypes(): Observable<TimeOffType[]> {
    return of(this.mockTimeOffTypes).pipe(delay(400));
  }

  getPositions(): Observable<Position[]> {
    return of(this.mockPositions).pipe(delay(400));
  }

  approveAbsence(approval: AbsenceApproval): Observable<AbsenceRequest> {
    const absence = this.mockAbsences.find(a => a.id === approval.absenceId);
    if (absence) {
      absence.status = approval.approved ? 'Approved' : 'Denied';
      absence.approvedBy = approval.approvedBy;
      absence.approvedAt = approval.approvedAt;
      if (!approval.approved) {
        absence.denialReason = approval.reason;
      }
      return of(absence).pipe(delay(800));
    }
    return throwError(() => new Error('Absence not found'));
  }
}

@Injectable()
export class ApiAbsenceRepository extends AbsenceRepository {
  constructor() {
    super();
    // TODO: Inject HttpClient when backend is ready
  }

  getAbsences(userId: string, filter?: AbsenceFilter): Observable<AbsenceRequest[]> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  getAbsenceById(id: string): Observable<AbsenceRequest> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  createAbsence(absence: AbsenceRequest): Observable<AbsenceRequest> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  updateAbsence(id: string, absence: AbsenceRequest): Observable<AbsenceRequest> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  deleteAbsence(id: string): Observable<void> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  getAbsenceStatistics(userId: string): Observable<AbsenceStatistics> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  getTimeOffTypes(): Observable<TimeOffType[]> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  getPositions(): Observable<Position[]> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  approveAbsence(approval: AbsenceApproval): Observable<AbsenceRequest> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }
} 