import { render } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { PostListPageComponent } from './post-list-page.component';
import { PostsFacade } from '../../application/posts.facade';
import { translocoTestingModule } from '../../../../../test-helpers';
import type { PostWithAuthor } from '../../domain/post.model';

const paginatedPosts = signal<PostWithAuthor[]>([]);
const isLoading = signal(false);
const error = signal<string | null>(null);
const users = signal<{ id: number; name: string; password: string }[]>([]);
const availableTags = signal<string[]>([]);
const currentPage = signal(1);
const totalPages = signal(1);
const authorFilter = signal<number | null>(null);
const tagFilter = signal<string | null>(null);
const shownCount = signal(0);
const totalFiltered = signal(0);

const facadeStub: Partial<PostsFacade> = {
  paginatedPosts,
  isLoading,
  error,
  users,
  availableTags,
  currentPage,
  totalPages,
  authorFilter,
  tagFilter,
  shownCount,
  totalFiltered,
  setAuthorFilter: vi.fn(),
  setTagFilter: vi.fn(),
  setPage: vi.fn(),
  isOwner: vi.fn().mockReturnValue(false),
  deletePost: vi.fn().mockResolvedValue(undefined),
};

function makePost(id: number): PostWithAuthor {
  return {
    id,
    title: `Post ${id}`,
    body: `Body of post ${id}`,
    userId: 1,
    tags: ['angular'],
    createdAt: '2024-01-01T00:00:00.000Z',
    author: { id: 1, name: 'Alice', avatar: '' },
  };
}

async function setup() {
  return render(PostListPageComponent, {
    imports: [translocoTestingModule()],
    providers: [provideRouter([]), { provide: PostsFacade, useValue: facadeStub }],
  });
}

describe('PostListPageComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    paginatedPosts.set([]);
    isLoading.set(false);
    error.set(null);
    currentPage.set(1);
    totalPages.set(1);
    authorFilter.set(null);
    tagFilter.set(null);
    shownCount.set(0);
    totalFiltered.set(0);
  });

  it('should create', async () => {
    const { fixture } = await setup();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render loading spinner when isLoading is true', async () => {
    isLoading.set(true);
    const { fixture } = await setup();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-loading-spinner')).toBeTruthy();
  });

  it('should render empty state when no posts and not loading', async () => {
    const { fixture } = await setup();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-empty-state')).toBeTruthy();
  });

  it('should render error state when error is set', async () => {
    error.set('Network error');
    const { fixture } = await setup();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-error-state')).toBeTruthy();
  });

  it('should render post cards when posts are loaded', async () => {
    paginatedPosts.set([makePost(1), makePost(2), makePost(3)]);
    const { fixture } = await setup();
    fixture.detectChanges();
    const cards = fixture.nativeElement.querySelectorAll('app-post-card');
    expect(cards.length).toBe(3);
  });
});
