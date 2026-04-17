import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../auth/auth.service';

export const authGuard: CanActivateFn = (_, state) => {
  // During SSR localStorage is unavailable; skip redirect and let client re-evaluate on hydration
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated()) return true;

  // Preserve the full URL (including query params) so login can redirect back
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
