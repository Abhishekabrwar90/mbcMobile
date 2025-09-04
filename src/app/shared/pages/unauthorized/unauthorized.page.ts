import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-unauthorized',
  templateUrl: './unauthorized.page.html',
  styleUrls: ['./unauthorized.page.scss'],
  standalone: true,
  imports: [IonicModule]
})
export class UnauthorizedPage {
  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  /**
   * Navigate back to login
   */
  onBackToLogin() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }

  /**
   * Navigate to home
   */
  onGoHome() {
    const user = this.authService.getCurrentUser();
    if (user) {
      switch (user.role) {
        case 'Teacher':
          this.router.navigate(['/teacher/dashboard']);
          break;
        case 'Substitute':
          this.router.navigate(['/teacher/dashboard'], {
            queryParams: { role: 'Substitute' }
          });
          break;
        case 'Manager':
          this.router.navigate(['/teacher/dashboard'], {
            queryParams: { role: 'Manager' }
          });
          break;
        default:
          this.router.navigate(['/dashboard']);
      }
    } else {
      this.router.navigate(['/auth/login']);
    }
  }
} 