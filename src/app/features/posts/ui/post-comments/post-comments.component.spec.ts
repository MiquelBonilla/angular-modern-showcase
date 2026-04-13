import { TestBed } from '@angular/core/testing';
import { PostCommentsComponent } from './post-comments.component';

describe('PostCommentsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostCommentsComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostCommentsComponent);
    fixture.componentRef.setInput('postId', 1);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for comments list, infinite scroll, add comment form
});
