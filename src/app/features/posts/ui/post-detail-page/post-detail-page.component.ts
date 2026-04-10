import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsFacade } from '../../application/posts.facade';
import { PostCommentsComponent } from '../post-comments/post-comments.component';

@Component({
  selector: 'app-post-detail-page',
  imports: [PostCommentsComponent],
  template: `
    <!-- TODO: implement post detail with author and @defer comments -->
    <div class="container mx-auto p-4">
      <p>Post detail placeholder</p>
      @defer {
        <app-post-comments [postId]="0" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostDetailPageComponent {
  protected readonly facade = inject(PostsFacade);
}
