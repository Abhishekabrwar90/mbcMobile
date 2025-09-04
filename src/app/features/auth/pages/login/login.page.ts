import { Component, OnInit, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AlertController, LoadingController, ToastController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../core/services/auth.service';
import { NavigationService } from '../../../../core/services/navigation.service';
import { LoginRequest, BiometricAuthRequest, AuthUser } from '../../../../core/models/user.model';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, ReactiveFormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class LoginPage implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  showPassword = false;
  biometricAvailable = false;
  notificationMessage = '';
  notificationType: 'success' | 'error' = 'success';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private navigationService: NavigationService,
    private router: Router,
    private loadingController: LoadingController,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    this.loginForm = this.formBuilder.group({
      emailOrUsername: ['teacher@mbc.edu', [Validators.required]],
      password: ['password123', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });

    // Add form value changes subscription for debugging
    this.loginForm.valueChanges.subscribe(values => {
      console.log('Form values changed:', values);
      console.log('Form valid:', this.loginForm.valid);
    });
  }

  ngOnInit() {
    console.log('LoginPage initialized!');
    console.log('Initial form state:', this.loginForm.value);
    console.log('Initial form valid:', this.loginForm.valid);
    this.checkBiometricAvailability();
  }

  /**
   * Check if biometric authentication is available
   */
  async checkBiometricAvailability() {
    try {
      const available = await this.authService.isBiometricAvailable().toPromise();
      this.biometricAvailable = available || true; // Set to true for demo
    } catch (error) {
      console.log('Biometric authentication not available:', error);
      this.biometricAvailable = true; // Set to true for demo
    }
  }

  /**
   * Handle form submission
   */
  async onSubmit() {
    console.log('=== Login onSubmit called ===');
    console.log('Form valid:', this.loginForm.valid);
    console.log('Form values:', this.loginForm.value);
    console.log('Is loading:', this.isLoading);
    
    // Prevent double submission
    if (this.isLoading) {
      console.log('Already loading, preventing double submission');
      await this.showErrorToast('Already processing, please wait...');
      return;
    }
    
    if (this.loginForm.invalid) {
      console.log('Form is invalid, returning');
      this.markFormGroupTouched();
      await this.showErrorToast('Please fill in all required fields');
      return;
    }

    console.log('Form validation passed, starting login...');
    this.isLoading = true;

    try {
      const loginRequest: LoginRequest = {
        email: this.loginForm.value.emailOrUsername,
        password: this.loginForm.value.password,
        rememberMe: this.loginForm.value.rememberMe
      };

      console.log('Attempting login with:', loginRequest);
      
      // Test with known valid credentials
      if (loginRequest.email === 'teacher@mbc.edu' && loginRequest.password === 'password123') {
        console.log('Using known valid credentials');
      }
      
      const user = await this.authService.login(loginRequest).toPromise();
      console.log('Login successful, user:', user);
      
      if (user) {
        this.showNotification('Login successful!', 'success');
        
        // Add a small delay to ensure AuthService state is properly set
        console.log('User role:', user.role);
        console.log('User object:', user);
        console.log('Navigating to role dashboard...');
        
        // Navigate all roles to new common dashboard via navigation service
        setTimeout(() => {
          console.log(`Using navigation service for ${user.role}`);
          this.navigationService.navigateToRoleDashboard(user.role);
        }, 100);
      } else {
        console.log('Login returned null user');
        this.showNotification('Login failed - no user returned.', 'error');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      const errorMessage = error?.message || 'Login failed. Please try again.';
      console.log('Showing error alert with message:', errorMessage);
      this.showNotification(`Login Error: ${errorMessage}`, 'error');
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Handle biometric login
   */
  async onBiometricLogin() {
    console.log('=== Biometric login started ===');
    
    if (this.isLoading) {
      console.log('Already loading, preventing double submission');
      await this.showErrorToast('Already processing, please wait...');
      return;
    }

    console.log('Starting biometric authentication...');
    this.isLoading = true;

    try {
      console.log('Calling biometric login service');
      
      // For testing, use regular login instead of biometric
      const loginRequest: LoginRequest = {
        email: 'teacher@mbc.edu',
        password: 'password123',
        rememberMe: false
      };
      const user = await this.authService.login(loginRequest).toPromise();
      
      console.log('Biometric login response:', user);
      
      if (user) {
        await this.showSuccessToast('Biometric login successful!');
        
        // Navigate based on user role with delay
        setTimeout(() => {
          this.navigationService.navigateToRoleDashboard(user.role);
        }, 100);
      } else {
        console.log('Biometric login returned null user');
        await this.showErrorToast('Biometric authentication failed - no user returned.');
      }
    } catch (error: any) {
      console.error('Biometric login error:', error);
      const errorMessage = error?.message || 'Biometric authentication failed. Please try again.';
      await this.showErrorToast(`Biometric Login Error: ${errorMessage}`);
    } finally {
      console.log('Biometric login completed, cleaning up');
      this.isLoading = false;
    }
  }

  /**
   * Navigate to forgot password page
   */
  onForgotPassword() {
    this.router.navigate(['/auth/forgot-password']);
  }



  /**
   * Toggle password visibility
   */
  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  /**
   * Handle input focus event
   */
  onInputFocus() {
    // Optional: Add any focus-related logic here
    console.log('Input focused');
  }



  /**
   * Mark all form controls as touched to trigger validation
   */
  private markFormGroupTouched() {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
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
  get emailOrUsername() {
    return this.loginForm.get('emailOrUsername');
  }

  get password() {
    return this.loginForm.get('password');
  }

  get rememberMe() {
    return this.loginForm.get('rememberMe');
  }


} 