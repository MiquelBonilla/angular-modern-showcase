import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { of } from 'rxjs';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../auth/auth.service';

describe('authInterceptor', () => {
  const tokenSignal = signal<string | null>(null);
  const mockAuth = { token: tokenSignal };
  const mockNext = vi.fn().mockReturnValue(of(null));

  beforeEach(() => {
    vi.clearAllMocks();
    tokenSignal.set(null);
    mockNext.mockReturnValue(of(null));

    TestBed.configureTestingModule({
      providers: [{ provide: AuthService, useValue: mockAuth }],
    });
  });

  it('forwards request unchanged when no token', () => {
    tokenSignal.set(null);
    const req = new HttpRequest('GET', '/api/posts');

    TestBed.runInInjectionContext(() => authInterceptor(req, mockNext));

    expect(mockNext).toHaveBeenCalledWith(req);
    const forwarded: HttpRequest<unknown> = mockNext.mock.calls[0][0];
    expect(forwarded.headers.has('Authorization')).toBe(false);
  });

  it('attaches Authorization header when token is present', () => {
    tokenSignal.set('abc-123');
    const req = new HttpRequest('GET', '/api/posts');

    TestBed.runInInjectionContext(() => authInterceptor(req, mockNext));

    const forwarded: HttpRequest<unknown> = mockNext.mock.calls[0][0];
    expect(forwarded.headers.get('Authorization')).toBe('Bearer abc-123');
  });

  it('does not mutate original request when attaching token', () => {
    tokenSignal.set('abc-123');
    const req = new HttpRequest('GET', '/api/posts');

    TestBed.runInInjectionContext(() => authInterceptor(req, mockNext));

    expect(req.headers.has('Authorization')).toBe(false);
  });
});
