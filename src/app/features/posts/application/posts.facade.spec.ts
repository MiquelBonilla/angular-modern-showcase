import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { PostsFacade } from './posts.facade';
import { POST_REPOSITORY } from '../domain/post.repository';
import { USER_REPOSITORY } from '../../login/domain/user.repository';
import { AuthService } from '../../../core/auth/auth.service';
import type { Post } from '../domain/post.model';
import type { User } from '../../login/domain/login.model';

function makePost(id: number, userId = 1): Post {
  return { id, userId, title: `Post ${id}`, body: `Body ${id}`, tags: ['tag1'] };
}

function makeUser(id: number, name = `user${id}`): User {
  return { id, name, password: 'pw' };
}

describe('PostsFacade', () => {
  // Controllable resource state — created once, reset in beforeEach
  const postsPageValue = signal<{ posts: Post[]; total: number } | undefined>(undefined);
  const postsPageLoading = signal(false);
  const postsPageError = signal<unknown>(null);
  const postsPageReload = vi.fn();

  const tagsValue = signal<string[] | undefined>(undefined);
  const tagsReload = vi.fn();

  const usersValue = signal<User[] | undefined>(undefined);
  const usersLoading = signal(false);
  const usersError = signal<unknown>(null);

  const currentUser = signal<User | null>(null);
  const authLogout = vi.fn();
  const routerNavigate = vi.fn();

  const mockRepo = {
    tagsResource: {
      value: tagsValue,
      isLoading: signal(false),
      error: signal(null),
      reload: tagsReload,
    },
    createPostsPageResource: vi.fn().mockReturnValue({
      value: postsPageValue,
      isLoading: postsPageLoading,
      error: postsPageError,
      reload: postsPageReload,
    }),
    getById: vi.fn().mockReturnValue(of(null)),
    create: vi.fn().mockResolvedValue(makePost(99)),
    update: vi.fn().mockResolvedValue(makePost(1)),
    delete: vi.fn().mockResolvedValue(undefined),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    postsPageValue.set(undefined);
    postsPageLoading.set(false);
    postsPageError.set(null);
    tagsValue.set(undefined);
    usersValue.set(undefined);
    usersLoading.set(false);
    usersError.set(null);
    currentUser.set(null);

    // Restore mockReturnValue after clearAllMocks resets it
    mockRepo.createPostsPageResource.mockReturnValue({
      value: postsPageValue,
      isLoading: postsPageLoading,
      error: postsPageError,
      reload: postsPageReload,
    });

    TestBed.configureTestingModule({
      providers: [
        PostsFacade,
        { provide: POST_REPOSITORY, useValue: mockRepo },
        {
          provide: USER_REPOSITORY,
          useValue: {
            usersResource: { value: usersValue, isLoading: usersLoading, error: usersError },
          },
        },
        { provide: AuthService, useValue: { currentUser, logout: authLogout } },
        { provide: Router, useValue: { navigate: routerNavigate } },
      ],
    });
  });

  // ── Filter signals ─────────────────────────────────────────────────────────

  describe('filter mutators', () => {
    it('setSearchQuery updates searchQuery signal', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setSearchQuery('angular');
      expect(facade.searchQuery()).toBe('angular');
    });

    it('setAuthorFilter updates authorFilter signal', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setAuthorFilter(5);
      expect(facade.authorFilter()).toBe(5);
    });

    it('setTagFilter updates tagFilter signal', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setTagFilter('rxjs');
      expect(facade.tagFilter()).toBe('rxjs');
    });

    it('setPage updates currentPage signal', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setPage(4);
      expect(facade.currentPage()).toBe(4);
    });
  });

  // ── currentPage — linkedSignal auto-reset ──────────────────────────────────

  describe('currentPage linkedSignal', () => {
    it('resets to 1 when searchQuery changes', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setPage(3);
      expect(facade.currentPage()).toBe(3);

      facade.setSearchQuery('hooks');
      expect(facade.currentPage()).toBe(1);
    });

    it('resets to 1 when authorFilter changes', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setPage(3);
      facade.setAuthorFilter(2);
      expect(facade.currentPage()).toBe(1);
    });

    it('resets to 1 when tagFilter changes', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setPage(2);
      facade.setTagFilter('ngrx');
      expect(facade.currentPage()).toBe(1);
    });

    it('does not reset when setPage called without filter change', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.setPage(5);
      facade.setPage(6);
      expect(facade.currentPage()).toBe(6);
    });
  });

  // ── paginatedPosts computed ────────────────────────────────────────────────

  describe('paginatedPosts', () => {
    it('enriches posts with author name from usersResource', () => {
      const facade = TestBed.inject(PostsFacade);
      usersValue.set([makeUser(1, 'Alice'), makeUser(2, 'Bob')]);
      postsPageValue.set({ posts: [makePost(10, 1), makePost(20, 2)], total: 2 });

      const result = facade.paginatedPosts();
      expect(result[0].author.name).toBe('Alice');
      expect(result[1].author.name).toBe('Bob');
    });

    it('includes author id and avatar in enriched posts', () => {
      const facade = TestBed.inject(PostsFacade);
      usersValue.set([{ id: 3, name: 'Carol', password: 'pw', avatar: 'carol.png' }]);
      postsPageValue.set({ posts: [makePost(1, 3)], total: 1 });

      const author = facade.paginatedPosts()[0].author;
      expect(author.id).toBe(3);
      expect(author.avatar).toBe('carol.png');
    });

    it('falls back to "Unknown" when author not in usersResource', () => {
      const facade = TestBed.inject(PostsFacade);
      usersValue.set([]);
      postsPageValue.set({ posts: [makePost(1, 99)], total: 1 });

      expect(facade.paginatedPosts()[0].author.name).toBe('Unknown');
    });

    it('returns empty array when postsPage value is undefined', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set(undefined);
      expect(facade.paginatedPosts()).toEqual([]);
    });
  });

  // ── Pagination computed ────────────────────────────────────────────────────

  describe('pagination computed signals', () => {
    it('totalFiltered reflects postsPage total', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set({ posts: [], total: 42 });
      expect(facade.totalFiltered()).toBe(42);
    });

    it('totalFiltered is 0 when postsPage is undefined', () => {
      const facade = TestBed.inject(PostsFacade);
      expect(facade.totalFiltered()).toBe(0);
    });

    it('totalPages = ceil(total / pageSize)', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set({ posts: [], total: 27 }); // ceil(27/9) = 3
      expect(facade.totalPages()).toBe(3);
    });

    it('totalPages is at least 1 when total is 0', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set({ posts: [], total: 0 });
      expect(facade.totalPages()).toBe(1);
    });

    it('shownCount = min(currentPage * pageSize, total)', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set({ posts: [], total: 25 });
      facade.setPage(2);
      expect(facade.shownCount()).toBe(18); // min(2*9, 25)
    });

    it('shownCount caps at total on last page', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageValue.set({ posts: [], total: 25 });
      facade.setPage(3);
      expect(facade.shownCount()).toBe(25); // min(3*9=27, 25)
    });
  });

  // ── Filter-option computed ─────────────────────────────────────────────────

  describe('filter options computed', () => {
    it('availableTags returns tagsResource value', () => {
      const facade = TestBed.inject(PostsFacade);
      tagsValue.set(['angular', 'rxjs', 'signals']);
      expect(facade.availableTags()).toEqual(['angular', 'rxjs', 'signals']);
    });

    it('availableTags returns empty array when tagsResource undefined', () => {
      const facade = TestBed.inject(PostsFacade);
      tagsValue.set(undefined);
      expect(facade.availableTags()).toEqual([]);
    });

    it('users returns usersResource value', () => {
      const facade = TestBed.inject(PostsFacade);
      usersValue.set([makeUser(1), makeUser(2)]);
      expect(facade.users().length).toBe(2);
    });
  });

  // ── isLoading / error ──────────────────────────────────────────────────────

  describe('isLoading', () => {
    it('true when postsPage resource is loading', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageLoading.set(true);
      expect(facade.isLoading()).toBe(true);
    });

    it('true when usersResource is loading', () => {
      const facade = TestBed.inject(PostsFacade);
      usersLoading.set(true);
      expect(facade.isLoading()).toBe(true);
    });

    it('false when neither resource is loading', () => {
      const facade = TestBed.inject(PostsFacade);
      expect(facade.isLoading()).toBe(false);
    });
  });

  describe('error', () => {
    it('returns posts error message when postsPage errors', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageError.set(new Error('Network'));
      expect(facade.error()).toBe('No se pudieron cargar los posts');
    });

    it('returns users error message when usersResource errors', () => {
      const facade = TestBed.inject(PostsFacade);
      usersError.set(new Error('Timeout'));
      expect(facade.error()).toBe('No se pudieron cargar los usuarios');
    });

    it('posts error takes precedence over users error', () => {
      const facade = TestBed.inject(PostsFacade);
      postsPageError.set(new Error('posts fail'));
      usersError.set(new Error('users fail'));
      expect(facade.error()).toBe('No se pudieron cargar los posts');
    });

    it('returns null when no errors exist', () => {
      const facade = TestBed.inject(PostsFacade);
      expect(facade.error()).toBeNull();
    });
  });

  // ── isOwner ────────────────────────────────────────────────────────────────

  describe('isOwner', () => {
    it('returns true when auth user id matches resource userId', () => {
      currentUser.set(makeUser(7));
      const facade = TestBed.inject(PostsFacade);
      expect(facade.isOwner(7)).toBe(true);
    });

    it('returns false when different user is logged in', () => {
      currentUser.set(makeUser(2));
      const facade = TestBed.inject(PostsFacade);
      expect(facade.isOwner(7)).toBe(false);
    });

    it('returns false when no user is logged in', () => {
      currentUser.set(null);
      const facade = TestBed.inject(PostsFacade);
      expect(facade.isOwner(1)).toBe(false);
    });
  });

  // ── CRUD operations ────────────────────────────────────────────────────────

  describe('createPost', () => {
    it('calls repo.create with provided data', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.createPost({ userId: 1, title: 'New post', body: 'Content' });
      expect(mockRepo.create).toHaveBeenCalledWith({
        userId: 1,
        title: 'New post',
        body: 'Content',
      });
    });

    it('reloads postsPage and tags resources after create', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.createPost({ userId: 1, title: 'New', body: 'Body' });
      expect(postsPageReload).toHaveBeenCalled();
      expect(tagsReload).toHaveBeenCalled();
    });
  });

  describe('updatePost', () => {
    it('calls repo.update with id and partial data', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.updatePost(3, { title: 'Updated title' });
      expect(mockRepo.update).toHaveBeenCalledWith(3, { title: 'Updated title' });
    });

    it('reloads postsPage and tags resources after update', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.updatePost(3, { title: 'Updated' });
      expect(postsPageReload).toHaveBeenCalled();
      expect(tagsReload).toHaveBeenCalled();
    });
  });

  describe('deletePost', () => {
    it('calls repo.delete with the post id', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.deletePost(5);
      expect(mockRepo.delete).toHaveBeenCalledWith(5);
    });

    it('reloads postsPage and tags resources after delete', async () => {
      const facade = TestBed.inject(PostsFacade);
      await facade.deletePost(5);
      expect(postsPageReload).toHaveBeenCalled();
      expect(tagsReload).toHaveBeenCalled();
    });
  });

  // ── logout ─────────────────────────────────────────────────────────────────

  describe('logout', () => {
    it('calls authService.logout and navigates to /login', () => {
      const facade = TestBed.inject(PostsFacade);
      facade.logout();
      expect(authLogout).toHaveBeenCalled();
      expect(routerNavigate).toHaveBeenCalledWith(['/login']);
    });
  });
});
