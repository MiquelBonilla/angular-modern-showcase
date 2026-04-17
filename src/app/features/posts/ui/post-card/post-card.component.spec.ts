import { render, screen } from '@testing-library/angular';
import { provideRouter } from '@angular/router';
import { PostCardComponent } from './post-card.component';
import { PostsFacade } from '../../application/posts.facade';
import type { PostWithAuthor } from '../../domain/post.model';

const facadeStub = {
  isOwner: vi.fn().mockReturnValue(false),
  setSelectedPostId: vi.fn(),
};

const mockPost: PostWithAuthor = {
  id: 1,
  title: 'Test Post Title',
  body: 'Test body content',
  userId: 1,
  tags: ['angular', 'signals'],
  createdAt: '2024-01-01T00:00:00.000Z',
  author: { id: 1, name: 'Alice', avatar: '' },
};

async function setup(post = mockPost) {
  const { fixture } = await render(PostCardComponent, {
    providers: [provideRouter([]), { provide: PostsFacade, useValue: facadeStub }],
    componentInputs: { post },
  });
  return { fixture };
}

describe('PostCardComponent', () => {
  beforeEach(() => vi.clearAllMocks());

  it('should create', async () => {
    const { fixture } = await setup();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render post title', async () => {
    await setup();
    expect(screen.getByText('Test Post Title')).toBeInTheDocument();
  });

  it('should render author name', async () => {
    await setup();
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('should render tags', async () => {
    await setup();
    expect(screen.getByText('angular')).toBeInTheDocument();
    expect(screen.getByText('signals')).toBeInTheDocument();
  });

  it('should link to post detail page', async () => {
    await setup();
    const link = screen.getByRole('link');
    expect(link.getAttribute('href')).toContain('/posts/1');
  });

  it('should render as an article landmark', async () => {
    await setup();
    expect(screen.getByRole('article')).toBeInTheDocument();
  });
});
