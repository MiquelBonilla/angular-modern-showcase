import type { User } from '../domain/login.model';
import type { UserDto } from './user.dto';

export const mapUserDtoToUser = (dto: UserDto): User => ({
  id: Number(dto.id),
  name: dto.name,
  password: dto.password,
  email: dto.email,
  avatar: dto.avatar,
});
