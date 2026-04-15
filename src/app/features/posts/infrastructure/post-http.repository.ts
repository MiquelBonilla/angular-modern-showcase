import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { User } from '../../login/domain/login.model';
import type { UserDto } from '../../login/infrastructure/user.dto';
import { mapUserDtoToUser } from '../../login/infrastructure/user.mapper';
import type { Comment, Post } from '../domain/post.model';
import type { IPostRepository } from '../domain/post.repository';
import { createHttpResourceList } from '../../../shared/http/http-resource.helpers';
import type { CommentDto, PostDto } from './post.dto';
import { mapCommentDtoToComment, mapPostDtoToPost } from './post.mapper';

@Injectable()
export class PostHttpRepository implements IPostRepository {
  private readonly http = inject(HttpClient);

  readonly postsResource = createHttpResourceList<PostDto, Post>(
    () => `${environment.apiUrl}/posts`,
    { map: mapPostDtoToPost },
  );

  readonly usersResource = createHttpResourceList<UserDto, User>(
    () => `${environment.apiUrl}/users`,
    { map: mapUserDtoToUser },
  );

  async getAll(): Promise<Post[]> {
    return firstValueFrom(this.http.get<Post[]>(`${environment.apiUrl}/posts`));
  }

  async getById(id: number): Promise<Post> {
    return firstValueFrom(this.http.get<Post>(`${environment.apiUrl}/posts/${id}`));
  }

  async create(post: Omit<Post, 'id'>): Promise<Post> {
    return firstValueFrom(this.http.post<Post>(`${environment.apiUrl}/posts`, post));
  }

  async update(id: number, post: Partial<Post>): Promise<Post> {
    return firstValueFrom(this.http.patch<Post>(`${environment.apiUrl}/posts/${id}`, post));
  }

  async delete(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${environment.apiUrl}/posts/${id}`));
  }

  async getCommentsPaged(postId: number, page: number, limit: number): Promise<Comment[]> {
    const response = await firstValueFrom(
      this.http.get<{ data: Comment[]; items: number; next: number | null }>(
        `${environment.apiUrl}/comments`,
        { params: { postId, _page: page, _per_page: limit } },
      ),
    );
    return response.data ?? [];
  }

  async createComment(comment: Omit<Comment, 'id'>): Promise<Comment> {
    return firstValueFrom(this.http.post<Comment>(`${environment.apiUrl}/comments`, comment));
  }

  async deleteComment(commentId: number): Promise<void> {
    return firstValueFrom(
      this.http.delete<void>(`${environment.apiUrl}/comments/${commentId}`),
    );
  }

  async getUsers(): Promise<User[]> {
    return firstValueFrom(this.http.get<User[]>(`${environment.apiUrl}/users`));
  }
}
