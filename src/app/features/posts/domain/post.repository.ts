import { InjectionToken } from '@angular/core';
import type { ResourceRef } from '@angular/core';
import type { HttpResourceRef } from '@angular/common/http';
import type { Observable } from 'rxjs';
import type { Post, PostsPage, PostsPageParams } from './post.model';

export interface IPostRepository {
  readonly tagsResource: HttpResourceRef<string[]>;
  createPostsPageResource(params: () => PostsPageParams): ResourceRef<PostsPage>;
  getById(id: number): Observable<Post>;
  create(post: Omit<Post, 'id'>): Promise<Post>;
  update(id: number, post: Partial<Post>): Promise<Post>;
  delete(id: number): Promise<void>;
}

export const POST_REPOSITORY = new InjectionToken<IPostRepository>('POST_REPOSITORY');
