import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmptyStateComponent } from '../../../../shared/ui/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../../../shared/ui/error-state/error-state.component';
import { LoadingSpinnerComponent } from '../../../../shared/ui/loading-spinner/loading-spinner.component';
import { PaginatorComponent } from '../../../../shared/ui/paginator/paginator.component';
import { PostsFacade } from '../../application/posts.facade';
import { PostCardComponent } from '../post-card/post-card.component';

@Component({
  selector: 'app-post-list-page',
  imports: [
    RouterLink,
    PostCardComponent,
    PaginatorComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent,
    ErrorStateComponent,
  ],
  templateUrl: './post-list-page.component.html',
  styleUrl: './post-list-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostListPageComponent {
  protected readonly facade = inject(PostsFacade);

  protected onAuthorChange(value: string): void {
    this.facade.setAuthorFilter(value ? Number(value) : null);
  }

  protected onTagChange(value: string): void {
    this.facade.setTagFilter(value || null);
  }

  protected onDelete(postId: number): void {
    this.facade.deletePost(postId);
  }
}
