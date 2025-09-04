import { Injectable } from '@angular/core';
import { CanActivate, CanActivateChild, Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, take, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate, CanActivateChild {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.checkAuth(route, state);
  }

  canActivateChild(
    childRoute: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.checkAuth(childRoute, state);
  }

  private checkAuth(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    console.log('AuthGuard: Checking authentication for route:', state.url);
    
    // Get current authentication state directly from AuthService
    const currentUser = this.authService.getCurrentUser();
    const isCurrentlyAuthenticated = currentUser !== null;
    
    console.log('AuthGuard: Direct check - Current user =', currentUser);
    console.log('AuthGuard: Direct check - isAuthenticated =', isCurrentlyAuthenticated);
    
    if (isCurrentlyAuthenticated) {
      console.log('AuthGuard: User is authenticated, checking role access');
      return of(this.checkRoleAccess(route));
    }
    
    // If not authenticated, check the observable with a delay
    console.log('AuthGuard: User not authenticated, checking observable with delay...');
    return this.authService.isAuthenticated$.pipe(
      take(1),
      switchMap((isAuthenticated: boolean) => {
        console.log('AuthGuard: Observable check - isAuthenticated =', isAuthenticated);
        
        if (isAuthenticated) {
          console.log('AuthGuard: Observable shows authenticated, checking role access');
          return of(this.checkRoleAccess(route));
        }
        
        // Still not authenticated, redirect to login
        console.log('AuthGuard: Not authenticated, redirecting to login');
        this.authService.redirectUrl = state.url;
        this.router.navigate(['/auth/login']);
        return of(false);
      })
    );
  }

  private checkRoleAccess(route: ActivatedRouteSnapshot): boolean {
    // Check role-based access if specified in route data
    const requiredRoles = route.data['roles'] as string[];
    console.log('AuthGuard: Required roles =', requiredRoles);
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRequiredRole = this.authService.hasAnyRole(requiredRoles as any);
      console.log('AuthGuard: hasRequiredRole =', hasRequiredRole);
      if (!hasRequiredRole) {
        console.log('AuthGuard: User does not have required role, redirecting to unauthorized');
        this.router.navigate(['/unauthorized']);
        return false;
      }
    }
    
    return true;
  }


}

@Injectable({
  providedIn: 'root'
})
export class NoAuthGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    return this.authService.isAuthenticated$.pipe(
      take(1),
      map(isAuthenticated => {
        if (isAuthenticated) {
          // Redirect to appropriate dashboard based on user role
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
          }
          return false;
        }
        return true;
      })
    );
  }
} 