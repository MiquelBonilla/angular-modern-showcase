import { Injectable, computed, inject, linkedSignal, signal } from '@angular/core';
import { Router } from '@angular/router';
import { httpResource } from '@angular/common/http';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../../environments/environment';
import type { User } from '../../login/domain/login.model';
import { POST_REPOSITORY } from '../domain/post.repository';
import type { Comment, Post, PostWithAuthor } from '../domain/post.model';

@Injectable({ providedIn: 'root' })
export class PostsFacade {
  private readonly repo = inject(POST_REPOSITORY);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // ── Raw data via httpResource ────────────────────────────────────────────────
  private readonly postsResource = httpResource<Post[]>(
    () => `${environment.apiUrl}/posts`,
    { defaultValue: [] },
  );

  private readonly usersResource = httpResource<User[]>(
    () => `${environment.apiUrl}/users`,
    { defaultValue: [] },
  );

  // ── Filter signals ───────────────────────────────────────────────────────────
  readonly searchQuery = signal('');
  readonly authorFilter = signal<number | null>(null);
  readonly tagFilter = signal<string | null>(null);

  // ── Pagination — linkedSignal resets page to 1 when any filter changes ───────
  readonly currentPage = linkedSignal(() => {
    // Track all filter signals so any change triggers a reset to page 1
    this.searchQuery();
    this.authorFilter();
    this.tagFilter();
    return 1;
  });

  readonly pageSize = 6;

  // ── Derived: posts enriched with author data ─────────────────────────────────
  private readonly allPostsWithAuthor = computed<PostWithAuthor[]>(() => {
    const posts = this.postsResource.value() ?? [];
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

  // ── Derived: filtered posts ──────────────────────────────────────────────────
  readonly filteredPosts = computed<PostWithAuthor[]>(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const author = this.authorFilter();
    const tag = this.tagFilter();

    return this.allPostsWithAuthor().filter((p) => {
      const matchesQuery =
        !query ||
        p.title.toLowerCase().includes(query) ||
        p.body.toLowerCase().includes(query);
      const matchesAuthor = author === null || p.userId === author;
      const matchesTag = !tag || p.tags?.includes(tag);
      return matchesQuery && matchesAuthor && matchesTag;
    });
  });

  // ── Derived: pagination ──────────────────────────────────────────────────────
  readonly totalFiltered = computed(() => this.filteredPosts().length);

  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.totalFiltered() / this.pageSize)),
  );

  readonly paginatedPosts = computed<PostWithAuthor[]>(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.filteredPosts().slice(start, start + this.pageSize);
  });

  readonly shownCount = computed(() =>
    Math.min(this.currentPage() * this.pageSize, this.totalFiltered()),
  );

  // ── Derived: filter options ──────────────────────────────────────────────────
  readonly availableTags = computed<string[]>(() => {
    const all = this.allPostsWithAuthor().flatMap((p) => p.tags ?? []);
    return [...new Set(all)].sort();
  });

  readonly users = computed<User[]>(() => this.usersResource.value() ?? []);

  // ── Loading / error ──────────────────────────────────────────────────────────
  readonly isLoading = computed(
    () => this.postsResource.isLoading() || this.usersResource.isLoading(),
  );

  readonly error = computed<string | null>(() => {
    if (this.postsResource.error()) return 'No se pudieron cargar los posts';
    if (this.usersResource.error()) return 'No se pudieron cargar los usuarios';
    return null;
  });

  // ── Single-post state (used by detail/form pages) ────────────────────────────
  readonly selectedPost = signal<Post | null>(null);
  readonly comments = signal<Comment[]>([]);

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

  // ── Single-post operations (used by detail/form pages) ───────────────────────
  async loadPost(id: number): Promise<void> {
    this.selectedPost.set(null);
    try {
      const post = await this.repo.getById(id);
      this.selectedPost.set(post);
    } catch {
      // error handled by callers
    }
  }

  async createPost(post: Omit<Post, 'id'>): Promise<void> {
    const newPost = await this.repo.create(post);
    this.postsResource.value.set([...(this.postsResource.value() ?? []), newPost]);
    this.postsResource.reload();
  }

  async updatePost(id: number, post: Partial<Post>): Promise<void> {
    const updated = await this.repo.update(id, post);
    const current = this.postsResource.value() ?? [];
    this.postsResource.value.set(current.map((p) => (p.id === id ? { ...p, ...updated } : p)));
    this.postsResource.reload();
  }

  async deletePost(id: number): Promise<void> {
    await this.repo.delete(id);
    const current = this.postsResource.value() ?? [];
    this.postsResource.value.set(current.filter((p) => p.id !== id));
    this.postsResource.reload();
  }

  async loadComments(postId: number): Promise<void> {
    const comments = await this.repo.getComments(postId);
    this.comments.set(comments);
  }
}
