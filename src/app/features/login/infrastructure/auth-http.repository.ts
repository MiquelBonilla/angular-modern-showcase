import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import type { Credentials, User } from '../domain/login.model';
import type { IAuthRepository } from '../domain/auth.repository';

@Injectable()
export class AuthHttpRepository implements IAuthRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000';

  async login(credentials: Credentials): Promise<User> {
    // TODO: query /users?name=&password= and validate match
    const users = await firstValueFrom(
      this.http.get<User[]>(`${this.baseUrl}/users`, {
        params: { name: credentials.name, password: credentials.password },
      }),
    );

    if (!users.length) {
      throw new Error('Invalid credentials');
    }

    return users[0];
  }
}
