import { Injectable, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import type { User } from '../../login/domain/login.model';
import { USER_REPOSITORY } from '../../login/domain/user.repository';
import { COMMENT_REPOSITORY } from '../domain/comment.repository';
import type { Comment, CommentWithAuthor } from '../domain/comment.model';

@Injectable({ providedIn: 'root' })
export class CommentsFacade {
  private readonly repo = inject(COMMENT_REPOSITORY);
  private readonly authService = inject(AuthService);
  private readonly usersResource = inject(USER_REPOSITORY).usersResource;

  private readonly COMMENTS_LIMIT = 5;

  readonly commentsPostId = signal<number | null>(null);

  private readonly commentsPage = linkedSignal(() => {
    this.commentsPostId();
    return 1;
  });

  readonly allComments = signal<Comment[]>([]);
  readonly hasMoreComments = signal(false);

  private readonly commentsPageResource = rxResource<
    Comment[],
    { postId: number | null; page: number }
  >({
    params: () => ({
      postId: this.commentsPostId(),
      page: this.commentsPage(),
    }),
    stream: ({ params }) => {
      if (params.postId === null) return of([] as Comment[]);
      return this.repo.getCommentsPaged(params.postId, params.page, this.COMMENTS_LIMIT);
    },
  });

  readonly commentsLoading = computed(() => this.commentsPageResource.isLoading());

  readonly allCommentsWithAuthor = computed<CommentWithAuthor[]>(() => {
    const userMap = new Map<number, User>((this.usersResource.value() ?? []).map((u) => [u.id, u]));
    return this.allComments().map((c) => ({
      ...c,
      author: {
        id: c.userId,
        name: userMap.get(c.userId)?.name ?? 'Unknown',
        avatar: userMap.get(c.userId)?.avatar,
      },
    }));
  });

  constructor() {
    effect(() => {
      if (this.commentsPageResource.isLoading()) return;
      const data = this.commentsPageResource.value();
      if (data === undefined) return;
      const page = this.commentsPage();

      if (page === 1) {
        this.allComments.set(data);
      } else {
        this.allComments.update((prev) => {
          const unique = data.filter((c) => !prev.some((e) => e.id === c.id));
          if (unique.length === 0) {
            this.hasMoreComments.set(false);
            return prev;
          }
          return [...prev, ...unique];
        });
      }
      this.hasMoreComments.set(data.length >= this.COMMENTS_LIMIT);
    });
  }

  loadNextCommentsPage(): void {
    if (this.hasMoreComments() && !this.commentsLoading()) {
      this.commentsPage.update((p) => p + 1);
    }
  }

  async createComment(body: string, postId: number): Promise<void> {
    const currentUser = this.authService.currentUser();
    if (!currentUser) throw new Error('Usuario no autenticado');
    const tempId = -Date.now();
    const tempComment: Comment = {
      id: tempId,
      body,
      postId: Number(postId),
      userId: Number(currentUser.id),
      createdAt: new Date().toISOString(),
    };
    this.allComments.update((prev) => [...prev, tempComment]);
    try {
      const real = await this.repo.createComment({
        body,
        postId: Number(postId),
        userId: Number(currentUser.id),
        createdAt: tempComment.createdAt,
      });
      this.allComments.update((prev) => prev.map((c) => (c.id === tempId ? real : c)));
    } catch (err) {
      this.allComments.update((prev) => prev.filter((c) => c.id !== tempId));
      throw err;
    }
  }

  async updateComment(commentId: number, body: string): Promise<void> {
    const backup = this.allComments();
    this.allComments.update((prev) => prev.map((c) => (c.id === commentId ? { ...c, body } : c)));
    try {
      const real = await this.repo.updateComment(commentId, body);
      this.allComments.update((prev) => prev.map((c) => (c.id === commentId ? real : c)));
    } catch (err) {
      this.allComments.set(backup);
      throw err;
    }
  }

  async deleteComment(commentId: number): Promise<void> {
    const backup = this.allComments();
    this.allComments.update((prev) => prev.filter((c) => c.id !== commentId));
    try {
      await this.repo.deleteComment(commentId);
    } catch (err) {
      this.allComments.set(backup);
      throw err;
    }
  }

  isOwner(resourceUserId: number): boolean {
    return this.authService.currentUser()?.id === resourceUserId;
  }
}
