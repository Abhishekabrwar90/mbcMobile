import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { LoginPage } from './login.page';
import { AuthService } from '../../../../core/services/auth.service';
import { of, throwError } from 'rxjs';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let authService: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    const authServiceSpy = jasmine.createSpyObj('AuthService', [
      'login', 
      'biometricLogin', 
      'isBiometricAvailable'
    ]);

    await TestBed.configureTestingModule({
      declarations: [LoginPage],
      imports: [
        IonicModule.forRoot(),
        ReactiveFormsModule,
        RouterTestingModule
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService) as jasmine.SpyObj<AuthService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with empty form', () => {
    expect(component.loginForm.get('emailOrUsername')?.value).toBe('');
    expect(component.loginForm.get('password')?.value).toBe('');
    expect(component.loginForm.get('rememberMe')?.value).toBe(false);
  });

  it('should validate required fields', () => {
    const form = component.loginForm;
    
    expect(form.valid).toBeFalsy();
    
    form.patchValue({
      emailOrUsername: 'test@example.com',
      password: 'password123'
    });
    
    expect(form.valid).toBeTruthy();
  });

  it('should validate password minimum length', () => {
    const form = component.loginForm;
    
    form.patchValue({
      emailOrUsername: 'test@example.com',
      password: '123'
    });
    
    expect(form.valid).toBeFalsy();
    expect(form.get('password')?.errors?.['minlength']).toBeTruthy();
  });

  it('should handle successful login', async () => {
    const mockUser = {
      id: '1',
      email: 'test@example.com',
      username: 'testuser',
      role: 'Teacher' as const,
      token: 'mock-token',
      refreshToken: 'mock-refresh-token',
      expiresAt: new Date()
    };

    authService.login.and.returnValue(of(mockUser));

    component.loginForm.patchValue({
      emailOrUsername: 'test@example.com',
      password: 'password123',
      rememberMe: true
    });

    await component.onSubmit();

    expect(authService.login).toHaveBeenCalledWith({
      email: 'test@example.com',
      password: 'password123',
      rememberMe: true
    });
  });

  it('should handle login error', async () => {
    const errorMessage = 'Invalid credentials';
    authService.login.and.returnValue(throwError(() => new Error(errorMessage)));

    component.loginForm.patchValue({
      emailOrUsername: 'test@example.com',
      password: 'wrongpassword'
    });

    await component.onSubmit();

    expect(authService.login).toHaveBeenCalled();
  });

  it('should toggle password visibility', () => {
    expect(component.showPassword).toBeFalsy();
    
    component.togglePassword();
    expect(component.showPassword).toBeTruthy();
    
    component.togglePassword();
    expect(component.showPassword).toBeFalsy();
  });

  it('should check biometric availability on init', () => {
    authService.isBiometricAvailable.and.returnValue(of(true));
    
    component.ngOnInit();
    
    expect(authService.isBiometricAvailable).toHaveBeenCalled();
  });

  it('should have correct form structure matching Figma design', () => {
    const compiled = fixture.nativeElement;
    
    // Check for main elements
    expect(compiled.querySelector('.login-page')).toBeTruthy();
    expect(compiled.querySelector('.background-wrapper')).toBeTruthy();
    expect(compiled.querySelector('.main-content')).toBeTruthy();
    expect(compiled.querySelector('.logo-container')).toBeTruthy();
    expect(compiled.querySelector('.login-form-container')).toBeTruthy();
    
    // Check for form fields
    expect(compiled.querySelector('.form-field')).toBeTruthy();
    expect(compiled.querySelector('.field-label')).toBeTruthy();
    expect(compiled.querySelector('.input-container')).toBeTruthy();
    expect(compiled.querySelector('.checkbox-field')).toBeTruthy();
    expect(compiled.querySelector('.native-checkbox')).toBeTruthy();
    
    // Check for buttons
    expect(compiled.querySelector('.signin-button')).toBeTruthy();
    expect(compiled.querySelector('.biometric-link')).toBeTruthy();
    
    // Check for footer
    expect(compiled.querySelector('.footer-links')).toBeTruthy();
  });

  it('should have correct styling classes for Figma design', () => {
    const compiled = fixture.nativeElement;
    
    // Check for specific styling classes
    expect(compiled.querySelector('.background-accent')).toBeTruthy();
    expect(compiled.querySelector('.mbc-logo')).toBeTruthy();
    expect(compiled.querySelector('.form-input')).toBeTruthy();
    expect(compiled.querySelector('.password-container')).toBeTruthy();
    expect(compiled.querySelector('.password-toggle')).toBeTruthy();
    expect(compiled.querySelector('.forgot-link')).toBeTruthy();
    expect(compiled.querySelector('.footer-separator')).toBeTruthy();
  });
});
