import { InjectionToken } from '@angular/core';
import type { HttpResourceRef } from '@angular/common/http';
import type { User } from './login.model';

export interface IUserRepository {
  readonly usersResource: HttpResourceRef<User[]>;
}

export const USER_REPOSITORY = new InjectionToken<IUserRepository>('USER_REPOSITORY');
