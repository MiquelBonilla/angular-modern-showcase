import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { LoginFormComponent } from './login-form.component';
import { translocoTestingModule } from '../../../../../test-helpers';
import { environment } from '../../../../../environments/environment';

const { alice } = environment.mockCredentials;

async function setup() {
  const submitted = vi.fn();
  const { fixture } = await render(LoginFormComponent, {
    imports: [translocoTestingModule()],
    on: { submitted },
  });
  return { fixture, submitted };
}

describe('LoginFormComponent', () => {
  it('should create', async () => {
    const { fixture } = await setup();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render name and password inputs', async () => {
    await setup();
    expect(document.querySelector('input[type="text"],input:not([type])')).toBeInTheDocument();
    expect(document.querySelector('input[type="password"]')).toBeInTheDocument();
  });

  it('should render a submit button', async () => {
    await setup();
    expect(screen.getByRole('button', { name: /acceder|login|submit/i })).toBeInTheDocument();
  });

  it('should emit submitted with correct values on valid submit', async () => {
    const { submitted } = await setup();
    const nameInput = document.querySelector<HTMLInputElement>(
      'input[type="text"],input:not([type="password"]):not([type="submit"])',
    );
    const passInput = document.querySelector<HTMLInputElement>('input[type="password"]');
    if (!nameInput || !passInput) throw new Error('Form inputs not found');
    await userEvent.type(nameInput, alice.name);
    await userEvent.type(passInput, alice.password);
    await userEvent.click(screen.getByRole('button', { name: /acceder|login|submit/i }));
    expect(submitted).toHaveBeenCalledWith({ name: alice.name, password: alice.password });
  });

  it('should disable submit button when isLoading is true', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();
    const btn = screen.getByRole('button', { name: /acceder|login|submit/i });
    expect(btn).toBeDisabled();
  });

  it('should display error message when error input is set', async () => {
    const { fixture } = await setup();
    fixture.componentRef.setInput('error', 'Invalid credentials');
    fixture.detectChanges();
    expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
  });
});
