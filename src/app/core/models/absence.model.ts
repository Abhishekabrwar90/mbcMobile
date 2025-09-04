export interface AbsenceRequest {
  id?: string;
  timeOffType: string;
  startDate: Date;
  endDate: Date;
  startTime: string;
  endTime: string;
  position: string;
  classification: string;
  substitutePreference: 'Internal' | 'External';
  notes?: string;
  attachedDocuments?: File[];
  status: 'Pending' | 'Approved' | 'Denied' | 'Cancelled';
  submittedBy: string;
  submittedAt: Date;
  approvedBy?: string;
  approvedAt?: Date;
  denialReason?: string;
}

export interface AbsenceStatistics {
  totalAbsences: number;
  availableDays: number;
  approvedAbsences: number;
  pendingAbsences: number;
  deniedAbsences: number;
  cancelledAbsences: number;
  thisMonth: {
    total: number;
    approved: number;
    pending: number;
    denied: number;
  };
  thisYear: {
    total: number;
    approved: number;
    pending: number;
    denied: number;
  };
}

export interface TimeOffType {
  id: string;
  name: string;
  description: string;
  requiresApproval: boolean;
  maxDays: number;
  isActive: boolean;
}

export interface Position {
  id: string;
  title: string;
  department: string;
  classification: string;
  isActive: boolean;
}

export interface AbsenceFilter {
  status?: 'Pending' | 'Approved' | 'Denied' | 'Cancelled';
  dateRange?: {
    start: Date;
    end: Date;
  };
  timeOffType?: string;
  submittedBy?: string;
}

export interface AbsenceApproval {
  absenceId: string;
  approved: boolean;
  reason?: string;
  approvedBy: string;
  approvedAt: Date;
} 