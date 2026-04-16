import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { LoginFacade } from '../../application/login.facade';
import { LoginFormComponent } from '../login-form/login-form.component';
import type { Credentials } from '../../domain/login.model';

@Component({
  selector: 'app-login-page',
  imports: [LoginFormComponent, TranslocoPipe],
  templateUrl: './login-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPageComponent {
  protected readonly facade = inject(LoginFacade);

  async onSubmit(credentials: Credentials): Promise<void> {
    await this.facade.login(credentials);
  }
}
