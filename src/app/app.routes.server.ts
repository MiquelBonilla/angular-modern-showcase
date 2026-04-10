import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'login', renderMode: RenderMode.Client },
  { path: 'posts/:id', renderMode: RenderMode.Server },
  { path: 'posts/:id/edit', renderMode: RenderMode.Server },
  { path: '**', renderMode: RenderMode.Prerender },
];
