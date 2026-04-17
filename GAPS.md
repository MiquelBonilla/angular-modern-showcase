# Gaps & Implementation Plan — angular-modern-showcase

Last updated: 2026-04-17. Quality tooling + Playwright done. Pending: valorables + e2e hardening.

---

## ✅ Completed

| # | Item | Date |
|---|------|------|
| 1 | ESLint | 2026-04-16 |
| 2 | Prettier | 2026-04-16 |
| 3 | Husky + lint-staged | 2026-04-16 |
| 4 | commitlint (Conventional Commits) | 2026-04-16 |
| 5 | Testing Library — 81 tests passing | 2026-04-16 |
| 6 | Playwright e2e — 6 critical flow tests | 2026-04-16 |

---

## 🔴 P1 — Query params for filters + pagination

**Branch:** `feat/query-params-filters`
**Requirement:** valorable listed explicitly; implied by acceptance criteria "listado permite paginar y filtrar".
**Problem:** `searchQuery`, `authorFilter`, `tagFilter`, `currentPage` live only in `PostsFacade` signals. Reload loses state. URL not shareable.

### Files to touch

| File | Change |
|------|--------|
| `features/posts/ui/post-list-page/post-list-page.component.ts` | Inject `ActivatedRoute` + `Router`; sync params ↔ facade on init + effect |
| `features/posts/ui/post-list-page/post-list-page.component.html` | No change needed (already reads from facade) |
| `features/posts/application/posts.facade.ts` | No structural change; setters already exist |
| `e2e/critical-flow.e2e.ts` | Add test: apply filter → reload → filter persists in URL |

### Implementation plan

```
Step 1 — Read params on init
  - toSignal(route.queryParamMap) → routeParams signal
  - effect: when routeParams changes push values to facade setters
    (parse 'page', 'author', 'tag', 'q' → typed values)

Step 2 — Write params on signal change
  - effect: watch facade.currentPage(), .authorFilter(), .tagFilter(), .searchQuery()
  - router.navigate([], { queryParams: {...}, replaceUrl: true })
  - guard: skip navigate if URL already matches (avoids loop)

Step 3 — Loop prevention
  - Flag _syncingFromUrl = false in component
  - Set true before calling facade setters from URL; reset in queueMicrotask
  - Write-to-URL effect checks flag and skips if true

Step 4 — Search input lives in PostsShellComponent
  - Verify shell search input still calls facade.setSearchQuery()
  - PostListPage only needs to read facade.searchQuery() to write URL
  - No change needed in shell if facade is the single source of truth
```

### URL shape
```
/posts?page=2&author=1&tag=angular&q=hooks
```

### Tests to add / update
- `post-list-page.component.spec.ts`: mock ActivatedRoute with queryParamMap, verify facade setters called on init
- `e2e/critical-flow.e2e.ts`: filter by author → reload → filter still active

---

## 🟡 P2 — E2E: forced navigation ownership test

**Branch:** add to `feat/query-params-filters` or `test/e2e-ownership`
**Problem:** Current e2e tests don't verify that forcing `/posts/:id/edit` for a non-owned post shows `forbidden` state.

### Implementation plan

```
Step 1 — Identify a post not owned by alice (userId != 1)
  - From db.json: find a post where userId = 2 (bruno) → use that id

Step 2 — Add tests in e2e/critical-flow.e2e.ts

  test('forced navigation to edit non-owned post shows forbidden') {
    loginAs(page, 'alice', 'alice123')
    page.goto('/posts/BRUNO_POST_ID/edit')
    expect(page.locator('app-forbidden-state')).toBeVisible()
  }

  test('non-owner post detail hides edit/delete buttons') {
    loginAs(page, 'alice', 'alice123')
    page.goto('/posts/BRUNO_POST_ID')
    expect(page.getByTestId('edit-btn')).not.toBeVisible()
  }
```

### Note on selectors
- Add `data-testid="edit-btn"` and `data-testid="delete-btn"` to post-detail template
- Or rely on `getByRole('link', { name: /edit/i })` if i18n stable

---

## 🟡 P3 — Optimistic updates (comments)

**Branch:** `feat/optimistic-comments`
**Requirement:** valorable.
**Problem:** Create/delete comment waits for server response before updating UI.

### Files to touch

| File | Change |
|------|--------|
| `features/posts/application/comments.facade.ts` | Add optimistic update + rollback on error |

### Implementation plan

```
createComment (optimistic):
  1. Generate temp id: -(Date.now())
  2. allComments.update(prev => [...prev, { ...tempComment, id: tempId }])
  3. try {
       const real = await repo.createComment(...)
       allComments.update(prev => prev.map(c => c.id === tempId ? real : c))
     }
  4. catch { allComments.update(prev => prev.filter(c => c.id !== tempId)); throw }

deleteComment (optimistic):
  1. const backup = allComments()
  2. allComments.update(prev => prev.filter(c => c.id !== commentId))
  3. try { await repo.deleteComment(commentId) }
  4. catch { allComments.set(backup); throw }

updateComment (optimistic):
  1. const backup = allComments()
  2. allComments.update(prev => prev.map(c => c.id === id ? { ...c, body } : c))
  3. try { const real = await repo.updateComment(...); sync final data }
  4. catch { allComments.set(backup); throw }
```

### Tests
- `post-comments.component.spec.ts`: verify comment appears in list before repo promise resolves (mock delayed repo)

---

## 🟢 P4 — Accessibility hardening

**Branch:** `feat/a11y`
**Requirement:** valorable.
**Problem:** Partial aria coverage. Missing on post-card, post-list grid, form labels.

### Audit checklist

| Component | Issue | Fix |
|-----------|-------|-----|
| `post-card` | No semantic landmark | wrap with `<article>` |
| `post-list-page` | Grid `<div>` has no list semantics | `<ul>` + `<li>` wrapping cards |
| `post-form-page` | Verify `<label for>` matches input `id` | Check each field |
| `post-comments` | New comment `<textarea>` has no label | Add `<label>` or `aria-label` |
| Shell language toggle | Button needs `aria-label` | `aria-label="Change language"` |
| Paginator | Active page needs `aria-current="page"` | Add if missing |

### Tests
- `post-card.component.spec.ts`: `getByRole('article')` assertion
- `paginator.component.spec.ts`: `aria-current` on active page button

---

## 🟢 P5 — Animations

**Branch:** `feat/animations`
**Requirement:** valorable (lowest priority).
**Problem:** No transitions/animations.

### Plan (Tailwind-only, avoid @angular/animations bundle cost)

| Element | Animation |
|---------|-----------|
| Post card grid appear | `@keyframes fadeInUp` custom in `styles.css`, applied via `animate-*` |
| Page route transitions | Needs `@angular/animations` + RouterOutlet — skip if time limited |
| Filter/search feedback | `transition-opacity duration-150` on results container |
| Loading → content | Already smooth via `@if` / `@defer` |

---

## 🟢 P6 — SSR cache + hydration

**Branch:** `feat/ssr-hydration`
**Requirement:** valorable.
**Problem:** SSR configured but `HttpTransferCache` not enabled; may double-fetch on hydration.

### Plan

```
Step 1 — Enable in app.config.ts
  provideClientHydration(withHttpTransferCache())

Step 2 — Verify no double-fetch
  npm run build && npm run serve:ssr:angular-modern-showcase
  Network tab: tags + first posts page should not re-request on hydration

Step 3 — SSR-guard AuthService
  Wrap localStorage calls with isPlatformBrowser() if not already done
```

---

## 📋 Execution order

```
P1 Query params + URL sync     ← START HERE
  └─ P2 E2E ownership           ← add to same branch
P3 Optimistic comments          ← standalone, ~1h
P4 Accessibility                ← standalone, ~1h
P5 Animations                   ← if time allows
P6 SSR hydration                ← if time allows, needs build test
```

---

## 📝 README final (before delivery)

- [ ] `README.md`: execution instructions (mock API + ng serve commands)
- [ ] `README.md`: technical decisions note (signals over RxJS, DDD layers, httpResource justification, rxResource for paginated headers)
- [ ] `README.md`: AI usage note (Claude Code — what was automated vs reviewed manually)
- [ ] `environment.prod.ts`: set real API URL or document mock-only deployment
