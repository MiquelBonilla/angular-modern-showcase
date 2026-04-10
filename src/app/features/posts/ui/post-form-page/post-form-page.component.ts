import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-post-form-page',
  imports: [],
  template: `
    <!-- TODO: implement Signal Form for create/edit post -->
    <div class="container mx-auto p-4">
      <p>Post form placeholder (create / edit)</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostFormPageComponent {
  protected readonly facade = inject(PostsFacade);
}
