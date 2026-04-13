import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import type { User } from '../../login/domain/login.model';
import type { Comment, Post } from '../domain/post.model';
import type { IPostRepository } from '../domain/post.repository';

@Injectable()
export class PostHttpRepository implements IPostRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  async getAll(): Promise<Post[]> {
    return firstValueFrom(this.http.get<Post[]>(`${this.baseUrl}/posts`));
  }

  async getById(id: number): Promise<Post> {
    return firstValueFrom(this.http.get<Post>(`${this.baseUrl}/posts/${id}`));
  }

  async create(post: Omit<Post, 'id'>): Promise<Post> {
    return firstValueFrom(this.http.post<Post>(`${this.baseUrl}/posts`, post));
  }

  async update(id: number, post: Partial<Post>): Promise<Post> {
    return firstValueFrom(this.http.patch<Post>(`${this.baseUrl}/posts/${id}`, post));
  }

  async delete(id: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.baseUrl}/posts/${id}`));
  }

  async getComments(postId: number): Promise<Comment[]> {
    return firstValueFrom(
      this.http.get<Comment[]>(`${this.baseUrl}/comments`, { params: { postId } }),
    );
  }

  async createComment(comment: Omit<Comment, 'id'>): Promise<Comment> {
    return firstValueFrom(this.http.post<Comment>(`${this.baseUrl}/comments`, comment));
  }

  async deleteComment(commentId: number): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.baseUrl}/comments/${commentId}`));
  }

  async getUsers(): Promise<User[]> {
    return firstValueFrom(this.http.get<User[]>(`${this.baseUrl}/users`));
  }
}
