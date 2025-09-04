import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthUser } from '../../../../core/models/user.model';

@Component({
  selector: 'app-teacher-dashboard',
  templateUrl: './teacher-dashboard.page.html',
  styleUrls: ['./teacher-dashboard.page.scss'],
  standalone: true,
  imports: [IonicModule]
})
export class TeacherDashboardPage implements OnInit {
  currentUser: AuthUser | null = null;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
  }

  /**
   * Logout user
   */
  onLogout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }

  /**
   * Navigate to absence management
   */
  onAbsenceManagement() {
    // TODO: Navigate to absence management
    console.log('Navigate to absence management');
  }

  /**
   * Navigate to create absence
   */
  onCreateAbsence() {
    // TODO: Navigate to create absence
    console.log('Navigate to create absence');
  }

  /**
   * Navigate to absence history
   */
  onAbsenceHistory() {
    // TODO: Navigate to absence history
    console.log('Navigate to absence history');
  }
} 