import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ParamMap, convertToParamMap } from '@angular/router';
import { signal } from '@angular/core';
import { PostDetailPageComponent } from './post-detail-page.component';
import { PostsFacade } from '../../application/posts.facade';

// ── Stubs ──────────────────────────────────────────────────────────────────────

const selectedPostWithAuthor = signal<any>(null);
const selectedPost = signal<any>(null);
const selectedPostLoading = signal(false);
const selectedPostError = signal<unknown>(undefined);
const commentsPostId = signal<number | null>(null);
const allComments = signal<any[]>([]);
const allCommentsWithAuthor = signal<any[]>([]);
const hasMoreComments = signal(false);
const commentsLoading = signal(false);

const facadeStub = {
  selectedPostWithAuthor,
  selectedPost,
  selectedPostLoading,
  selectedPostError,
  commentsPostId,
  allComments,
  allCommentsWithAuthor,
  hasMoreComments,
  commentsLoading,
  setSelectedPostId: vi.fn(),
  reloadSelectedPost: vi.fn(),
  deletePost: vi.fn().mockResolvedValue(undefined),
  isOwner: vi.fn().mockReturnValue(false),
  loadNextCommentsPage: vi.fn(),
  createComment: vi.fn().mockResolvedValue(undefined),
  deleteComment: vi.fn().mockResolvedValue(undefined),
};

function makeActivatedRoute(params: Record<string, string> = {}) {
  const paramMapSubject = new BehaviorSubject<ParamMap>(convertToParamMap(params));
  return { paramMap: paramMapSubject.asObservable(), _subject: paramMapSubject };
}

async function setup(params: Record<string, string> = { id: '1' }, stabilize = true) {
  const route = makeActivatedRoute(params);
  await TestBed.configureTestingModule({
    imports: [PostDetailPageComponent],
    providers: [
      provideRouter([{ path: 'posts', component: PostDetailPageComponent }]),
      { provide: ActivatedRoute, useValue: route },
      { provide: PostsFacade, useValue: facadeStub },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(PostDetailPageComponent);
  fixture.detectChanges();
  if (stabilize) await fixture.whenStable();
  return { fixture, route };
}

const mockPost = {
  id: 1,
  userId: 1,
  title: 'Test Post Title',
  body: 'This is the body of the test post.',
  tags: ['angular', 'signals'],
  createdAt: '2024-01-15T10:00:00Z',
  author: { id: 1, name: 'Alice', avatar: undefined },
};

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('PostDetailPageComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectedPostWithAuthor.set(null);
    selectedPost.set(null);
    selectedPostLoading.set(false);
    selectedPostError.set(undefined);
    commentsPostId.set(null);
    allComments.set([]);
    allCommentsWithAuthor.set([]);
    hasMoreComments.set(false);
    commentsLoading.set(false);
    facadeStub.isOwner.mockReturnValue(false);
    facadeStub.deletePost.mockResolvedValue(undefined);
  });

  describe('component bootstrap', () => {
    it('should create', async () => {
      const { fixture } = await setup();
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should show "ready" pageState when not loading and no error', async () => {
      const { fixture } = await setup();
      expect(fixture.componentInstance.pageState()).toBe('ready');
    });

    it('should show loading spinner when selectedPostLoading is true', async () => {
      selectedPostLoading.set(true);
      const { fixture } = await setup();
      fixture.detectChanges();
      const spinner = fixture.nativeElement.querySelector('app-loading-spinner');
      expect(spinner).toBeTruthy();
    });

    it('should call facade.setSelectedPostId with numeric id from route', async () => {
      await setup({ id: '7' });
      expect(facadeStub.setSelectedPostId).toHaveBeenCalledWith(7);
    });
  });

  describe('ready state', () => {
    async function setupReady() {
      const result = await setup({ id: '1' });
      selectedPostWithAuthor.set(mockPost);
      result.fixture.detectChanges();
      await result.fixture.whenStable();
      return result;
    }

    it('should render post title in h1', async () => {
      const { fixture } = await setupReady();
      const h1: HTMLElement = fixture.nativeElement.querySelector('h1');
      expect(h1?.textContent?.trim()).toBe('Test Post Title');
    });

    it('should render post body', async () => {
      const { fixture } = await setupReady();
      expect(fixture.nativeElement.textContent).toContain('This is the body of the test post.');
    });

    it('should render tag chips', async () => {
      const { fixture } = await setupReady();
      const tags = fixture.nativeElement.querySelectorAll('.post-detail__tag');
      expect(tags.length).toBe(2);
      expect(tags[0].textContent?.trim()).toBe('angular');
      expect(tags[1].textContent?.trim()).toBe('signals');
    });

    it('should render author name', async () => {
      const { fixture } = await setupReady();
      expect(fixture.nativeElement.textContent).toContain('Alice');
    });

    it('should hide edit and delete buttons when not owner', async () => {
      const { fixture } = await setupReady();
      expect(fixture.nativeElement.querySelector('.post-detail__edit-btn')).toBeNull();
      expect(fixture.nativeElement.querySelector('.post-detail__delete-btn')).toBeNull();
    });

    it('should show edit and delete buttons when owner', async () => {
      facadeStub.isOwner.mockReturnValue(true);
      const { fixture } = await setupReady();
      expect(fixture.nativeElement.querySelector('.post-detail__edit-btn')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('.post-detail__delete-btn')).toBeTruthy();
    });

    it('should render edit link pointing to /posts/:id/edit', async () => {
      facadeStub.isOwner.mockReturnValue(true);
      const { fixture } = await setupReady();
      const editBtn: HTMLAnchorElement =
        fixture.nativeElement.querySelector('.post-detail__edit-btn');
      expect(editBtn?.getAttribute('href')).toBe('/posts/1/edit');
    });

    it('should call facade.deletePost on delete click', async () => {
      facadeStub.isOwner.mockReturnValue(true);
      const { fixture } = await setupReady();
      const deleteBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
        '.post-detail__delete-btn',
      );
      deleteBtn.click();
      await fixture.whenStable();
      expect(facadeStub.deletePost).toHaveBeenCalledWith(1);
    });
  });

  describe('error state', () => {
    it('should show "error" pageState when selectedPostError is set', async () => {
      selectedPostError.set(new Error('Not found'));
      const { fixture } = await setup({ id: '99' });
      await fixture.whenStable();
      expect(fixture.componentInstance.pageState()).toBe('error');
    });

    it('should render app-error-state when pageState is "error"', async () => {
      selectedPostError.set(new Error('Not found'));
      const { fixture } = await setup({ id: '99' });
      await fixture.whenStable();
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-error-state')).toBeTruthy();
    });
  });
});
