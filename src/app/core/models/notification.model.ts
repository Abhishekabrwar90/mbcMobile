export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'Info' | 'Success' | 'Warning' | 'Error';
  category: 'Absence' | 'Job' | 'Approval' | 'System' | 'General';
  userId: string;
  isRead: boolean;
  isPushSent: boolean;
  data?: any;
  createdAt: Date;
  readAt?: Date;
}

export interface NotificationSettings {
  userId: string;
  pushNotifications: {
    enabled: boolean;
    absenceUpdates: boolean;
    jobAlerts: boolean;
    approvalRequests: boolean;
    systemMessages: boolean;
  };
  emailNotifications: {
    enabled: boolean;
    absenceUpdates: boolean;
    jobAlerts: boolean;
    approvalRequests: boolean;
    systemMessages: boolean;
  };
  inAppNotifications: {
    enabled: boolean;
    absenceUpdates: boolean;
    jobAlerts: boolean;
    approvalRequests: boolean;
    systemMessages: boolean;
  };
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

export interface NotificationFilter {
  isRead?: boolean;
  category?: 'Absence' | 'Job' | 'Approval' | 'System' | 'General';
  dateRange?: {
    start: Date;
    end: Date;
  };
}

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: any;
  badge?: number;
  sound?: string;
} 