import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';

function buildPages(current: number, total: number, window = 2): (number | '...')[] {
  if (total <= 1) return [1];

  const shown = new Set<number>([1, total, current]);
  for (let d = -window; d <= window; d++) {
    const p = current + d;
    if (p >= 1 && p <= total) shown.add(p);
  }

  const sorted = [...shown].sort((a, b) => a - b);
  const result: (number | '...')[] = [];
  for (let i = 0; i < sorted.length; i++) {
    result.push(sorted[i]);
    if (i < sorted.length - 1 && sorted[i + 1] - sorted[i] > 1) {
      result.push('...');
    }
  }
  return result;
}

@Component({
  selector: 'app-paginator',
  imports: [TranslocoPipe],
  templateUrl: './paginator.component.html',
  styleUrl: './paginator.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginatorComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly isMobile = signal(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const mql = window.matchMedia('(max-width: 639px)');
      this.isMobile.set(mql.matches);
      const handler = (e: MediaQueryListEvent) => this.isMobile.set(e.matches);
      mql.addEventListener('change', handler);
      this.destroyRef.onDestroy(() => mql.removeEventListener('change', handler));
    }
  }

  // Mobile: show only first, current, last (window=0)
  // Desktop: show ±2 neighbours (window=2)
  private readonly windowSize = computed(() => (this.isMobile() ? 0 : 2));

  protected readonly pages = computed(() =>
    buildPages(this.currentPage(), this.totalPages(), this.windowSize()),
  );

  protected goTo(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) return;
    this.pageChange.emit(page);
  }
}
