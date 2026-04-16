import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { PostsFacade } from '../../application/posts.facade';
import { PostCommentsComponent } from '../post-comments/post-comments.component';
import { LoadingSpinnerComponent } from '../../../../shared/ui/loading-spinner/loading-spinner.component';
import { ErrorStateComponent } from '../../../../shared/ui/error-state/error-state.component';
import { MonthYearPipe } from '../../../../shared/ui/pipes/month-year.pipe';

type PageState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'app-post-detail-page',
  imports: [
    RouterLink,
    PostCommentsComponent,
    LoadingSpinnerComponent,
    ErrorStateComponent,
    MonthYearPipe,
    TranslocoDirective,
  ],
  templateUrl: './post-detail-page.component.html',
  styleUrl: './post-detail-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostDetailPageComponent {
  protected readonly facade = inject(PostsFacade);
  private readonly router = inject(Router);
  private readonly translocoService = inject(TranslocoService);

  private readonly routeId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))),
  );

  readonly postId = computed(() => Number(this.routeId()));
  readonly pageState = computed<PageState>(() => {
    if (this.facade.selectedPostLoading()) return 'loading';
    if (this.facade.selectedPostError()) return 'error';
    return 'ready';
  });
  readonly post = computed(() => this.facade.selectedPostWithAuthor());
  readonly isOwner = computed(() => {
    const post = this.post();
    return post !== null && this.facade.isOwner(post.userId);
  });

  constructor() {
    effect(() => {
      const id = this.routeId();
      if (!id) return;
      this.facade.setSelectedPostId(Number(id));
    });
  }

  protected retryLoad(): void {
    this.facade.reloadSelectedPost();
  }

  protected onDelete(): void {
    if (!window.confirm(this.translocoService.translate('posts.detail.confirmDelete'))) return;
    this.facade.deletePost(this.postId()).then(() => this.router.navigate(['/posts']));
  }
}
