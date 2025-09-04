import { Injectable, Inject } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { tap, catchError, switchMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { AuthUser, LoginRequest, ForgotPasswordRequest, ResetPasswordRequest, BiometricAuthRequest } from '../models/user.model';
import { AuthRepository } from '../repositories/auth.repository';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  // Add redirectUrl property for guards
  public redirectUrl: string = '';

  constructor(
    @Inject('AuthRepository') private authRepository: AuthRepository,
    private router: Router
  ) {
    // Re-enable auth initialization with error handling
    try {
      this.initializeAuth();
    } catch (error) {
      console.error('Auth initialization error:', error);
      // Continue without authentication if there's an error
    }
  }

  /**
   * Initialize authentication state from storage
   */
  private initializeAuth(): void {
    console.log('AuthService: Initializing authentication...');
    const storedUser = this.getStoredUser();
    console.log('AuthService: Stored user found:', storedUser);
    if (storedUser && this.isTokenValid(storedUser)) {
      console.log('AuthService: Valid stored user found, setting as authenticated');
      this.setCurrentUser(storedUser);
    } else {
      console.log('AuthService: No valid stored user, clearing storage');
      this.clearStoredUser();
    }
  }

  /**
   * Login with email and password
   */
  login(request: LoginRequest): Observable<AuthUser> {
    this.setLoading(true);
    
    return this.authRepository.login(request).pipe(
      tap(user => {
        // Set authentication state immediately and synchronously
        this.setCurrentUser(user);
        if (request.rememberMe) {
          this.storeUser(user);
        }
        this.setLoading(false);
        
        // Force a synchronous update to ensure AuthGuard sees the change
        setTimeout(() => {
          this.currentUserSubject.next(user);
          this.isAuthenticatedSubject.next(true);
        }, 0);
      }),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);   
      })
    );
  }

  /**
   * Login with biometric authentication
   */
  biometricLogin(request: BiometricAuthRequest): Observable<AuthUser> {
    this.setLoading(true);
    
    return this.authRepository.biometricAuth(request).pipe(
      tap(user => {
        this.setCurrentUser(user);
        this.storeUser(user);
        this.setLoading(false);
      }),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Forgot password flow
   */
  forgotPassword(request: ForgotPasswordRequest): Observable<{ message: string }> {
    this.setLoading(true);
    
    return this.authRepository.forgotPassword(request).pipe(
      tap(() => this.setLoading(false)),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Reset password with OTP
   */
  resetPassword(request: ResetPasswordRequest): Observable<{ message: string }> {
    this.setLoading(true);
    
    return this.authRepository.resetPassword(request).pipe(
      tap(() => this.setLoading(false)),
      catchError(error => {
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  /**
   * Refresh authentication token
   */
  refreshToken(): Observable<AuthUser> {
    const currentUser = this.currentUserSubject.value;
    if (!currentUser) {
      return throwError(() => new Error('No user to refresh'));
    }

    return this.authRepository.refreshToken(currentUser.refreshToken).pipe(
      tap(user => {
        this.setCurrentUser(user);
        this.storeUser(user);
      }),
      catchError(error => {
        this.logout();
        return throwError(() => error);
      })
    );
  }

  /**
   * Logout user
   */
  logout(): Observable<void> {
    const currentUser = this.currentUserSubject.value;
    
    return this.authRepository.logout().pipe(
      tap(() => {
        this.clearCurrentUser();
        this.clearStoredUser();
        this.router.navigate(['/auth/login']);
      }),
      catchError(error => {
        // Even if logout fails, clear local state
        this.clearCurrentUser();
        this.clearStoredUser();
        this.router.navigate(['/auth/login']);
        return of(void 0);
      })
    );
  }

  /**
   * Get current authenticated user
   */
  getCurrentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Check if user has specific role
   */
  hasRole(role: 'Teacher' | 'Substitute' | 'Manager'): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  /**
   * Check if user has any of the specified roles
   */
  hasAnyRole(roles: ('Teacher' | 'Substitute' | 'Manager')[]): boolean {
    const user = this.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  }

  /**
   * Get user's authentication token
   */
  getToken(): string | null {
    const user = this.getCurrentUser();
    return user?.token || null;
  }

  /**
   * Check if token is valid
   */
  isTokenValid(user: AuthUser): boolean {
    return user.expiresAt > new Date();
  }

  /**
   * Check if biometric authentication is available
   */
  isBiometricAvailable(): Observable<boolean> {
    // TODO: Implement actual biometric availability check
    return of(true);
  }

  /**
   * Set current user and update authentication state
   */
  private setCurrentUser(user: AuthUser): void {
    console.log('AuthService: Setting current user:', user);
    
    // Set state synchronously to avoid timing issues
    this.currentUserSubject.next(user);
    this.isAuthenticatedSubject.next(true);
    
    // Force immediate propagation
    this.currentUserSubject.next(user);
    this.isAuthenticatedSubject.next(true);
    
    console.log('AuthService: Authentication state set to true');
    console.log('AuthService: Current user subject value:', this.currentUserSubject.value);
    console.log('AuthService: isAuthenticated subject value:', this.isAuthenticatedSubject.value);
  }

  /**
   * Clear current user and update authentication state
   */
  private clearCurrentUser(): void {
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  /**
   * Set loading state
   */
  private setLoading(loading: boolean): void {
    this.isLoadingSubject.next(loading);
  }

  /**
   * Store user in local storage
   */
  private storeUser(user: AuthUser): void {
    try {
      localStorage.setItem('mbc_auth_user', JSON.stringify(user));
    } catch (error) {
      console.error('Failed to store user in localStorage:', error);
    }
  }

  /**
   * Get stored user from local storage
   */
  private getStoredUser(): AuthUser | null {
    try {
      const stored = localStorage.getItem('mbc_auth_user');
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('Failed to retrieve user from localStorage:', error);
      return null;
    }
  }

  /**
   * Clear stored user from local storage
   */
  private clearStoredUser(): void {
    try {
      localStorage.removeItem('mbc_auth_user');
    } catch (error) {
      console.error('Failed to clear user from localStorage:', error);
    }
  }
} 