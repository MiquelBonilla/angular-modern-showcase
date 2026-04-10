import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-post-comments',
  template: `
    <!-- TODO: implement comments list with infinite scroll + add comment form -->
    <section>
      <p>Comments for post {{ postId() }} (lazy loaded via defer)</p>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent {
  readonly postId = input.required<number>();
}
