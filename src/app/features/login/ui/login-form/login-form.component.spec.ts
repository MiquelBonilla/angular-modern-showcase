import { TestBed } from '@angular/core/testing';
import { LoginFormComponent } from './login-form.component';

describe('LoginFormComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginFormComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LoginFormComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for form validation, submit output, loading state
});
