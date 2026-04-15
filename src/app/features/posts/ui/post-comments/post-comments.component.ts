import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  ViewChild,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { form, FormField, submit, required, minLength } from '@angular/forms/signals';
import { LoadingSpinnerComponent } from '../../../../shared/ui/loading-spinner/loading-spinner.component';
import { PostsFacade } from '../../application/posts.facade';

@Component({
  selector: 'app-post-comments',
  imports: [FormField, DatePipe, LoadingSpinnerComponent],
  templateUrl: './post-comments.component.html',
  styleUrl: './post-comments.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent implements OnDestroy {
  protected readonly facade = inject(PostsFacade);

  readonly postId = input.required<number>();

  @ViewChild('sentinel')
  private set sentinel(el: ElementRef<HTMLElement> | undefined) {
    this.sentinelRef = el;
    this.setupObserver();
  }
  private sentinelRef?: ElementRef<HTMLElement>;

  // ── Local state ──────────────────────────────────────────────────────────────
  readonly isSubmitting = signal(false);
  readonly submitError = signal<string | null>(null);

  // ── Signal Form ──────────────────────────────────────────────────────────────
  private readonly commentModel = signal({ body: '' });

  readonly commentForm = form(this.commentModel, (s) => {
    required(s.body, { message: 'El comentario no puede estar vacío' });
    minLength(s.body, 5, { message: 'El comentario debe tener al menos 5 caracteres' });
  });

  // ── IntersectionObserver ─────────────────────────────────────────────────────
  private observer: IntersectionObserver | null = null;

  constructor() {
    // Declarar qué post está activo → dispara carga paginada en facade
    effect(() => {
      this.facade.commentsPostId.set(this.postId());
    });

  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

private setupObserver(): void {
    this.observer?.disconnect();
    const sentinel = this.sentinelRef?.nativeElement;
    
    // Si no hay centinela o ya no hay más comentarios, abortamos.
    if (!sentinel || !this.facade.hasMoreComments()) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        // Añadimos la guardia: !this.facade.commentsLoading()
        if (entries[0].isIntersecting && !this.facade.commentsLoading()) {
          this.facade.loadNextCommentsPage();
        }
      },
      { threshold: 0.1 },
    );
    this.observer.observe(sentinel);
  }

  protected onSubmitComment(): void {
    submit(this.commentForm, async () => {
      this.isSubmitting.set(true);
      this.submitError.set(null);
      try {
        await this.facade.createComment(this.commentModel().body, this.postId());
        this.commentModel.set({ body: '' });
        this.commentForm().reset();
      } catch (err) {
        this.submitError.set(
          err instanceof Error ? err.message : 'Error al publicar el comentario',
        );
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }

  protected onDeleteComment(commentId: number): void {
    this.facade.deleteComment(commentId, this.postId());
  }
}
