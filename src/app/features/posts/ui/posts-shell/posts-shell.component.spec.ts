import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { PostsShellComponent } from './posts-shell.component';
import { PostsFacade } from '../../application/posts.facade';
import { translocoTestingModule } from '../../../../../test-helpers';

const searchQuery = signal('');
const facadeStub: Partial<PostsFacade> = {
  searchQuery,
  setSearchQuery: vi.fn((v: string) => searchQuery.set(v)),
  logout: vi.fn(),
};

describe('PostsShellComponent', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    searchQuery.set('');
    await TestBed.configureTestingModule({
      imports: [PostsShellComponent, translocoTestingModule()],
      providers: [provideRouter([]), { provide: PostsFacade, useValue: facadeStub }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostsShellComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render router-outlet', () => {
    const fixture = TestBed.createComponent(PostsShellComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
  });
});
