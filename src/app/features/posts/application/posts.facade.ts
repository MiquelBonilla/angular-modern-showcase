import { Injectable, computed, effect, inject, linkedSignal, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import type { User } from '../../login/domain/login.model';
import { POST_REPOSITORY } from '../domain/post.repository';
import type { Comment, CommentWithAuthor, Post, PostWithAuthor, PostsPage, PostsPageParams } from '../domain/post.model';

@Injectable({ providedIn: 'root' })
export class PostsFacade {
  private readonly repo = inject(POST_REPOSITORY);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // ── Raw data via httpResource (owned by infrastructure) ──────────────────────
  private readonly postsResource = this.repo.postsResource; // all posts — for filter options only
  private readonly usersResource = this.repo.usersResource;

  // ── Filter signals ───────────────────────────────────────────────────────────
  readonly searchQuery = signal('');
  readonly authorFilter = signal<number | null>(null);
  readonly tagFilter = signal<string | null>(null);

  // ── Pagination — linkedSignal resets page to 1 when any filter changes ───────
  readonly currentPage = linkedSignal(() => {
    this.searchQuery();
    this.authorFilter();
    this.tagFilter();
    return 1;
  });

  readonly pageSize = 6;

  // ── Server-side paged resource ───────────────────────────────────────────────
  private readonly postsPageResource = resource<PostsPage, PostsPageParams>({
    params: () => ({
      page: this.currentPage(),
      limit: this.pageSize,
      userId: this.authorFilter() ?? undefined,
      tag: this.tagFilter() ?? undefined,
      query: this.searchQuery() || undefined,
    }),
    loader: ({ params }) => this.repo.getPostsPage(params),
  });

  // ── Derived: paginated posts enriched with author data ───────────────────────
  readonly paginatedPosts = computed<PostWithAuthor[]>(() => {
    const posts = this.postsPageResource.value()?.posts ?? [];
    const users = this.usersResource.value() ?? [];
    const userMap = new Map<number, User>(users.map((u) => [u.id, u]));
    return posts.map((p) => ({
      ...p,
      author: {
        id: p.userId,
        name: userMap.get(p.userId)?.name ?? 'Unknown',
        avatar: userMap.get(p.userId)?.avatar,
      },
    }));
  });

  // ── Derived: pagination ──────────────────────────────────────────────────────
  readonly totalFiltered = computed(() => this.postsPageResource.value()?.total ?? 0);

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalFiltered() / this.pageSize)),
  );

  readonly shownCount = computed(() =>
    Math.min(this.currentPage() * this.pageSize, this.totalFiltered()),
  );

  // ── Derived: filter options ──────────────────────────────────────────────────
  readonly availableTags = computed<string[]>(() => {
    const all = (this.postsResource.value() ?? []).flatMap((p) => p.tags ?? []);
    return [...new Set(all)].sort();
  });

  readonly users = computed<User[]>(() => this.usersResource.value() ?? []);

  // ── Loading / error ──────────────────────────────────────────────────────────
  readonly isLoading = computed(
    () => this.postsPageResource.isLoading() || this.usersResource.isLoading(),
  );

  readonly error = computed<string | null>(() => {
    if (this.postsPageResource.error()) return 'No se pudieron cargar los posts';
    if (this.usersResource.error()) return 'No se pudieron cargar los usuarios';
    return null;
  });

  // ── Single-post prefetch cache ────────────────────────────────────────────────
  private readonly prefetchCache = new Map<number, Post>();

  /** Fire-and-forget. Safe to call multiple times for same id. */
  async prefetchPost(id: number): Promise<void> {
    if (this.prefetchCache.has(id)) return;
    try {
      const post = await this.repo.getById(id);
      this.prefetchCache.set(id, post);
    } catch (err) {
      console.error(`[prefetch] Failed to prefetch post ${id}:`, err);
    }
  }

  // ── Single-post state (used by detail/form pages) ────────────────────────────
  readonly selectedPost = signal<Post | null>(null);

  readonly selectedPostWithAuthor = computed<PostWithAuthor | null>(() => {
    const post = this.selectedPost();
    if (!post) return null;
    const users = this.usersResource.value() ?? [];
    const userMap = new Map<number, User>(users.map((u) => [u.id, u]));
    return {
      ...post,
      author: {
        id: post.userId,
        name: userMap.get(post.userId)?.name ?? 'Unknown',
        avatar: userMap.get(post.userId)?.avatar,
      },
    };
  });

  // ── Comments pagination ───────────────────────────────────────────────────────
  private readonly COMMENTS_LIMIT = 5;

  readonly commentsPostId = signal<number | null>(null);

  private readonly commentsPage = linkedSignal(() => {
    this.commentsPostId();
    return 1;
  });

  readonly allComments = signal<Comment[]>([]);
  readonly hasMoreComments = signal(false);
  readonly commentsLoading = signal(false);

  readonly allCommentsWithAuthor = computed<CommentWithAuthor[]>(() => {
    const userMap = new Map<number, User>(
      (this.usersResource.value() ?? []).map((u) => [u.id, u]),
    );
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
    effect(async () => {
      const postId = this.commentsPostId();
      const page = this.commentsPage();
      if (postId === null) return;

      this.commentsLoading.set(true);
      try {
        const data = await this.repo.getCommentsPaged(postId, page, this.COMMENTS_LIMIT);
        let addedCount = data.length;

        if (page === 1) {
          this.allComments.set(data);
        } else {
          this.allComments.update((prev) => {
            // Filtramos para evitar meter comentarios que ya existen en el array
            const uniqueData = data.filter(
              (newComment) => !prev.some((existing) => existing.id === newComment.id)
            );
            addedCount = uniqueData.length;
            return [...prev, ...uniqueData];
          });
        }

        // Cortafuegos contra bucles infinitos:
        // Si pedimos una página > 1 pero todos los datos eran repetidos (addedCount === 0),
        // significa que el backend ya no tiene datos nuevos. Apagamos la paginación.
        if (page > 1 && addedCount === 0) {
          this.hasMoreComments.set(false);
        } else {
          this.hasMoreComments.set(data.length >= this.COMMENTS_LIMIT);
        }
      } catch (error) {
        console.error('Error cargando comentarios:', error);
        this.hasMoreComments.set(false);
      } finally {
        this.commentsLoading.set(false);
      }
    });
  }

  // ── Filter mutators ──────────────────────────────────────────────────────────
  setSearchQuery(q: string): void {
    this.searchQuery.set(q);
  }

  setAuthorFilter(id: number | null): void {
    this.authorFilter.set(id);
  }

  setTagFilter(tag: string | null): void {
    this.tagFilter.set(tag);
  }

  setPage(page: number): void {
    this.currentPage.set(page);
  }

  // ── Auth ─────────────────────────────────────────────────────────────────────
  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  isOwner(resourceUserId: number): boolean {
    console.log(resourceUserId)
    console.log(Number(this.authService.currentUser()?.id))
    console.log(this.authService.currentUser()?.id === resourceUserId)
    return this.authService.currentUser()?.id === resourceUserId;
  }

  // ── Single-post operations (used by detail/form pages) ───────────────────────
  async loadPost(id: number): Promise<void> {
    const cached = this.prefetchCache.get(id);
    if (cached) {
      this.selectedPost.set(cached);
      return;
    }
    this.selectedPost.set(null);
    try {
      const post = await this.repo.getById(id);
      this.selectedPost.set(post);
    } catch {
      // error handled by callers
    }
  }

  async createPost(post: Omit<Post, 'id'>): Promise<void> {
    await this.repo.create(post);
    this.postsPageResource.reload();
    this.postsResource.reload();
  }

  async updatePost(id: number, post: Partial<Post>): Promise<void> {
    await this.repo.update(id, post);
    this.postsPageResource.reload();
    this.postsResource.reload();
  }

  async deletePost(id: number): Promise<void> {
    await this.repo.delete(id);
    this.postsPageResource.reload();
    this.postsResource.reload();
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

  async deleteComment(commentId: number, _postId: number): Promise<void> {
    await this.repo.deleteComment(commentId);
    this.allComments.update((prev) => prev.filter((c) => c.id !== commentId));
  }
}
