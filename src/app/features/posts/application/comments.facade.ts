import {
  Injectable,
  computed,
  effect,
  inject,
  linkedSignal,
  resource,
  signal,
} from '@angular/core';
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

  private readonly commentsPageResource = resource({
    params: () => ({
      postId: this.commentsPostId(),
      page: this.commentsPage(),
    }),
    loader: ({ params }) => {
      if (params.postId === null) return Promise.resolve([] as Comment[]);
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
    const newComment = await this.repo.createComment({
      body,
      postId: Number(postId),
      userId: Number(currentUser.id),
      createdAt: new Date().toISOString(),
    });
    this.allComments.update((prev) => [...prev, newComment]);
  }

  async updateComment(commentId: number, body: string): Promise<void> {
    const updated = await this.repo.updateComment(commentId, body);
    this.allComments.update((prev) => prev.map((c) => (c.id === commentId ? updated : c)));
  }

  async deleteComment(commentId: number): Promise<void> {
    await this.repo.deleteComment(commentId);
    this.allComments.update((prev) => prev.filter((c) => c.id !== commentId));
  }

  isOwner(resourceUserId: number): boolean {
    return this.authService.currentUser()?.id === resourceUserId;
  }
}
