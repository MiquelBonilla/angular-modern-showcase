import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { noAuthGuard } from './core/guards/no-auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'posts', pathMatch: 'full' },
  {
    path: 'login',
    canActivate: [noAuthGuard],
    loadComponent: () =>
      import('./features/login/ui/login-page/login-page.component').then(
        (m) => m.LoginPageComponent,
      ),
  },
  {
    path: 'posts',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/posts/ui/posts-shell/posts-shell.component').then(
        (m) => m.PostsShellComponent,
      ),
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/posts/ui/post-list-page/post-list-page.component').then(
            (m) => m.PostListPageComponent,
          ),
      },
      {
        path: 'new',
        loadComponent: () =>
          import('./features/posts/ui/post-form-page/post-form-page.component').then(
            (m) => m.PostFormPageComponent,
          ),
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./features/posts/ui/post-detail-page/post-detail-page.component').then(
            (m) => m.PostDetailPageComponent,
          ),
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./features/posts/ui/post-form-page/post-form-page.component').then(
            (m) => m.PostFormPageComponent,
          ),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
