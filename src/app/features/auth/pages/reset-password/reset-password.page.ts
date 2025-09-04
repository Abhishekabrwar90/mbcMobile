import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, LoadingController, ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { ResetPasswordRequest } from '../../../../core/models/user.model';

@Component({
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  styleUrls: ['./reset-password.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ResetPasswordPage implements OnInit {
  resetPasswordForm: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  email: string = '';
  notificationMessage = '';
  notificationType: 'success' | 'error' = 'success';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private alertController: AlertController,
    private loadingController: LoadingController,
    private toastController: ToastController
  ) {
    this.resetPasswordForm = this.formBuilder.group({
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit() {
    // Get email and verification status from query parameters
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
      const verified = params['verified'] === 'true';
      
      if (!this.email) {
        this.router.navigate(['/auth/forgot-password']);
      } else if (!verified) {
        // If not verified, redirect to verification step
        this.router.navigate(['/auth/verify-code'], { 
          state: { email: this.email } 
        });
      }
    });
  }

  /**
   * Custom validator to check if passwords match
   */
  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    if (confirmPassword?.errors?.['passwordMismatch']) {
      delete confirmPassword.errors['passwordMismatch'];
      if (Object.keys(confirmPassword.errors).length === 0) {
        confirmPassword.setErrors(null);
      }
    }
    
    return null;
  }

  /**
   * Handle form submission
   */
  async onSubmit() {
    console.log('=== Reset password onSubmit called ===');
    console.log('Form valid:', this.resetPasswordForm.valid);
    console.log('Form value:', this.resetPasswordForm.value);
    
    if (this.resetPasswordForm.invalid) {
      console.log('Form is invalid, marking as touched');
      this.markFormGroupTouched();
      await this.showErrorToast('Please fill in all required fields correctly');
      return;
    }

    console.log('Form validation passed, starting password reset...');
    this.isLoading = true;

    try {
      const request: ResetPasswordRequest = {
        email: this.email,
        otp: '12345', // Use the hardcoded OTP for demo
        ...this.resetPasswordForm.value
      };
      
      console.log('Reset request:', request);
      
      const result = await this.authService.resetPassword(request).toPromise();
      
      this.isLoading = false;
      
      if (result) {
        this.showNotification('🎉 Password Reset Successful!', 'success');
        
        // Navigate after a short delay to show the notification
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 1500);
      } else {
        this.showNotification('Password reset failed - no result returned', 'error');
      }
    } catch (error: any) {
      console.error('Reset password error:', error);
      this.isLoading = false;
      const errorMessage = error?.message || 'Failed to reset password';
      this.showNotification(`Reset Failed: ${errorMessage}`, 'error');
    }
  }

  /**
   * Navigate back to forgot password
   */
  onBackToForgotPassword() {
    this.router.navigate(['/auth/forgot-password']);
  }

  /**
   * Toggle password visibility
   */
  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Toggle confirm password visibility
   */
  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  /**
   * Mark all form controls as touched to trigger validation
   */
  private markFormGroupTouched() {
    Object.keys(this.resetPasswordForm.controls).forEach(key => {
      const control = this.resetPasswordForm.get(key);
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
   * Get form controls for template access
   */
  get newPassword() {
    return this.resetPasswordForm.get('newPassword');
  }

  get confirmPassword() {
    return this.resetPasswordForm.get('confirmPassword');
  }
} 