import { TestBed } from '@angular/core/testing';
import { ForbiddenStateComponent } from './forbidden-state.component';

describe('ForbiddenStateComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ForbiddenStateComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ForbiddenStateComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  // TODO: add tests for message input rendering
});
