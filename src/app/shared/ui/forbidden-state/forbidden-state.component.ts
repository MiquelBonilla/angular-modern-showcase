import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-forbidden-state',
  templateUrl: './forbidden-state.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForbiddenStateComponent {
  readonly message = input('You are not authorized to view this content.');
}
