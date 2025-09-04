import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { BiometricAuthRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-biometric-login',
  templateUrl: './biometric-login.page.html',
  styleUrls: ['./biometric-login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class BiometricLoginPage implements OnInit {
  isLoading = false;
  biometricType = 'Face ID';

  constructor(
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.detectBiometricType();
  }

  /**
   * Detect available biometric type
   */
  private detectBiometricType() {
    // In a real app, this would check device capabilities
    // For now, we'll use Face ID as default
    this.biometricType = 'Face ID';
  }

  /**
   * Handle biometric authentication
   */
  async onBiometricAuth() {
    console.log('=== Biometric auth onSubmit called ===');
    console.log('Biometric type:', this.biometricType);
    console.log('Is loading:', this.isLoading);
    
    if (this.isLoading) {
      console.log('Already loading, preventing double submission');
      await this.showErrorToast('Already processing, please wait...');
      return;
    }

    console.log('Starting biometric authentication...');
    this.isLoading = true;

    try {
      const biometricRequest: BiometricAuthRequest = {
        biometricType: this.biometricType as any
      };
      
      console.log('Biometric request:', biometricRequest);
      
      const user = await this.authService.biometricLogin(biometricRequest).toPromise();
      
      this.isLoading = false;
      
      if (user) {
        await this.showSuccessToast('Biometric login successful!');
        this.navigateToDashboard(user.role);
      } else {
        await this.showErrorToast('Biometric authentication failed - no user returned');
      }
    } catch (error: any) {
      console.error('Biometric auth error:', error);
      this.isLoading = false;
      const errorMessage = error?.message || 'Biometric authentication failed';
      await this.showErrorToast(`Biometric Login Failed: ${errorMessage}`);
    }
  }

  /**
   * Navigate to regular login
   */
  onRegularLogin() {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Navigate to appropriate dashboard based on user role
   */
  private navigateToDashboard(role: string) {
    switch (role) {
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
  }

  /**
   * Show loading indicator
   */
  private async showLoading(message: string) {
    const loading = await this.loadingController.create({
      message,
      spinner: 'crescent',
      translucent: true
    });
    await loading.present();
    return loading;
  }

  /**
   * Show success toast
   */
  private async showSuccessToast(message: string) {
    try {
      const toast = await this.toastController.create({
        message,
        duration: 3000,
        position: 'top',
        color: 'success',
        cssClass: 'custom-toast',
        icon: 'checkmark-circle'
      });
      await toast.present();
    } catch (error) {
      console.log('Success toast failed, using fallback:', error);
      window.alert(`Success: ${message}`);
    }
  }

  /**
   * Show error toast
   */
  private async showErrorToast(message: string) {
    try {
      const toast = await this.toastController.create({
        message,
        duration: 4000,
        position: 'top',
        color: 'danger',
        cssClass: 'custom-toast',
        icon: 'alert-circle'
      });
      await toast.present();
    } catch (error) {
      console.log('Error toast failed, using fallback:', error);
      window.alert(`Error: ${message}`);
    }
  }
} 