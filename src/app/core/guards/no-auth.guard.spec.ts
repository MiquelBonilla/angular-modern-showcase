import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { noAuthGuard } from './no-auth.guard';
import { AuthService } from '../auth/auth.service';

describe('noAuthGuard', () => {
  const mockRouter = { createUrlTree: vi.fn() };
  const mockAuth = { isAuthenticated: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuth },
        { provide: Router, useValue: mockRouter },
      ],
    });
  });

  it('returns true when user is not authenticated', () => {
    mockAuth.isAuthenticated.mockReturnValue(false);

    const result = TestBed.runInInjectionContext(() =>
      noAuthGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(result).toBe(true);
  });

  it('redirects to /posts when user is already authenticated', () => {
    mockAuth.isAuthenticated.mockReturnValue(true);
    const fakeTree = {} as UrlTree;
    mockRouter.createUrlTree.mockReturnValue(fakeTree);

    const result = TestBed.runInInjectionContext(() =>
      noAuthGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );

    expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/posts']);
    expect(result).toBe(fakeTree);
  });
});
