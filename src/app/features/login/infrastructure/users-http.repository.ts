import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import type { User } from '../domain/login.model';
import type { IUserRepository } from '../domain/user.repository';
import type { UserDto } from './user.dto';
import { mapUserDtoToUser } from './user.mapper';
import { createHttpResourceList } from '../../../shared/http/http-resource.helpers';

@Injectable()
export class UsersHttpRepository implements IUserRepository {
  readonly usersResource = createHttpResourceList<UserDto, User>(
    () => `${environment.apiUrl}/users`,
    { map: mapUserDtoToUser },
  );
}
