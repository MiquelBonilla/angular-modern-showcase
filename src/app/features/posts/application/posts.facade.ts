import { Injectable, inject, signal } from '@angular/core';
import { POST_REPOSITORY } from '../domain/post.repository';
import type { Comment, Post } from '../domain/post.model';
import { AuthService } from '../../../core/auth/auth.service';

@Injectable({ providedIn: 'root' })
export class PostsFacade {
  private readonly repo = inject(POST_REPOSITORY);
  private readonly authService = inject(AuthService);

  readonly posts = signal<Post[]>([]);
  readonly selectedPost = signal<Post | null>(null);
  readonly comments = signal<Comment[]>([]);
  readonly isLoading = signal(false);
  readonly error = signal<string | null>(null);

  async loadPosts(): Promise<void> {
    // TODO: implement with httpResource
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const posts = await this.repo.getAll();
      this.posts.set(posts);
    } catch {
      this.error.set('Failed to load posts');
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadPost(id: number): Promise<void> {
    // TODO: implement
    this.isLoading.set(true);
    this.error.set(null);
    try {
      const post = await this.repo.getById(id);
      this.selectedPost.set(post);
    } catch {
      this.error.set('Failed to load post');
    } finally {
      this.isLoading.set(false);
    }
  }

  async createPost(post: Omit<Post, 'id'>): Promise<void> {
    // TODO: implement
    await this.repo.create(post);
  }

  async updatePost(id: number, post: Partial<Post>): Promise<void> {
    // TODO: implement with ownership check
    await this.repo.update(id, post);
  }

  async deletePost(id: number): Promise<void> {
    // TODO: implement with ownership check
    await this.repo.delete(id);
  }

  async loadComments(postId: number): Promise<void> {
    // TODO: implement (used inside @defer)
    const comments = await this.repo.getComments(postId);
    this.comments.set(comments);
  }

  isOwner(resourceUserId: number): boolean {
    return this.authService.currentUser()?.id === resourceUserId;
  }
}
