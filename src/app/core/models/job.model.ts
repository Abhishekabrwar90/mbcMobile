export interface Job {
  id: string;
  title: string;
  description: string;
  school: string;
  department: string;
  position: string;
  classification: string;
  date: Date;
  startTime: string;
  endTime: string;
  hourlyRate: number;
  status: 'Available' | 'Assigned' | 'Completed' | 'Cancelled';
  substituteId?: string;
  teacherId: string;
  absenceId: string;
  requirements: string[];
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
  };
  contactPerson: {
    name: string;
    phone: string;
    email: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface JobApplication {
  id: string;
  jobId: string;
  substituteId: string;
  status: 'Applied' | 'Accepted' | 'Declined' | 'Withdrawn';
  appliedAt: Date;
  respondedAt?: Date;
  notes?: string;
}

export interface JobFilter {
  dateRange?: {
    start: Date;
    end: Date;
  };
  status?: 'Available' | 'Assigned' | 'Completed' | 'Cancelled';
  school?: string;
  department?: string;
  position?: string;
  location?: string;
}

export interface JobStatistics {
  totalJobs: number;
  availableJobs: number;
  assignedJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  totalEarnings: number;
  thisMonth: {
    total: number;
    completed: number;
    earnings: number;
  };
  thisYear: {
    total: number;
    completed: number;
    earnings: number;
  };
} 