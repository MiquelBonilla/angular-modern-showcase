import { InjectionToken } from '@angular/core';
import type { Credentials, User } from './login.model';

export interface IAuthRepository {
  login(credentials: Credentials): Promise<User>;
}

export const AUTH_REPOSITORY = new InjectionToken<IAuthRepository>('AUTH_REPOSITORY');
