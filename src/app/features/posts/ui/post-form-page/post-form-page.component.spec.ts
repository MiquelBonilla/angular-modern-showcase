import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PostFormPageComponent } from './post-form-page.component';

describe('PostFormPageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostFormPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(PostFormPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for create/edit modes, form validation, ownership guard
});
