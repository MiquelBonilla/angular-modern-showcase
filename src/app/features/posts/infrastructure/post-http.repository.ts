import { Injectable, Injector, inject } from '@angular/core';
import type { ResourceRef } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import { rxResource } from '@angular/core/rxjs-interop';
import { httpResource } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import type { Post, PostsPage, PostsPageParams } from '../domain/post.model';
import type { IPostRepository } from '../domain/post.repository';
import type { PostDto } from './post.dto';
import { mapPostDtoToPost } from './post.mapper';

@Injectable()
export class PostHttpRepository implements IPostRepository {
  private readonly http = inject(HttpClient);
  private readonly injector = inject(Injector);

  readonly tagsResource = httpResource<string[]>(
    () => `${environment.apiUrl}/posts`,
    {
      defaultValue: [],
      parse: (data: unknown): string[] => {
        if (!Array.isArray(data)) return [];
        const all = (data as PostDto[]).flatMap((p) => p.tags ?? []);
        return [...new Set(all)].sort();
      },
    },
  );

  createPostsPageResource(params: () => PostsPageParams): ResourceRef<PostsPage> {
    return rxResource<PostsPage, PostsPageParams>({
      injector: this.injector,
      defaultValue: { posts: [], total: 0 },
      params,
      stream: ({ params: p }) => {
        let httpParams = new HttpParams()
          .set('_page', p.page)
          .set('_limit', p.limit);

        if (p.userId != null) httpParams = httpParams.set('userId', p.userId);
        if (p.tag) httpParams = httpParams.set('tags_like', p.tag);
        if (p.query) httpParams = httpParams.set('q', p.query);

        return this.http
          .get<PostDto[]>(`${environment.apiUrl}/posts`, {
            params: httpParams,
            observe: 'response',
          })
          .pipe(
            map((response) => ({
              posts: (response.body ?? []).map(mapPostDtoToPost),
              total: Number(response.headers.get('X-Total-Count') ?? 0),
            })),
          );
      },
    });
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
}
