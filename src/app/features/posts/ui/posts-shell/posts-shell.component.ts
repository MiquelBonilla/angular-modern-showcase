import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-posts-shell',
  imports: [RouterOutlet, RouterLink, TranslocoDirective],
  templateUrl: './posts-shell.component.html',
  styleUrl: './posts-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsShellComponent {
  protected readonly facade = inject(PostsFacade);

  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly translocoService = inject(TranslocoService);

  private readonly navEnd = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
  );

  protected readonly showHeader = computed(() => {
    this.navEnd();
    return this.router.url.split('?')[0] === '/posts';
  });

  readonly activeLang = toSignal(this.translocoService.langChanges$, {
    initialValue: this.translocoService.getActiveLang(),
  });

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const saved = localStorage.getItem('lang');
      if (saved && ['es', 'en'].includes(saved)) {
        this.translocoService.setActiveLang(saved);
      }
    }
  }

  setLang(lang: string): void {
    this.translocoService.setActiveLang(lang);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('lang', lang);
    }
  }
}
