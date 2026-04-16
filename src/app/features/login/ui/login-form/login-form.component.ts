import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';
import { form, FormField, submit, required } from '@angular/forms/signals';
import type { Credentials } from '../../domain/login.model';

@Component({
  selector: 'app-login-form',
  imports: [FormField, TranslocoDirective],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  readonly isLoading = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<Credentials>();

  readonly model = signal({ name: '', password: '' });

  readonly loginForm = form(this.model, (s) => {
    required(s.name, { message: 'login.errors.usernameRequired' });
    required(s.password, { message: 'login.errors.passwordRequired' });
  });

  onFormSubmit(): void {
    submit(this.loginForm, async () => {
      this.submitted.emit(this.model());
    });
  }
}
