import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal } from '@angular/core';
import { LoginPageComponent } from './login-page.component';
import { LoginFacade } from '../../application/login.facade';
import { translocoTestingModule } from '../../../../../test-helpers';
import { environment } from '../../../../../environments/environment';

const { alice } = environment.mockCredentials;

const isLoading = signal(false);
const error = signal<string | null>(null);

const facadeStub: Partial<LoginFacade> = {
  isLoading,
  error,
  login: vi.fn().mockResolvedValue(undefined),
};

describe('LoginPageComponent', () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    isLoading.set(false);
    error.set(null);
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent, translocoTestingModule()],
      providers: [provideRouter([]), { provide: LoginFacade, useValue: facadeStub }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the login form', () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-login-form')).toBeTruthy();
  });

  it('should call facade.login on form submit', async () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    fixture.detectChanges();
    await fixture.componentInstance.onSubmit(alice);
    expect(facadeStub.login).toHaveBeenCalledWith(alice, '/posts');
  });
});
