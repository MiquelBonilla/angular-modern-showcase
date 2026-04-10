import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-forbidden-state',
  template: `
    <div role="alert" class="flex flex-col items-center justify-center p-8 text-center">
      <!-- TODO: implement forbidden state UI -->
      <p>{{ message() }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenStateComponent {
  readonly message = input('You are not authorized to view this content.');
}
