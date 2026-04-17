import {
  APP_INITIALIZER,
  ApplicationConfig,
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import {
  provideClientHydration,
  withEventReplay,
  withHttpTransferCache,
} from '@angular/platform-browser';
import { provideTransloco, TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { AUTH_REPOSITORY } from './features/login/domain/auth.repository';
import { AuthHttpRepository } from './features/login/infrastructure/auth-http.repository';
import { USER_REPOSITORY } from './features/login/domain/user.repository';
import { UsersHttpRepository } from './features/login/infrastructure/users-http.repository';
import { POST_REPOSITORY } from './features/posts/domain/post.repository';
import { PostHttpRepository } from './features/posts/infrastructure/post-http.repository';
import { COMMENT_REPOSITORY } from './features/posts/domain/comment.repository';
import { CommentHttpRepository } from './features/posts/infrastructure/comment-http.repository';
import { TranslocoHttpLoader } from './core/i18n/transloco-http.loader';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideClientHydration(withEventReplay(), withHttpTransferCache()),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor])),
    { provide: AUTH_REPOSITORY, useClass: AuthHttpRepository },
    { provide: USER_REPOSITORY, useClass: UsersHttpRepository },
    { provide: POST_REPOSITORY, useClass: PostHttpRepository },
    { provide: COMMENT_REPOSITORY, useClass: CommentHttpRepository },
    provideTransloco({
      config: {
        availableLangs: ['es', 'en'],
        defaultLang: 'es',
        fallbackLang: 'es',
        reRenderOnLangChange: true,
        prodMode: !isDevMode(),
        missingHandler: { logMissingKey: true, useFallbackTranslation: true },
      },
      loader: TranslocoHttpLoader,
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: (t: TranslocoService) => () => firstValueFrom(t.load(t.getActiveLang())),
      deps: [TranslocoService],
      multi: true,
    },
  ],
};
