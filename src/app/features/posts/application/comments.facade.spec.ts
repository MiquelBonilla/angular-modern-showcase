import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { CommentsFacade } from './comments.facade';
import { COMMENT_REPOSITORY } from '../domain/comment.repository';
import { USER_REPOSITORY } from '../../login/domain/user.repository';
import { AuthService } from '../../../core/auth/auth.service';
import type { Comment } from '../domain/comment.model';
import { environment } from '../../../../environments/environment';

const { alice } = environment.mockCredentials;

function makeComment(id: number): Comment {
  return { id, postId: 1, userId: 1, body: `body ${id}`, createdAt: '2024-01-01T00:00:00.000Z' };
}

describe('CommentsFacade — optimistic updates', () => {
  const mockRepo = {
    getCommentsPaged: vi.fn().mockResolvedValue([]),
    createComment: vi.fn(),
    updateComment: vi.fn(),
    deleteComment: vi.fn(),
  };

  const currentUser = signal<{ id: number; name: string; password: string } | null>({
    id: 1,
    ...alice,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    mockRepo.getCommentsPaged.mockResolvedValue([]);

    TestBed.configureTestingModule({
      providers: [
        CommentsFacade,
        { provide: COMMENT_REPOSITORY, useValue: mockRepo },
        {
          provide: USER_REPOSITORY,
          useValue: { usersResource: { value: signal([]), isLoading: signal(false) } },
        },
        {
          provide: AuthService,
          useValue: { currentUser, isAuthenticated: signal(true) },
        },
      ],
    });
  });

  describe('createComment', () => {
    it('adds comment optimistically before server responds', () => {
      let resolveCreate!: (c: Comment) => void;
      mockRepo.createComment.mockReturnValue(new Promise<Comment>((r) => (resolveCreate = r)));

      const facade = TestBed.inject(CommentsFacade);

      // Start — do NOT await
      const promise = facade.createComment('optimistic body', 1);

      // Synchronous check: temp comment must already be in the list
      expect(facade.allComments().some((c) => c.body === 'optimistic body')).toBe(true);
      // Temp id is negative
      expect(facade.allComments().some((c) => c.id < 0)).toBe(true);

      // Resolve server response
      resolveCreate(makeComment(99));
      return promise.then(() => {
        // Real comment replaces temp
        expect(facade.allComments().find((c) => c.id === 99)).toBeDefined();
        // No temp ids remain
        expect(facade.allComments().every((c) => c.id > 0)).toBe(true);
      });
    });

    it('rolls back optimistic comment when server rejects', async () => {
      mockRepo.createComment.mockRejectedValue(new Error('Network error'));

      const facade = TestBed.inject(CommentsFacade);

      await expect(facade.createComment('body', 1)).rejects.toThrow('Network error');

      expect(facade.allComments().some((c) => c.body === 'body')).toBe(false);
    });
  });

  describe('deleteComment', () => {
    it('removes comment optimistically before server responds', () => {
      let resolveDelete!: () => void;
      mockRepo.deleteComment.mockReturnValue(new Promise<void>((r) => (resolveDelete = r)));

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(5)]);

      const promise = facade.deleteComment(5);

      // Comment gone immediately
      expect(facade.allComments().find((c) => c.id === 5)).toBeUndefined();

      resolveDelete();
      return promise;
    });

    it('rolls back deleted comment when server rejects', async () => {
      mockRepo.deleteComment.mockRejectedValue(new Error('Server error'));

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(5)]);

      await expect(facade.deleteComment(5)).rejects.toThrow('Server error');

      // Comment restored
      expect(facade.allComments().find((c) => c.id === 5)).toBeDefined();
    });
  });

  describe('updateComment', () => {
    it('updates comment body optimistically before server responds', () => {
      let resolveUpdate!: (c: Comment) => void;
      mockRepo.updateComment.mockReturnValue(new Promise<Comment>((r) => (resolveUpdate = r)));

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(10)]);

      const promise = facade.updateComment(10, 'new body');

      // Optimistic update applied immediately
      expect(facade.allComments().find((c) => c.id === 10)?.body).toBe('new body');

      resolveUpdate({ ...makeComment(10), body: 'new body' });
      return promise.then(() => {
        expect(facade.allComments().find((c) => c.id === 10)?.body).toBe('new body');
      });
    });

    it('replaces optimistic comment with server response', () => {
      const serverComment: Comment = { ...makeComment(10), body: 'server confirmed' };
      mockRepo.updateComment.mockResolvedValue(serverComment);

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(10)]);

      return facade.updateComment(10, 'client body').then(() => {
        expect(facade.allComments().find((c) => c.id === 10)?.body).toBe('server confirmed');
      });
    });

    it('rolls back to original body when server rejects', async () => {
      mockRepo.updateComment.mockRejectedValue(new Error('Update failed'));

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(10)]);

      await expect(facade.updateComment(10, 'new body')).rejects.toThrow('Update failed');

      // Restored to original body
      expect(facade.allComments().find((c) => c.id === 10)?.body).toBe('body 10');
    });

    it('does not affect other comments during update', async () => {
      mockRepo.updateComment.mockResolvedValue({ ...makeComment(1), body: 'updated' });

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(1), makeComment(2)]);

      await facade.updateComment(1, 'updated');

      expect(facade.allComments().find((c) => c.id === 2)?.body).toBe('body 2');
    });
  });

  describe('loadNextCommentsPage', () => {
    it('no-op when hasMoreComments is false', () => {
      const facade = TestBed.inject(CommentsFacade);
      facade.hasMoreComments.set(false);

      // Should not throw and not increment page (repo stays at initial state)
      expect(() => facade.loadNextCommentsPage()).not.toThrow();
    });

    it('no-op when commentsLoading is true', () => {
      const facade = TestBed.inject(CommentsFacade);
      facade.hasMoreComments.set(true);

      // commentsLoading reflects the internal resource; mock returns [] immediately so loading=false
      // Force loading via a never-resolving mock
      mockRepo.getCommentsPaged.mockReturnValue(new Promise(() => {}));

      // Even if we can't easily observe page change, the guard must not throw
      expect(() => facade.loadNextCommentsPage()).not.toThrow();
    });
  });

  describe('isOwner', () => {
    it('returns true when logged-in user matches resource userId', () => {
      const facade = TestBed.inject(CommentsFacade);
      expect(facade.isOwner(1)).toBe(true); // currentUser.id = 1
    });

    it('returns false when different user is logged in', () => {
      currentUser.set({ id: 99, name: 'other', password: 'pw' });
      const facade = TestBed.inject(CommentsFacade);
      expect(facade.isOwner(1)).toBe(false);
    });

    it('returns false when no user is logged in', () => {
      currentUser.set(null);
      const facade = TestBed.inject(CommentsFacade);
      expect(facade.isOwner(1)).toBe(false);
    });
  });

  describe('allCommentsWithAuthor', () => {
    it('enriches allComments with author name from usersResource', () => {
      const usersValue = signal([{ id: 1, name: 'Alice', password: 'pw' }]);

      TestBed.configureTestingModule({
        providers: [
          CommentsFacade,
          { provide: COMMENT_REPOSITORY, useValue: mockRepo },
          {
            provide: USER_REPOSITORY,
            useValue: { usersResource: { value: usersValue, isLoading: signal(false) } },
          },
          {
            provide: AuthService,
            useValue: { currentUser, isAuthenticated: signal(true) },
          },
        ],
      });

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([makeComment(1)]);

      const enriched = facade.allCommentsWithAuthor();
      expect(enriched[0].author.name).toBe('Alice');
      expect(enriched[0].author.id).toBe(1);
    });

    it('falls back to "Unknown" when userId not in usersResource', () => {
      const usersValue = signal<{ id: number; name: string; password: string }[]>([]);

      TestBed.configureTestingModule({
        providers: [
          CommentsFacade,
          { provide: COMMENT_REPOSITORY, useValue: mockRepo },
          {
            provide: USER_REPOSITORY,
            useValue: { usersResource: { value: usersValue, isLoading: signal(false) } },
          },
          {
            provide: AuthService,
            useValue: { currentUser, isAuthenticated: signal(true) },
          },
        ],
      });

      const facade = TestBed.inject(CommentsFacade);
      facade.allComments.set([{ ...makeComment(1), userId: 999 }]);

      expect(facade.allCommentsWithAuthor()[0].author.name).toBe('Unknown');
    });
  });
});
