import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AUTH_REPOSITORY } from '../domain/auth.repository';
import type { Credentials } from '../domain/login.model';
import { AuthService } from '../../../core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class LoginFacade {
  private readonly repo = inject(AUTH_REPOSITORY);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  async login(credentials: Credentials): Promise<void> {
    // TODO: implement login flow
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const user = await this.repo.login(credentials);
      const token = `static-token-${user.id}`;
      this.authService.setSession(user, token);
      await this.router.navigate(['/posts']);
    } catch {
      this.error.set('Invalid name or password');
    } finally {
      this.isLoading.set(false);
    }
  }
}
