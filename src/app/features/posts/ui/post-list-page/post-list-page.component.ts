import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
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
    TranslocoDirective,
  ],
  templateUrl: './post-list-page.component.html',
  styleUrl: './post-list-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostListPageComponent {
  protected readonly facade = inject(PostsFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly routeParams = toSignal(this.route.queryParamMap);

  constructor() {
    // Effect A: URL → facade (runs on init and on every query-param change)
    effect(() => {
      const params = this.routeParams();
      if (!params) return;
      const page = Math.max(1, Number(params.get('page') ?? '1') || 1);
      const author = params.get('author') ? Number(params.get('author')) : null;
      const tag = params.get('tag') || null;
      const q = params.get('q') || '';
      this.facade.setPage(page);
      this.facade.setAuthorFilter(author);
      this.facade.setTagFilter(tag);
      this.facade.setSearchQuery(q);
    });

    // Effect B: facade → URL (loop prevention: skip navigate when URL already matches)
    effect(() => {
      const page = this.facade.currentPage();
      const author = this.facade.authorFilter();
      const tag = this.facade.tagFilter();
      const q = this.facade.searchQuery();

      const curr = this.route.snapshot.queryParams;
      const want = {
        page: page > 1 ? String(page) : null,
        author: author != null ? String(author) : null,
        tag: tag || null,
        q: q || null,
      };

      const unchanged =
        (curr['page'] ?? null) === want.page &&
        (curr['author'] ?? null) === want.author &&
        (curr['tag'] ?? null) === want.tag &&
        (curr['q'] ?? null) === want.q;
      if (unchanged) return;

      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: want,
        replaceUrl: true,
      });
    });
  }

  protected onAuthorChange(value: string): void {
    this.facade.setAuthorFilter(value ? Number(value) : null);
  }

  protected onTagChange(value: string): void {
    this.facade.setTagFilter(value || null);
  }
}
