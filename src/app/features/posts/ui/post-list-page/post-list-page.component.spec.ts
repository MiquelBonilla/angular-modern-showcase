import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostListPageComponent } from './post-list-page.component';

describe('PostListPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostListPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostListPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for list rendering, filtering, pagination, empty state, error state
});
