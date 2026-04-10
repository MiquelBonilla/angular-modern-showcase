import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-post-list-page',
  imports: [],
  template: `
    <!-- TODO: implement post list with filters, search, and pagination -->
    <div class="container mx-auto p-4">
      <p>Post list placeholder</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostListPageComponent {
  protected readonly facade = inject(PostsFacade);
}
