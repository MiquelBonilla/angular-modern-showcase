import { InjectionToken } from '@angular/core';
import type { HttpResourceRef } from '@angular/common/http';
import type { User } from '../../login/domain/login.model';
import type { Comment, Post, PostsPage, PostsPageParams } from './post.model';

export interface IPostRepository {
  readonly postsResource: HttpResourceRef<Post[]>;
  readonly usersResource: HttpResourceRef<User[]>;
  getAll(): Promise<Post[]>;
  getPostsPage(params: PostsPageParams): Promise<PostsPage>;
  getById(id: number): Promise<Post>;
  create(post: Omit<Post, 'id'>): Promise<Post>;
  update(id: number, post: Partial<Post>): Promise<Post>;
  delete(id: number): Promise<void>;
  getCommentsPaged(postId: number, page: number, limit: number): Promise<Comment[]>;
  createComment(comment: Omit<Comment, 'id'>): Promise<Comment>;
  updateComment(commentId: number, body: string): Promise<Comment>;
  deleteComment(commentId: number): Promise<void>;
  getUsers(): Promise<User[]>;
}

export const POST_REPOSITORY = new InjectionToken<IPostRepository>('POST_REPOSITORY');
