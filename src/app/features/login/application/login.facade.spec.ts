import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LoginFacade } from './login.facade';
import { AUTH_REPOSITORY } from '../domain/auth.repository';
import { AuthService } from '../../../core/auth/auth.service';
import type { Credentials, User } from '../domain/login.model';

function makeUser(id: number): User {
  return { id, name: `user${id}`, password: 'pw' };
}

const CREDENTIALS: Credentials = { name: 'alice', password: 'secret' };

describe('LoginFacade', () => {
  const mockRepo = { login: vi.fn() };
  const mockAuth = { setSession: vi.fn() };
  const mockRouter = { navigateByUrl: vi.fn().mockResolvedValue(true) };

  beforeEach(() => {
    vi.clearAllMocks();
    mockRouter.navigateByUrl.mockResolvedValue(true);

    TestBed.configureTestingModule({
      providers: [
        LoginFacade,
        { provide: AUTH_REPOSITORY, useValue: mockRepo },
        { provide: AuthService, useValue: mockAuth },
        { provide: Router, useValue: mockRouter },
      ],
    });
  });

  // ── initial state ──────────────────────────────────────────────────────────

  describe('initial state', () => {
    it('isLoading starts false', () => {
      const facade = TestBed.inject(LoginFacade);
      expect(facade.isLoading()).toBe(false);
    });

    it('error starts null', () => {
      const facade = TestBed.inject(LoginFacade);
      expect(facade.error()).toBeNull();
    });
  });

  // ── login success ──────────────────────────────────────────────────────────

  describe('login() — success', () => {
    it('calls repo.login with provided credentials', async () => {
      mockRepo.login.mockResolvedValue(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(mockRepo.login).toHaveBeenCalledWith(CREDENTIALS);
    });

    it('calls authService.setSession with user and derived token', async () => {
      const user = makeUser(7);
      mockRepo.login.mockResolvedValue(user);
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(mockAuth.setSession).toHaveBeenCalledWith(user, 'static-token-7');
    });

    it('navigates to default returnUrl /posts', async () => {
      mockRepo.login.mockResolvedValue(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/posts');
    });

    it('navigates to custom returnUrl when provided', async () => {
      mockRepo.login.mockResolvedValue(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS, '/posts/42');

      expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/posts/42');
    });

    it('isLoading is false after success', async () => {
      mockRepo.login.mockResolvedValue(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(facade.isLoading()).toBe(false);
    });

    it('error remains null after success', async () => {
      mockRepo.login.mockResolvedValue(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(facade.error()).toBeNull();
    });
  });

  // ── login error ────────────────────────────────────────────────────────────

  describe('login() — error', () => {
    it('sets error signal on repo failure', async () => {
      mockRepo.login.mockRejectedValue(new Error('401'));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(facade.error()).toBe('Invalid name or password');
    });

    it('isLoading is false after error', async () => {
      mockRepo.login.mockRejectedValue(new Error('401'));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(facade.isLoading()).toBe(false);
    });

    it('does not navigate on failure', async () => {
      mockRepo.login.mockRejectedValue(new Error('401'));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);

      expect(mockRouter.navigateByUrl).not.toHaveBeenCalled();
    });
  });

  // ── error reset ────────────────────────────────────────────────────────────

  describe('login() — error reset', () => {
    it('clears previous error before each attempt', async () => {
      mockRepo.login.mockRejectedValueOnce(new Error('401'));
      mockRepo.login.mockResolvedValueOnce(makeUser(1));
      const facade = TestBed.inject(LoginFacade);

      await facade.login(CREDENTIALS);
      expect(facade.error()).toBe('Invalid name or password');

      await facade.login(CREDENTIALS);
      expect(facade.error()).toBeNull();
    });
  });
});
