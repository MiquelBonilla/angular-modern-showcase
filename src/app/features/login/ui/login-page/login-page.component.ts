import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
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
  private readonly route = inject(ActivatedRoute);

  async onSubmit(credentials: Credentials): Promise<void> {
    const returnUrl = this.route.snapshot.queryParams['returnUrl'] ?? '/posts';
    await this.facade.login(credentials, returnUrl);
  }
}
