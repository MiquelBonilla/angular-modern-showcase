import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { User } from '../../login/domain/login.model';
import type { UserDto } from '../../login/infrastructure/user.dto';
import { mapUserDtoToUser } from '../../login/infrastructure/user.mapper';
import type { Comment, Post, PostsPage, PostsPageParams } from '../domain/post.model';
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

  async getPostsPage(params: PostsPageParams): Promise<PostsPage> {
    let httpParams = new HttpParams()
      .set('_page', params.page)
      .set('_limit', params.limit);

    if (params.userId != null) httpParams = httpParams.set('userId', params.userId);
    if (params.tag) httpParams = httpParams.set('tags_like', params.tag);
    if (params.query) httpParams = httpParams.set('q', params.query);

    const response = await firstValueFrom(
      this.http.get<PostDto[]>(`${environment.apiUrl}/posts`, {
        params: httpParams,
        observe: 'response',
      }),
    );
    const total = Number(response.headers.get('X-Total-Count') ?? 0);
    const posts = (response.body ?? []).map(mapPostDtoToPost);
    return { posts, total };
  }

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
    const dtos = await firstValueFrom(
      this.http.get<CommentDto[]>(
        `${environment.apiUrl}/comments`,
        { params: { postId, _page: page, _limit: limit } },
      ),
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

  async getUsers(): Promise<User[]> {
    return firstValueFrom(this.http.get<User[]>(`${environment.apiUrl}/users`));
  }
}
