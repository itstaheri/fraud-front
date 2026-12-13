import { inject } from '@angular/core';
import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const permissionGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const requiredPermissions: string[] = route.data['permissions'] || [];
  
  if (requiredPermissions.length === 0) {
    return true;
  }
  
  const hasAllPermissions = requiredPermissions.every(permission => 
    authService.hasPermissionContains(permission)
  );

  if (hasAllPermissions) {
    return true;
  } else {
    return router.parseUrl('/'); 
  }
};