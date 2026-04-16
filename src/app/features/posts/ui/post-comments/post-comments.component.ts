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
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { form, FormField, submit, required, minLength } from '@angular/forms/signals';
import { LoadingSpinnerComponent } from '../../../../shared/ui/loading-spinner/loading-spinner.component';
import { CommentsFacade } from '../../application/comments.facade';
import type { CommentWithAuthor } from '../../domain/comment.model';

@Component({
  selector: 'app-post-comments',
  imports: [FormField, DatePipe, LoadingSpinnerComponent, TranslocoDirective],
  templateUrl: './post-comments.component.html',
  styleUrl: './post-comments.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostCommentsComponent implements OnDestroy {
  protected readonly facade = inject(CommentsFacade);
  private readonly translocoService = inject(TranslocoService);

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

  // ── Edit state ───────────────────────────────────────────────────────────────
  readonly editingCommentId = signal<number | null>(null);
  readonly editBody = signal('');
  readonly isEditSubmitting = signal(false);
  readonly editError = signal<string | null>(null);

  // ── Signal Form ──────────────────────────────────────────────────────────────
  private readonly commentModel = signal({ body: '' });

  readonly commentForm = form(this.commentModel, (s) => {
    required(s.body, { message: 'comments.errors.empty' });
    minLength(s.body, 5, { message: 'comments.errors.minLength' });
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
          err instanceof Error
            ? err.message
            : this.translocoService.translate('comments.errors.publishFailed'),
        );
      } finally {
        this.isSubmitting.set(false);
      }
    });
  }

  protected onStartEdit(comment: CommentWithAuthor): void {
    this.editingCommentId.set(comment.id);
    this.editBody.set(comment.body);
    this.editError.set(null);
  }

  protected onCancelEdit(): void {
    this.editingCommentId.set(null);
    this.editBody.set('');
    this.editError.set(null);
  }

  protected async onSaveEdit(commentId: number): Promise<void> {
    const body = this.editBody().trim();
    if (!body || body.length < 5) return;
    this.isEditSubmitting.set(true);
    this.editError.set(null);
    try {
      await this.facade.updateComment(commentId, body);
      this.editingCommentId.set(null);
      this.editBody.set('');
    } catch (err) {
      this.editError.set(
        err instanceof Error
          ? err.message
          : this.translocoService.translate('comments.errors.editFailed'),
      );
    } finally {
      this.isEditSubmitting.set(false);
    }
  }

  protected onDeleteComment(commentId: number): void {
    this.facade.deleteComment(commentId);
  }
}
