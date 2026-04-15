import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-posts-shell',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './posts-shell.component.html',
  styleUrl: './posts-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsShellComponent {
  protected readonly facade = inject(PostsFacade);

  private readonly router = inject(Router);
  private readonly navEnd = toSignal(
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)),
  );
  protected readonly showHeader = computed(() => {
    this.navEnd();
    return this.router.url.split('?')[0] === '/posts';
  });
}
