import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/auth/auth.service';
import type { User } from '../../login/domain/login.model';
import { USER_REPOSITORY } from '../../login/domain/user.repository';
import { POST_REPOSITORY } from '../domain/post.repository';
import type { Post, PostWithAuthor } from '../domain/post.model';

@Injectable({ providedIn: 'root' })
export class PostsFacade {
  private readonly repo = inject(POST_REPOSITORY);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly usersResource = inject(USER_REPOSITORY).usersResource;

  // ── Raw data via httpResource (owned by infrastructure) ──────────────────────
  private readonly tagsResource = this.repo.tagsResource;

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

  readonly pageSize = 9;

  // ── Server-side paged resource (rxResource owned by repo, params derived here) ─
  private readonly postsPageResource = this.repo.createPostsPageResource(() => ({
    page: this.currentPage(),
    limit: this.pageSize,
    userId: this.authorFilter() ?? undefined,
    tag: this.tagFilter() ?? undefined,
    query: this.searchQuery() || undefined,
  }));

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
  readonly availableTags = computed<string[]>(() => this.tagsResource.value() ?? []);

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

  // ── Single-post state (used by detail/form pages) ────────────────────────────
  readonly selectedPostId = signal<number | null>(null);

  private readonly selectedPostResource = rxResource<Post | null, number | null>({
    params: () => this.selectedPostId(),
    stream: ({ params: id }) => {
      if (id === null) return of(null);
      return this.repo.getById(id);
    },
  });

  readonly selectedPost = computed(() => this.selectedPostResource.value() ?? null);
  readonly selectedPostLoading = computed(() => this.selectedPostResource.isLoading());
  readonly selectedPostError = computed(() => this.selectedPostResource.error());

  setSelectedPostId(id: number | null): void {
    this.selectedPostId.set(id);
  }

  reloadSelectedPost(): void {
    this.selectedPostResource.reload();
  }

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
    return this.authService.currentUser()?.id === resourceUserId;
  }

  async createPost(post: Omit<Post, 'id'>): Promise<void> {
    await this.repo.create(post);
    this.postsPageResource.reload();
    this.tagsResource.reload();
  }

  async updatePost(id: number, post: Partial<Post>): Promise<void> {
    await this.repo.update(id, post);
    this.postsPageResource.reload();
    this.tagsResource.reload();
  }

  async deletePost(id: number): Promise<void> {
    await this.repo.delete(id);
    this.postsPageResource.reload();
    this.tagsResource.reload();
  }
}
