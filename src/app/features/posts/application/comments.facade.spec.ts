import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { CommentsFacade } from './comments.facade';
import { COMMENT_REPOSITORY } from '../domain/comment.repository';
import { USER_REPOSITORY } from '../../login/domain/user.repository';
import { AuthService } from '../../../core/auth/auth.service';
import type { Comment } from '../domain/comment.model';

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
    name: 'alice',
    password: 'alice123',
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
});
