import type { Comment } from '../domain/comment.model';
import type { CommentDto } from './comment.dto';

export const mapCommentDtoToComment = (dto: CommentDto): Comment => ({
  id: Number(dto.id),
  postId: Number(dto.postId),
  userId: Number(dto.userId),
  body: dto.body,
});
