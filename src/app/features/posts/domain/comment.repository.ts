import { InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';
import type { Comment } from './comment.model';

export interface ICommentRepository {
  getCommentsPaged(postId: number, page: number, limit: number): Observable<Comment[]>;
  createComment(comment: Omit<Comment, 'id'>): Promise<Comment>;
  updateComment(commentId: number, body: string): Promise<Comment>;
  deleteComment(commentId: number): Promise<void>;
}

export const COMMENT_REPOSITORY = new InjectionToken<ICommentRepository>('COMMENT_REPOSITORY');
