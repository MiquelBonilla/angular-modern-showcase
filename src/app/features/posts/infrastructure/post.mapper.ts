import type { Post } from '../domain/post.model';
import type { PostDto } from './post.dto';

export const mapPostDtoToPost = (dto: PostDto): Post => ({
  id: Number(dto.id),
  userId: Number(dto.userId),
  title: dto.title,
  body: dto.body,
  tags: dto.tags,
  createdAt: dto.createdAt,
});
