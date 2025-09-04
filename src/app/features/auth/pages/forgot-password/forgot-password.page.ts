import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { ForgotPasswordRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ForgotPasswordPage {
  forgotPasswordForm: FormGroup;
  isLoading = false;
  notificationMessage = '';
  notificationType: 'success' | 'error' = 'success';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    this.forgotPasswordForm = this.formBuilder.group({
      email: ['teacher@mbc.edu', [Validators.required, Validators.email]]
    });
  }

  /**
   * Handle form submission
   */
  async onSubmit() {
    console.log('=== Forgot password onSubmit called ===');
    console.log('Form valid:', this.forgotPasswordForm.valid);
    console.log('Form value:', this.forgotPasswordForm.value);
    
    if (this.forgotPasswordForm.invalid) {
      console.log('Form is invalid, marking as touched');
      this.markFormGroupTouched();
      await this.showErrorToast('Please enter a valid email address');
      return;
    }

    console.log('Form validation passed, starting reset process...');
    this.isLoading = true;

    try {
      const request: ForgotPasswordRequest = this.forgotPasswordForm.value;
      console.log('Reset request:', request);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      this.isLoading = false;
      
      // Always navigate to verify code screen regardless of email validity
      // This prevents email enumeration attacks and provides consistent UX
      await this.showSuccessToast('Check your email for verification code!');
      this.router.navigate(['/auth/verify-code'], { 
        queryParams: { email: request.email } 
      });
      
    } catch (error: any) {
      console.error('Reset password error:', error);
      this.isLoading = false;
      
      // Even on error, go to verification screen for security
      await this.showErrorToast('Error occurred, but navigating to verification screen for security...');
      this.router.navigate(['/auth/verify-code'], { 
        queryParams: { email: this.forgotPasswordForm.get('email')?.value } 
      });
    }
  }

  /**
   * Navigate back to login
   */
  onBackToLogin() {
    this.router.navigate(['/auth/login']);
  }

  /**
   * Bypass to OTP verification screen for testing
   */
  goToVerifyCode() {
    this.router.navigate(['/auth/verify-code'], { 
      queryParams: { email: 'test@example.com' } 
    });
  }

  /**
   * Bypass directly to reset password screen for testing
   */
  goToResetPassword() {
    this.router.navigate(['/auth/reset-password'], { 
      queryParams: { email: 'test@example.com', verified: true } 
    });
  }

  /**
   * Mark all form controls as touched to trigger validation
   */
  private markFormGroupTouched() {
    Object.keys(this.forgotPasswordForm.controls).forEach(key => {
      const control = this.forgotPasswordForm.get(key);
      control?.markAsTouched();
    });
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
   * Show custom notification
   */
  private showNotification(message: string, type: 'success' | 'error') {
    this.notificationMessage = message;
    this.notificationType = type;
    
    // Auto-hide after 4 seconds
    setTimeout(() => {
      this.clearNotification();
    }, 4000);
  }

  /**
   * Clear notification
   */
  clearNotification() {
    this.notificationMessage = '';
  }

  /**
   * Show success notification
   */
  private async showSuccessToast(message: string) {
    this.showNotification(message, 'success');
  }

  /**
   * Show error notification
   */
  private async showErrorToast(message: string) {
    this.showNotification(message, 'error');
  }

  /**
   * Get form control for template access
   */
  get email() {
    return this.forgotPasswordForm.get('email');
  }
} 