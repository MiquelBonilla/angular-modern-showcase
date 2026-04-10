import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostDetailPageComponent } from './post-detail-page.component';

describe('PostDetailPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostDetailPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostDetailPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for post detail, deferred comments, ownership check, forbidden state
});
