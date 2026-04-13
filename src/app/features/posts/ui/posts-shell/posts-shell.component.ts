import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-posts-shell',
  imports: [RouterOutlet],
  templateUrl: './posts-shell.component.html',
  styleUrl: './posts-shell.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsShellComponent {
  protected readonly facade = inject(PostsFacade);
}
