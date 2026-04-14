import type { Comment, Post } from '../domain/post.model';
import type { CommentDto, PostDto } from './post.dto';

export const mapPostDtoToPost = (dto: PostDto): Post => ({
  id: Number(dto.id),
  userId: Number(dto.userId),
  title: dto.title,
  body: dto.body,
  tags: dto.tags,
  createdAt: dto.createdAt,
});

export const mapCommentDtoToComment = (dto: CommentDto): Comment => ({
  id: Number(dto.id),
  postId: Number(dto.postId),
  userId: Number(dto.userId),
  body: dto.body,
});
