import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { Comment } from '../domain/comment.model';
import type { ICommentRepository } from '../domain/comment.repository';
import type { CommentDto } from './comment.dto';
import { mapCommentDtoToComment } from './comment.mapper';

@Injectable()
export class CommentHttpRepository implements ICommentRepository {
  private readonly http = inject(HttpClient);

  async getCommentsPaged(postId: number, page: number, limit: number): Promise<Comment[]> {
    const dtos = await firstValueFrom(
      this.http.get<CommentDto[]>(`${environment.apiUrl}/comments`, {
        params: { postId, _page: page, _limit: limit },
      }),
    );
    return (dtos ?? []).map(mapCommentDtoToComment);
  }

  async createComment(comment: Omit<Comment, 'id'>): Promise<Comment> {
    const dto = await firstValueFrom(
      this.http.post<CommentDto>(`${environment.apiUrl}/comments`, comment),
    );
    return mapCommentDtoToComment(dto);
  }

  async updateComment(commentId: number, body: string): Promise<Comment> {
    const dto = await firstValueFrom(
      this.http.patch<CommentDto>(`${environment.apiUrl}/comments/${commentId}`, { body }),
    );
    return mapCommentDtoToComment(dto);
  }

  async deleteComment(commentId: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${environment.apiUrl}/comments/${commentId}`),
    );
  }
}
