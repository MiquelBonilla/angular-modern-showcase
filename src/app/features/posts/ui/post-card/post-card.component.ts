import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MonthYearPipe } from '../../../../shared/ui/pipes/month-year.pipe';
import type { PostWithAuthor } from '../../domain/post.model';

@Component({
  selector: 'app-post-card',
  imports: [RouterLink, MonthYearPipe],
  templateUrl: './post-card.component.html',
  styleUrl: './post-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCardComponent {
  readonly post = input.required<PostWithAuthor>();
  readonly canDelete = input(false);
  readonly deleteRequested = output<number>();
}
