import { Injectable } from '@angular/core';
import { Router } from '@angular/router';

export interface NavigationItem {
  label: string;
  icon: string;
  route: string;
  badge?: number;
}

@Injectable({
  providedIn: 'root'
})
export class NavigationService {
  constructor(private router: Router) {}

  getTeacherNavigation(): NavigationItem[] {
    return [
      {
        label: 'Dashboard',
        icon: 'home',
        route: '/teacher/dashboard'
      },
      {
        label: 'Absence Management',
        icon: 'calendar',
        route: '/teacher/absence-management'
      },
      {
        label: 'Create Absence',
        icon: 'add-circle',
        route: '/teacher/create-absence'
      },
      {
        label: 'Absence History',
        icon: 'time',
        route: '/teacher/absence-history'
      }
    ];
  }

  getSubstituteNavigation(): NavigationItem[] {
    return [
      {
        label: 'Dashboard',
        icon: 'home',
        route: '/teacher/dashboard'
      },
      {
        label: 'Job Listings',
        icon: 'briefcase',
        route: '/substitute/job-listings'
      },
      {
        label: 'Profile Management',
        icon: 'person',
        route: '/substitute/profile-management'
      },
      {
        label: 'Availability Calendar',
        icon: 'calendar',
        route: '/substitute/availability-calendar'
      },
      {
        label: 'Notification Settings',
        icon: 'notifications',
        route: '/substitute/notification-settings'
      }
    ];
  }

  getManagerNavigation(): NavigationItem[] {
    return [
      {
        label: 'Dashboard',
        icon: 'grid',
        route: '/teacher/dashboard'
      },
      {
        label: 'Jobs',
        icon: 'chatbubbles',
        route: '/manager/jobs',
        badge: 6
      },
      {
        label: 'Placeholder',
        icon: 'people',
        route: '/manager/placeholder'
      },
      {
        label: 'Support',
        icon: 'help-circle',
        route: '/manager/support'
      }
    ];
  }

  navigateToRoleDashboard(role: string): void {
    console.log('=== NAVIGATION SERVICE CALLED ===');
    console.log('Navigating to dashboard for role:', role);
    console.log('Role type:', typeof role);
    console.log('Role value:', role);
    console.log('Current URL before navigation:', this.router.url);
    
    // Check if role is valid
    if (!role) {
      console.error('Role is undefined or null');
      return;
    }
    
    try {
      // Navigate all roles to the new common dashboard
      console.log(`🚀 Navigating ${role} to new common dashboard`);
      console.log('🔍 Query params being passed:', { role: role });
      
      this.router.navigate(['/teacher/new-common-dashboard'], {
        queryParams: { role: role }
      }).then(() => {
        console.log(`✅ Navigation to new common dashboard completed successfully for ${role}`);
        console.log('🎯 Current URL after navigation:', this.router.url);
      }).catch(error => {
        console.error('❌ Navigation to new common dashboard failed:', error);
        console.error('🔍 Navigation error details:', error);
        
        // Force retry the navigation with a slight delay
        setTimeout(() => {
          console.log('🔄 Retrying navigation to new common dashboard...');
          this.router.navigate(['/teacher/new-common-dashboard'], {
            queryParams: { role: role }
          }).catch(retryError => {
            console.error('❌ Retry also failed:', retryError);
            // Only fallback after retry fails
            console.log('⚠️ Using fallback navigation to login');
            this.router.navigate(['/auth/login']);
          });
        }, 500);
      });
    } catch (error) {
      console.error('Navigation error:', error);
      // Fallback to login if navigation fails
      this.router.navigate(['/auth/login']);
    }
  }

  navigateToAuth(): void {
    this.router.navigate(['/auth/login']);
  }
}
