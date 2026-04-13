import { TestBed } from '@angular/core/testing';
import { PostCardComponent } from './post-card.component';
import type { PostWithAuthor } from '../../domain/post.model';

const mockPost: PostWithAuthor = {
  id: 1,
  title: 'Test Post',
  body: 'Test body',
  userId: 1,
  tags: ['angular'],
  createdAt: '2024-01-01T00:00:00.000Z',
  author: { id: 1, name: 'Test User', avatar: '' },
};

describe('PostCardComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostCardComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostCardComponent);
    fixture.componentRef.setInput('post', mockPost);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for title/body/author rendering, tag display, deleteRequested output
});
