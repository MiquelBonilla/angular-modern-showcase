import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MonthYearPipe } from '../../../../shared/ui/pipes/month-year.pipe';
import type { PostWithAuthor } from '../../domain/post.model';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink, MonthYearPipe],
  templateUrl: './post-card.component.html',
  styleUrl: './post-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  readonly post = input.required<PostWithAuthor>();

  private readonly facade = inject(PostsFacade);
  private prefetchTimer: ReturnType<typeof setTimeout> | null = null;

  onMouseEnter(): void {
    this.prefetchTimer = setTimeout(() => {
      import('../post-detail-page/post-detail-page.component');
      this.facade.setSelectedPostId(this.post().id);
    }, 150);
  }

  onMouseLeave(): void {
    if (this.prefetchTimer !== null) {
      clearTimeout(this.prefetchTimer);
      this.prefetchTimer = null;
    }
  }
}
