import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PostsFacade } from '../../application/posts.facade';
import { PostCommentsComponent } from '../post-comments/post-comments.component';

@Component({
  selector: 'app-post-detail-page',
  imports: [PostCommentsComponent],
  templateUrl: './post-detail-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostDetailPageComponent {
  protected readonly facade = inject(PostsFacade);
}
