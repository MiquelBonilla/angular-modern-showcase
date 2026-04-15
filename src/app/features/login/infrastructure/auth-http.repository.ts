import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Credentials, User } from '../domain/login.model';
import type { IAuthRepository } from '../domain/auth.repository';
import { mapUserDtoToUser } from './user.mapper';
import { UserDto } from './user.dto';

@Injectable()
export class AuthHttpRepository implements IAuthRepository {
  private readonly http = inject(HttpClient);

  async login(credentials: Credentials): Promise<User> {
    const users = await firstValueFrom(
      this.http
        .get<UserDto[]>(`${environment.apiUrl}/users`, {
          params: { name: credentials.name, password: credentials.password },
        })
        .pipe(map((dtos: UserDto[]) => dtos.map((dto) => mapUserDtoToUser(dto)))),
    );
    if (!users.length) {
      throw new Error('Invalid credentials');
    }

    return users[0];
  }
}
