import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostsShellComponent } from './posts-shell.component';

describe('PostsShellComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostsShellComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostsShellComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for search input, logout button, language toggle
});
