import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { ParamMap, convertToParamMap } from '@angular/router';
import { signal } from '@angular/core';
import { PostFormPageComponent } from './post-form-page.component';
import { PostsFacade } from '../../application/posts.facade';
import { AuthService } from '../../../../core/auth/auth.service';
import { translocoTestingModule } from '../../../../../test-helpers';
import { environment } from '../../../../../environments/environment';

const { alice } = environment.mockCredentials;

// ── Helpers ────────────────────────────────────────────────────────────────────

function makeParamMap(params: Record<string, string>) {
  return convertToParamMap(params);
}

// ── Stubs ──────────────────────────────────────────────────────────────────────

const selectedPost = signal<any>(null);
const selectedPostLoading = signal(false);
const selectedPostError = signal<unknown>(undefined);
const currentUser = signal<any>({ id: 1, name: alice.name, password: '' });

const facadeStub = {
  selectedPost,
  selectedPostLoading,
  selectedPostError,
  setSelectedPostId: vi.fn(),
  reloadSelectedPost: vi.fn(),
  createPost: vi.fn().mockResolvedValue(undefined),
  updatePost: vi.fn().mockResolvedValue(undefined),
  isOwner: vi.fn().mockReturnValue(true),
};

const authStub = { currentUser };

function makeActivatedRoute(params: Record<string, string> = {}) {
  const paramMapSubject = new BehaviorSubject<ParamMap>(makeParamMap(params));
  return { paramMap: paramMapSubject.asObservable(), _subject: paramMapSubject };
}

async function setup(params: Record<string, string> = {}) {
  const route = makeActivatedRoute(params);
  await TestBed.configureTestingModule({
    imports: [PostFormPageComponent, translocoTestingModule()],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: route },
      { provide: PostsFacade, useValue: facadeStub },
      { provide: AuthService, useValue: authStub },
    ],
  }).compileComponents();

  const fixture = TestBed.createComponent(PostFormPageComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  return fixture;
}

// ── Tests ──────────────────────────────────────────────────────────────────────

describe('PostFormPageComponent', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    selectedPost.set(null);
    selectedPostLoading.set(false);
    selectedPostError.set(undefined);
    currentUser.set({ id: 1, name: alice.name, password: '' });
    facadeStub.isOwner.mockReturnValue(true);
    facadeStub.createPost.mockResolvedValue(undefined);
    facadeStub.updatePost.mockResolvedValue(undefined);
  });

  describe('component bootstrap', () => {
    it('should create', async () => {
      const fixture = await setup();
      expect(fixture.componentInstance).toBeTruthy();
    });

    it('should start in "ready" pageState in create mode (no id param)', async () => {
      const fixture = await setup();
      expect(fixture.componentInstance.pageState()).toBe('ready');
    });
  });

  describe('create mode (/posts/new)', () => {
    it('should render "Nueva post" as the page title', async () => {
      const fixture = await setup();
      const h1: HTMLElement = fixture.nativeElement.querySelector('h1');
      expect(h1.textContent?.trim()).toBe('Nueva post');
    });

    it('should NOT call facade.setSelectedPostId on init in create mode', async () => {
      await setup();
      expect(facadeStub.setSelectedPostId).not.toHaveBeenCalled();
    });

    it('should render title, body, and tags inputs', async () => {
      const fixture = await setup();
      expect(fixture.nativeElement.querySelector('#post-title')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('#post-body')).toBeTruthy();
      expect(fixture.nativeElement.querySelector('#post-tags')).toBeTruthy();
    });

    it('should render the # prefix inside the tags wrapper', async () => {
      const fixture = await setup();
      // The # prefix is a plain <span> next to the tags input
      const spans: NodeListOf<HTMLSpanElement> = fixture.nativeElement.querySelectorAll(
        'div.relative span[aria-hidden="true"]',
      );
      const prefixSpan = Array.from(spans).find((s) => s.textContent?.trim() === '#');
      expect(prefixSpan).toBeTruthy();
    });

    it('should render Publicar as the submit button label', async () => {
      const fixture = await setup();
      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(btn.textContent?.trim()).toBe('Publicar');
    });

    it('should call facade.createPost with correct payload on valid submit', async () => {
      const fixture = await setup();
      const component = fixture.componentInstance;

      // Access the internal model via the public postForm
      (component as any).model.set({
        title: 'Mi gran post',
        body: 'Contenido suficiente aqui',
        tagsInput: 'angular, signals',
      });
      fixture.detectChanges();

      const form: HTMLFormElement = fixture.nativeElement.querySelector('form');
      form.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
      await fixture.whenStable();

      expect(facadeStub.createPost).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Mi gran post',
          body: 'Contenido suficiente aqui',
          tags: ['angular', 'signals'],
          userId: 1,
        }),
      );
    });

    it('should strip # prefix and trim whitespace from tags', async () => {
      const fixture = await setup();
      (fixture.componentInstance as any).model.set({
        title: 'Mi gran post',
        body: 'Contenido suficiente aqui',
        tagsInput: '#angular, #signals,  performance ',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.createPost).toHaveBeenCalledWith(
        expect.objectContaining({ tags: ['angular', 'signals', 'performance'] }),
      );
    });

    it('should handle empty tagsInput as an empty tags array', async () => {
      const fixture = await setup();
      (fixture.componentInstance as any).model.set({
        title: 'Mi gran post',
        body: 'Contenido suficiente aqui',
        tagsInput: '',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.createPost).toHaveBeenCalledWith(expect.objectContaining({ tags: [] }));
    });

    it('should filter out empty strings after splitting by comma', async () => {
      const fixture = await setup();
      (fixture.componentInstance as any).model.set({
        title: 'Mi gran post',
        body: 'Contenido suficiente aqui',
        tagsInput: 'angular,,,signals',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.createPost).toHaveBeenCalledWith(
        expect.objectContaining({ tags: ['angular', 'signals'] }),
      );
    });

    it('should set submitError when createPost throws', async () => {
      facadeStub.createPost.mockRejectedValue(new Error('Server error'));
      const fixture = await setup();
      (fixture.componentInstance as any).model.set({
        title: 'Mi gran post',
        body: 'Contenido suficiente aqui',
        tagsInput: '',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(fixture.componentInstance.submitError()).toBe('Server error');
    });
  });

  describe('edit mode (/posts/:id/edit)', () => {
    it('should start in "loading" pageState when route has id param and post not loaded', async () => {
      const fixture = await setup({ id: '5' });
      expect(fixture.componentInstance.pageState()).toBe('loading');
    });

    it('should call facade.setSelectedPostId with the numeric id from the route', async () => {
      await setup({ id: '5' });
      expect(facadeStub.setSelectedPostId).toHaveBeenCalledWith(5);
    });

    it('should render "Editar post" as the page title once ready', async () => {
      const fixture = await setup({ id: '5' });
      // Simulate post loaded
      selectedPost.set({ id: 5, userId: 1, title: 'Old title', body: 'Old body', tags: ['ng'] });
      fixture.detectChanges();
      await fixture.whenStable();

      const h1: HTMLElement = fixture.nativeElement.querySelector('h1');
      expect(h1?.textContent?.trim()).toBe('Editar post');
    });

    it('should pre-populate form with post data when owner', async () => {
      const fixture = await setup({ id: '5' });
      selectedPost.set({
        id: 5,
        userId: 1,
        title: 'Old title',
        body: 'Old body',
        tags: ['ng', 'forms'],
      });
      fixture.detectChanges();
      await fixture.whenStable();

      const model = (fixture.componentInstance as any).model();
      expect(model.title).toBe('Old title');
      expect(model.body).toBe('Old body');
      expect(model.tagsInput).toBe('ng, forms');
    });

    it('should set pageState to "forbidden" when not owner', async () => {
      facadeStub.isOwner.mockReturnValue(false);
      const fixture = await setup({ id: '5' });
      selectedPost.set({ id: 5, userId: 99, title: 'Other', body: 'Content', tags: [] });
      fixture.detectChanges();
      await fixture.whenStable();

      expect(fixture.componentInstance.pageState()).toBe('forbidden');
    });

    it('should set pageState to "error" when selectedPostError is set', async () => {
      selectedPostError.set(new Error('Not found'));
      const fixture = await setup({ id: '99' });
      await fixture.whenStable();

      expect(fixture.componentInstance.pageState()).toBe('error');
    });

    it('should render "Guardar cambios" as submit label in edit mode', async () => {
      const fixture = await setup({ id: '5' });
      selectedPost.set({ id: 5, userId: 1, title: 'Old title', body: 'Old body', tags: [] });
      fixture.detectChanges();
      await fixture.whenStable();

      const btn: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(btn?.textContent?.trim()).toBe('Guardar cambios');
    });

    it('should call facade.updatePost with correct payload on valid submit', async () => {
      const fixture = await setup({ id: '5' });
      selectedPost.set({ id: 5, userId: 1, title: 'Old title', body: 'Old body', tags: [] });
      fixture.detectChanges();
      await fixture.whenStable();

      (fixture.componentInstance as any).model.set({
        title: 'New title here',
        body: 'New body content long enough',
        tagsInput: 'angular',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(facadeStub.updatePost).toHaveBeenCalledWith(5, {
        title: 'New title here',
        body: 'New body content long enough',
        tags: ['angular'],
      });
    });

    it('should NOT pre-populate form when selectedPost has a different id (stale)', async () => {
      const fixture = await setup({ id: '5' });
      // Post with different id (stale from previous page)
      selectedPost.set({ id: 3, userId: 1, title: 'Stale', body: 'Stale body', tags: [] });
      fixture.detectChanges();
      await fixture.whenStable();

      // Form model should remain empty — stale post data ignored by the populate effect
      const model = (fixture.componentInstance as any).model();
      expect(model.title).toBe('');
      expect(model.body).toBe('');
    });

    it('should set submitError when updatePost throws', async () => {
      facadeStub.updatePost.mockRejectedValue(new Error('Update failed'));
      const fixture = await setup({ id: '5' });
      selectedPost.set({ id: 5, userId: 1, title: 'Old title', body: 'Old body', tags: [] });
      fixture.detectChanges();
      await fixture.whenStable();

      (fixture.componentInstance as any).model.set({
        title: 'New title here',
        body: 'New body content long enough',
        tagsInput: '',
      });
      fixture.detectChanges();

      fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
      await fixture.whenStable();

      expect(fixture.componentInstance.submitError()).toBe('Update failed');
    });
  });

  describe('action bar', () => {
    it('should render a Cancelar link pointing to /posts', async () => {
      const fixture = await setup();
      const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a[routerLink="/posts"]');
      expect(link?.textContent?.trim()).toBe('Cancelar');
    });
  });
});
