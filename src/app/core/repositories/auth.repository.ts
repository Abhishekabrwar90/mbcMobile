import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { 
  AuthUser, 
  LoginRequest, 
  ForgotPasswordRequest, 
  ResetPasswordRequest,
  BiometricAuthRequest 
} from '../models/user.model';

export abstract class AuthRepository {
  abstract login(request: LoginRequest): Observable<AuthUser>;
  abstract forgotPassword(request: ForgotPasswordRequest): Observable<{ message: string }>;
  abstract resetPassword(request: ResetPasswordRequest): Observable<{ message: string }>;
  abstract biometricAuth(request: BiometricAuthRequest): Observable<AuthUser>;
  abstract refreshToken(refreshToken: string): Observable<AuthUser>;
  abstract logout(): Observable<void>;
  abstract validateToken(token: string): Observable<boolean>;
}

@Injectable()
export class MockAuthRepository extends AuthRepository {
  private mockUsers: AuthUser[] = [
    {
      id: '1',
      email: 'teacher@mbc.edu',
      username: 'teacher1',
      role: 'Teacher',
      token: 'mock-jwt-token-teacher',
      refreshToken: 'mock-refresh-token-teacher',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
    },
    {
      id: '2',
      email: 'substitute@mbc.edu',
      username: 'substitute1',
      role: 'Substitute',
      token: 'mock-jwt-token-substitute',
      refreshToken: 'mock-refresh-token-substitute',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    },
    {
      id: '3',
      email: 'manager@mbc.edu',
      username: 'manager1',
      role: 'Manager',
      token: 'mock-jwt-token-manager',
      refreshToken: 'mock-refresh-token-manager',
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  ];

  private mockCredentials = {
    'teacher@mbc.edu': 'password123',
    'substitute@mbc.edu': 'password123',
    'manager@mbc.edu': 'password123'
  };

  login(request: LoginRequest): Observable<AuthUser> {
    const user = this.mockUsers.find(u => u.email === request.email);
    const password = this.mockCredentials[request.email as keyof typeof this.mockCredentials];

    if (user && password === request.password) {
      return of(user).pipe(delay(1000)); // Simulate API delay
    }

    return throwError(() => new Error('Invalid email or password'));
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<{ message: string }> {
    const userExists = this.mockUsers.some(u => u.email === request.email);
    
    if (userExists) {
      return of({ message: 'Password reset instructions sent to your email' }).pipe(delay(1000));
    }

    return throwError(() => new Error('Email not found'));
  }

  resetPassword(request: ResetPasswordRequest): Observable<{ message: string }> {
    // Mock OTP validation (in real app, this would validate against stored OTP)
    if (request.otp === '12345') {
      return of({ message: 'Password reset successfully' }).pipe(delay(1000));
    }

    return throwError(() => new Error('Invalid OTP'));
  }

  biometricAuth(request: BiometricAuthRequest): Observable<AuthUser> {
    // Mock biometric authentication
    const user = this.mockUsers[0]; // Return first user for demo
    return of(user).pipe(delay(500));
  }

  refreshToken(refreshToken: string): Observable<AuthUser> {
    const user = this.mockUsers.find(u => u.refreshToken === refreshToken);
    
    if (user) {
      // Generate new tokens
      const updatedUser = {
        ...user,
        token: `new-${user.token}`,
        refreshToken: `new-${user.refreshToken}`,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      };
      return of(updatedUser).pipe(delay(500));
    }

    return throwError(() => new Error('Invalid refresh token'));
  }

  logout(): Observable<void> {
    return of(void 0).pipe(delay(300));
  }

  validateToken(token: string): Observable<boolean> {
    const isValid = this.mockUsers.some(u => u.token === token);
    return of(isValid).pipe(delay(200));
  }
}

@Injectable()
export class ApiAuthRepository extends AuthRepository {
  constructor() {
    super();
    // TODO: Inject HttpClient when backend is ready
  }

  login(request: LoginRequest): Observable<AuthUser> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  forgotPassword(request: ForgotPasswordRequest): Observable<{ message: string }> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  resetPassword(request: ResetPasswordRequest): Observable<{ message: string }> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  biometricAuth(request: BiometricAuthRequest): Observable<AuthUser> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  refreshToken(refreshToken: string): Observable<AuthUser> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  logout(): Observable<void> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }

  validateToken(token: string): Observable<boolean> {
    // TODO: Implement actual API call
    throw new Error('API implementation not ready');
  }
} 