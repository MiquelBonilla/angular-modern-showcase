import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { Post } from '../../domain/post.model';

@Component({
  selector: 'app-post-card',
  template: `
    <!-- TODO: implement post card UI -->
    <article>
      <p>{{ post().title }}</p>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  readonly post = input.required<Post>();
  readonly deleteRequested = output<number>();
}
