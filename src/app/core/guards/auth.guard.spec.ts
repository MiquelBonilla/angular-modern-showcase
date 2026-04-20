import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../auth/auth.service';

function makeState(url: string): RouterStateSnapshot {
  return { url } as RouterStateSnapshot;
}

describe('authGuard', () => {
  const mockRouter = { createUrlTree: vi.fn() };
  const mockAuth = { isAuthenticated: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  // ── SSR ────────────────────────────────────────────────────────────────────

  describe('SSR context', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'server' },
          { provide: AuthService, useValue: mockAuth },
          { provide: Router, useValue: mockRouter },
        ],
      });
    });

    it('returns true without checking auth (hydration will re-evaluate)', () => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, makeState('/posts')),
      );

      expect(result).toBe(true);
      expect(mockAuth.isAuthenticated).not.toHaveBeenCalled();
    });
  });

  // ── Browser ────────────────────────────────────────────────────────────────

  describe('browser context', () => {
    beforeEach(() => {
      TestBed.configureTestingModule({
        providers: [
          { provide: PLATFORM_ID, useValue: 'browser' },
          { provide: AuthService, useValue: mockAuth },
          { provide: Router, useValue: mockRouter },
        ],
      });
    });

    it('returns true when user is authenticated', () => {
      mockAuth.isAuthenticated.mockReturnValue(true);

      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, makeState('/posts')),
      );

      expect(result).toBe(true);
    });

    it('redirects to /login with returnUrl when not authenticated', () => {
      mockAuth.isAuthenticated.mockReturnValue(false);
      const fakeTree = {} as UrlTree;
      mockRouter.createUrlTree.mockReturnValue(fakeTree);

      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, makeState('/posts/5')),
      );

      expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/login'], {
        queryParams: { returnUrl: '/posts/5' },
      });
      expect(result).toBe(fakeTree);
    });

    it('preserves full URL including query params in returnUrl', () => {
      mockAuth.isAuthenticated.mockReturnValue(false);
      mockRouter.createUrlTree.mockReturnValue({} as UrlTree);

      TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, makeState('/posts?tag=rxjs&page=2')),
      );

      expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/login'], {
        queryParams: { returnUrl: '/posts?tag=rxjs&page=2' },
      });
    });
  });
});
