import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-error-state',
  template: `
    <div role="alert" class="flex flex-col items-center justify-center p-8 text-center">
      <!-- TODO: implement error state with retry -->
      <p>{{ message() }}</p>
      <button (click)="retryClicked.emit()">Retry</button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ErrorStateComponent {
  readonly message = input('Something went wrong.');
  readonly retryClicked = output<void>();
}
