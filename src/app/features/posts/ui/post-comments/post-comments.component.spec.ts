import { TestBed, DeferBlockBehavior, DeferBlockState } from '@angular/core/testing';
import { signal } from '@angular/core';
import { PostCommentsComponent } from './post-comments.component';
import { PostsFacade } from '../../application/posts.facade';

// ── Mock IntersectionObserver (not available in JSDOM) ─────────────────────────
const observeMock = vi.fn();
const disconnectMock = vi.fn();

class MockIntersectionObserver {
  observe = observeMock;
  unobserve = vi.fn();
  disconnect = disconnectMock;
}
vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

// ── Stubs ──────────────────────────────────────────────────────────────────────

const allCommentsWithAuthor = signal<any[]>([]);
const allComments = signal<any[]>([]);
const hasMoreComments = signal(false);
const commentsLoading = signal(false);
const commentsPostId = signal<number | null>(null);

const facadeStub = {
  commentsPostId,
  allComments,
  allCommentsWithAuthor,
  hasMoreComments,
  commentsLoading,
  loadNextCommentsPage: vi.fn(),
  createComment: vi.fn().mockResolvedValue(undefined),
  deleteComment: vi.fn().mockResolvedValue(undefined),
  isOwner: vi.fn().mockReturnValue(false),
};

function makeComment(id: number, userId = 1, body = `Comment ${id}`) {
  return {
    id,
    postId: 1,
    userId,
    body,
    author: { id: userId, name: 'Alice', avatar: undefined },
  };
}

async function setup(postId = 1) {
  await TestBed.configureTestingModule({
    imports: [PostCommentsComponent],
    providers: [{ provide: PostsFacade, useValue: facadeStub }],
    deferBlockBehavior: DeferBlockBehavior.Manual,
  }).compileComponents();

  const fixture = TestBed.createComponent(PostCommentsComponent);
  fixture.componentRef.setInput('postId', postId);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
}

/** Renders the deferred comment list to its Complete (main content) state. */
async function renderDeferredList(fixture: Awaited<ReturnType<typeof setup>>) {
  const [listDefer] = await fixture.getDeferBlocks();
  await listDefer.render(DeferBlockState.Complete);
  fixture.detectChanges();
  await fixture.whenStable();
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('PostCommentsComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    observeMock.mockReset();
    disconnectMock.mockReset();
    allCommentsWithAuthor.set([]);
    allComments.set([]);
    hasMoreComments.set(false);
    commentsLoading.set(false);
    commentsPostId.set(null);
    facadeStub.isOwner.mockReturnValue(false);
  });

  describe('component bootstrap', () => {
    it('should create', async () => {
      const fixture = await setup();
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should set facade.commentsPostId with the postId input on init', async () => {
      await setup(7);
      expect(commentsPostId()).toBe(7);
    });

    it('should update facade.commentsPostId when postId input changes', async () => {
      const fixture = await setup(1);
      fixture.componentRef.setInput('postId', 9);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(commentsPostId()).toBe(9);
    });
  });

  describe('deferred list — placeholder state', () => {
    it('should show placeholder before defer resolves', async () => {
      const fixture = await setup();
      const placeholder = fixture.nativeElement.querySelector('.animate-pulse');
      expect(placeholder).toBeTruthy();
    });
  });

  describe('deferred list — complete state', () => {
    it('should show empty message when no comments', async () => {
      allCommentsWithAuthor.set([]);
      const fixture = await setup();
      await renderDeferredList(fixture);
      expect(fixture.nativeElement.textContent).toContain('Aún no hay comentarios');
    });

    it('should render all comments from facade', async () => {
      allCommentsWithAuthor.set([makeComment(1), makeComment(2), makeComment(3)]);
      const fixture = await setup();
      await renderDeferredList(fixture);
      const items = fixture.nativeElement.querySelectorAll('li.post-comments__item');
      expect(items.length).toBe(3);
    });

    it('should show delete button only for owned comments', async () => {
      facadeStub.isOwner.mockImplementation((userId: number) => userId === 1);
      allCommentsWithAuthor.set([makeComment(1, 1), makeComment(2, 99)]);
      const fixture = await setup();
      await renderDeferredList(fixture);
      const deleteButtons = fixture.nativeElement.querySelectorAll('.post-comments__delete-btn');
      expect(deleteButtons.length).toBe(1);
    });

    it('should call facade.deleteComment with correct ids on delete click', async () => {
      facadeStub.isOwner.mockReturnValue(true);
      allCommentsWithAuthor.set([makeComment(42, 1)]);
      const fixture = await setup(1);
      await renderDeferredList(fixture);
      const deleteBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
        '.post-comments__delete-btn',
      );
      deleteBtn.click();
      await fixture.whenStable();
      expect(facadeStub.deleteComment).toHaveBeenCalledWith(42, 1);
    });

    it('should render sentinel div when hasMoreComments is true', async () => {
      allCommentsWithAuthor.set([makeComment(1)]);
      hasMoreComments.set(true);
      const fixture = await setup();
      await renderDeferredList(fixture);
      const sentinel = fixture.nativeElement.querySelector('.h-4.w-full');
      expect(sentinel).toBeTruthy();
    });

    it('should not render sentinel div when hasMoreComments is false', async () => {
      allCommentsWithAuthor.set([makeComment(1)]);
      hasMoreComments.set(false);
      const fixture = await setup();
      await renderDeferredList(fixture);
      const sentinel = fixture.nativeElement.querySelector('.h-4.w-full');
      expect(sentinel).toBeNull();
    });
  });

  describe('add comment form', () => {
    it('should call facade.createComment with body and postId on valid submit', async () => {
      const fixture = await setup(3);
      (fixture.componentInstance as any).commentModel.set({ body: 'Este es un comentario válido' });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.createComment).toHaveBeenCalledWith('Este es un comentario válido', 3);
    });

    it('should NOT call facade.createComment when body is too short', async () => {
      const fixture = await setup();
      (fixture.componentInstance as any).commentModel.set({ body: 'Hi' });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.createComment).not.toHaveBeenCalled();
    });

    it('should set submitError when createComment rejects', async () => {
      facadeStub.createComment.mockRejectedValue(new Error('Network error'));
      const fixture = await setup();
      (fixture.componentInstance as any).commentModel.set({ body: 'Comentario de prueba válido' });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(fixture.componentInstance.submitError()).toBe('Network error');
    });

    it('should reset isSubmitting to false after submit completes', async () => {
      const fixture = await setup(1);
      (fixture.componentInstance as any).commentModel.set({ body: 'Comentario de prueba válido' });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(fixture.componentInstance.isSubmitting()).toBe(false);
    });
  });
});
