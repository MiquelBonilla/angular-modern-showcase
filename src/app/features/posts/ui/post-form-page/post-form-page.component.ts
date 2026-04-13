import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-post-form-page',
  imports: [],
  templateUrl: './post-form-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostFormPageComponent {
  protected readonly facade = inject(PostsFacade);
}
