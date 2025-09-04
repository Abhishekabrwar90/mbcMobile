export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface ContactInfo {
  phone: string;
  email: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
}

export interface WorkInfo {
  position: string;
  classification: string;
  startDate: Date;
  certifications: string[];
  specializations: string[];
}

export interface TeacherProfile {
  name: { first: string; last: string; };
  address: Address;
  contactInfo: ContactInfo;
  workInfo: WorkInfo;
  department: string;
  totalAbsences: number;
  availableDays: number;
  approvedAbsences: number;
  pendingAbsences: number;
  deniedAbsences: number;
}

export interface SubstituteProfile {
  name: { first: string; last: string; };
  address: Address;
  contactInfo: ContactInfo;
  workInfo: WorkInfo;
  totalJobs: number;
  completedJobs: number;
  rating: number;
  availability: AvailabilityStatus[];
  preferences: {
    gradeLevels: string[];
    subjects: string[];
    locations: string[];
    maxDistance: number;
  };
}

export interface ManagerProfile {
  name: { first: string; last: string; };
  address: Address;
  contactInfo: ContactInfo;
  workInfo: WorkInfo;
  managedDepartments: string[];
  totalApprovals: number;
  pendingApprovals: number;
}

export interface AvailabilityStatus {
  date: Date;
  status: 'Available' | 'Partial' | 'Unavailable';
  startTime?: string;
  endTime?: string;
  notes?: string;
}

export interface User {
  id: string;
  email: string;
  username: string;
  role: 'Teacher' | 'Substitute' | 'Manager';
  profileData: TeacherProfile | SubstituteProfile | ManagerProfile;
  isActive: boolean;
  lastLogin: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  role: 'Teacher' | 'Substitute' | 'Manager';
  token: string;
  refreshToken: string;
  expiresAt: Date;
}

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  otp: string;
  newPassword: string;
  confirmPassword: string;
}

export interface BiometricAuthRequest {
  biometricType: 'Face ID' | 'Touch ID' | 'Fingerprint';
} 