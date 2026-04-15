import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { form, FormField, submit, required, minLength, maxLength } from '@angular/forms/signals';
import { PostsFacade } from '../../application/posts.facade';
import { AuthService } from '../../../../core/auth/auth.service';
import { LoadingSpinnerComponent } from '../../../../shared/ui/loading-spinner/loading-spinner.component';
import { ErrorStateComponent } from '../../../../shared/ui/error-state/error-state.component';
import { ForbiddenStateComponent } from '../../../../shared/ui/forbidden-state/forbidden-state.component';

type PageState = 'loading' | 'ready' | 'error' | 'forbidden';

@Component({
  selector: 'app-post-form-page',
  imports: [RouterLink, FormField, LoadingSpinnerComponent, ErrorStateComponent, ForbiddenStateComponent],
  templateUrl: './post-form-page.component.html',
  styleUrl: './post-form-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostFormPageComponent {
  protected readonly facade = inject(PostsFacade);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // ── Route param (reactive) ───────────────────────────────────────────────────
  private readonly routeId = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((p) => p.get('id'))),
  );

  readonly isEditMode = computed(() => !!this.routeId());
  readonly postId = computed(() => Number(this.routeId()));

  // ── Page state ───────────────────────────────────────────────────────────────
  readonly pageState = signal<PageState>('ready');
  readonly submitError = signal<string | null>(null);

  // ── Signal Form ──────────────────────────────────────────────────────────────
  // tags stored as comma-separated string; parsed to string[] on submit
  private readonly model = signal({ title: '', body: '', tagsInput: '' });

  readonly postForm = form(this.model, (s) => {
    required(s.title, { message: 'El título es requerido' });
    minLength(s.title, 5, { message: 'El título debe tener al menos 5 caracteres' });
    maxLength(s.title, 120, { message: 'El título no puede superar los 120 caracteres' });
    required(s.body, { message: 'El contenido es requerido' });
    minLength(s.body, 10, { message: 'El contenido debe tener al menos 10 caracteres' });
  });

  constructor() {
    // Trigger post load when entering edit mode
    effect(() => {
      if (!this.isEditMode()) return;
      this.retryLoad();
    });

    // Populate form once selectedPost arrives; guard against stale data from
    // previous navigations by checking post.id === postId()
    effect(() => {
      const post = this.facade.selectedPost();
      if (!this.isEditMode() || !post) return;
      if (post.id !== this.postId()) return;

      if (!this.facade.isOwner(post.userId)) {
        this.pageState.set('forbidden');
        return;
      }

      this.model.set({
        title: post.title,
        body: post.body,
        tagsInput: (post.tags ?? []).join(', '),
      });
      this.pageState.set('ready');
    });
  }

  protected retryLoad(): void {
    this.pageState.set('loading');
    this.facade.loadPost(this.postId()).catch(() => this.pageState.set('error'));
  }

  protected onSubmit(): void {
    submit(this.postForm, async () => {
      this.submitError.set(null);
      const { title, body, tagsInput } = this.model();
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim().replace(/^#/, ''))
        .filter(Boolean);

      try {
        if (this.isEditMode()) {
          await this.facade.updatePost(this.postId(), { title, body, tags });
          await this.router.navigate(['/posts', this.postId()]);
        } else {
          const currentUser = this.authService.currentUser();
          if (!currentUser) throw new Error('Usuario no autenticado');
          await this.facade.createPost({
            title,
            body,
            tags,
            userId: currentUser.id,
            createdAt: new Date().toISOString(),
          });
          await this.router.navigate(['/posts']);
        }
      } catch (err) {
        this.submitError.set(err instanceof Error ? err.message : 'Error al guardar el post');
      }
    });
  }
}
