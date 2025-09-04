import { Component, CUSTOM_ELEMENTS_SCHEMA, ViewChildren, QueryList, ElementRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertController, LoadingController, ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-verify-code',
  templateUrl: './verify-code.page.html',
  styleUrls: ['./verify-code.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class VerifyCodePage {
  @ViewChildren('digit1,digit2,digit3,digit4,digit5', { read: ElementRef }) digitInputs!: QueryList<ElementRef>;
  
  verifyCodeForm: FormGroup;
  isLoading = false;
  email = '';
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
    this.verifyCodeForm = this.formBuilder.group({
      digit1: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      digit2: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      digit3: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      digit4: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
      digit5: ['', [Validators.required, Validators.pattern(/^[0-9]$/)]],
    });

    // Get email from query params
    this.route.queryParams.subscribe(params => {
      this.email = params['email'] || '';
    });
  }

  /**
   * Handle digit input with auto-focus to next field
   */
  onDigitInput(event: any, position: number) {
    const value = event.target.value;
    
    if (value && /^[0-9]$/.test(value)) {
      // Update form control
      this.verifyCodeForm.get(`digit${position}`)?.setValue(value);
      
      // Add visual feedback
      event.target.classList.add('has-value');
      
      // Auto-focus next input
      if (position < 5) {
        const nextInput = this.digitInputs.toArray()[position];
        if (nextInput) {
          nextInput.nativeElement.focus();
        }
      }
    } else if (!value) {
      // Remove visual feedback when empty
      event.target.classList.remove('has-value');
    }
  }

  /**
   * Handle backspace and navigation
   */
  onKeyDown(event: KeyboardEvent, position: number) {
    // Handle backspace
    if (event.key === 'Backspace') {
      const currentInput = event.target as HTMLInputElement;
      
      if (!currentInput.value && position > 1) {
        // Focus previous input if current is empty
        const prevInput = this.digitInputs.toArray()[position - 2];
        if (prevInput) {
          prevInput.nativeElement.focus();
        }
      }
    }
    
    // Handle arrow keys
    if (event.key === 'ArrowLeft' && position > 1) {
      const prevInput = this.digitInputs.toArray()[position - 2];
      if (prevInput) {
        prevInput.nativeElement.focus();
      }
    }
    
    if (event.key === 'ArrowRight' && position < 5) {
      const nextInput = this.digitInputs.toArray()[position];
      if (nextInput) {
        nextInput.nativeElement.focus();
      }
    }
  }

  /**
   * Handle focus event for OTP inputs
   */
  onInputFocus(position: number) {
    const input = this.digitInputs.toArray()[position - 1];
    if (input) {
      input.nativeElement.classList.add('focused');
    }
  }

  /**
   * Handle blur event for OTP inputs
   */
  onInputBlur(position: number) {
    const input = this.digitInputs.toArray()[position - 1];
    if (input) {
      input.nativeElement.classList.remove('focused');
    }
  }

  /**
   * Handle form submission
   */
  async onSubmit() {
    console.log('=== onSubmit called ===');
    console.log('Form valid:', this.verifyCodeForm.valid);
    console.log('Form value:', this.verifyCodeForm.value);
    console.log('Is loading:', this.isLoading);
    
    // Prevent multiple submissions
    if (this.isLoading) {
      console.log('Already loading, ignoring click');
      await this.showErrorToast('Already processing, please wait...');
      return;
    }
    
    // Check if form has values
    const formValues = this.verifyCodeForm.value;
    const hasValues = Object.values(formValues).some(value => value && value.toString().trim() !== '');
    
    if (!hasValues) {
      console.log('No values in form');
      await this.showErrorToast('Please enter the verification code first');
      return;
    }
    
    if (this.verifyCodeForm.invalid) {
      console.log('Form is invalid, marking as touched');
      this.markFormGroupTouched();
      await this.showErrorToast('Please complete the verification code');
      return;
    }

    console.log('Form validation passed, starting verification...');
    this.isLoading = true;

    try {
      // Combine all digits into verification code
      const code = Object.values(this.verifyCodeForm.value).join('');
      console.log('Verification code:', code);
      
      // For demo purposes, accept 12345
      if (code === '12345') {
        console.log('Code verified successfully, navigating to reset password');
        this.isLoading = false;
        
        this.showNotification('Code verified successfully!', 'success');
        
        // Navigate after a short delay to show the notification
        setTimeout(() => {
          this.router.navigate(['/auth/reset-password'], { 
            queryParams: { email: this.email, verified: 'true' } 
          });
        }, 1500);
      } else {
        console.log('Invalid code entered:', code);
        this.isLoading = false;
        this.showNotification(`Invalid code: ${code}. Please try again.`, 'error');
      }
    } catch (error: any) {
      console.error('Error during verification:', error);
      this.isLoading = false;
      await this.showErrorToast(`Error: ${error?.message || 'Failed to verify code'}`);
    }
  }

  /**
   * Resend verification email
   */
  async onResendEmail() {
    const loading = await this.showLoading('Resending email...');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      await loading.dismiss();
      await this.showSuccessToast('Verification email resent successfully!');
    } catch (error) {
      await loading.dismiss();
      await this.showErrorToast('Failed to resend verification email');
    }
  }

  /**
   * Mark all form controls as touched to trigger validation
   */
  private markFormGroupTouched() {
    Object.keys(this.verifyCodeForm.controls).forEach(key => {
      const control = this.verifyCodeForm.get(key);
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


}




