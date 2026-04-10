import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { form, FormField, submit, required } from '@angular/forms/signals';
import type { Credentials } from '../../domain/login.model';

@Component({
  selector: 'app-login-form',
  imports: [FormField],
  template: `
    <form (submit)="onFormSubmit(); $event.preventDefault()" class="space-y-5">
      @if (error()) {
        <div class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
          {{ error() }}
        </div>
      }

      <!-- Username -->
      <label class="block">
        <span class="mb-1 block text-sm font-medium text-gray-700">Usuario</span>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              stroke-width="1.5" stroke="currentColor" class="size-5">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </span>
          <input
            [formField]="loginForm.name"
            type="text"
            placeholder="Tu nombre de usuario"
            class="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
        @if (loginForm.name().touched() && loginForm.name().errors().length) {
          <span class="mt-1 block text-xs text-red-500">
            {{ loginForm.name().errors()[0].message }}
          </span>
        }
      </label>

      <!-- Password -->
      <label class="block">
        <span class="mb-1 block text-sm font-medium text-gray-700">Contraseña</span>
        <div class="relative">
          <span class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
              stroke-width="1.5" stroke="currentColor" class="size-5">
              <path stroke-linecap="round" stroke-linejoin="round"
                d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
            </svg>
          </span>
          <input
            [formField]="loginForm.password"
            type="password"
            placeholder="Tu contraseña"
            class="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none"
          />
        </div>
        @if (loginForm.password().touched() && loginForm.password().errors().length) {
          <span class="mt-1 block text-xs text-red-500">
            {{ loginForm.password().errors()[0].message }}
          </span>
        }
      </label>

      <!-- Submit -->
      <button
        type="submit"
        [disabled]="isLoading()"
        class="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span>Acceder</span>
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
          stroke-width="2" stroke="currentColor" class="size-4">
          <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
        </svg>
      </button>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginFormComponent {
  readonly isLoading = input(false);
  readonly error = input<string | null>(null);
  readonly submitted = output<Credentials>();

  readonly model = signal({ name: '', password: '' });

  readonly loginForm = form(this.model, (s) => {
    required(s.name, { message: 'El nombre es requerido' });
    required(s.password, { message: 'La contraseña es requerida' });
  });

  onFormSubmit(): void {
    submit(this.loginForm, async () => {
      this.submitted.emit(this.model());
    });
  }
}
