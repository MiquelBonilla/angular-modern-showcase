# Quality Gaps — angular-modern-showcase

Audit date: 2026-04-16. All functional requirements DONE. Only quality/testing gaps remain.

## Priority queue

### 1. ESLint — `[x]` ✓ 2026-04-16
- Installed `@angular-eslint/eslint-plugin`, `@angular-eslint/template-parser`, `typescript-eslint`, `eslint`
- `eslint.config.ts` configured with Angular + TS rules
- Scripts added: `lint`, `lint:fix`
- Fixed 2 real errors: `App` → `AppComponent`, unused imports

### 2. Prettier — `[x]` ✓ 2026-04-16
- Config already in `package.json` (singleQuote, printWidth:100, Angular HTML parser)
- Installed `prettier` as devDependency
- Scripts added: `format`, `format:check`
- Formatted 81 files

### 3. Husky + lint-staged — `[x]` ✓ 2026-04-16
- Installed `husky` + `lint-staged`
- `.husky/pre-commit` → runs `npx lint-staged`
- `lint-staged` config in `package.json`: ESLint + Prettier on `.ts/.html`, Prettier on `.css/.json`
- `prepare` script auto-installs hooks on `npm install`

### 4. commitlint — `[x]` ✓ 2026-04-16
- Installed `@commitlint/cli` + `@commitlint/config-conventional`
- `commitlint.config.ts` extends conventional config, caps header at 100 chars
- `.husky/commit-msg` hook enforces on every commit

### 5. Testing Library — `[x]` ✓ 2026-04-16
- Installed `@testing-library/angular`, `@testing-library/user-event`, `@testing-library/jest-dom`
- Created `src/test-setup.ts`: imports jest-dom matchers + mocks window.matchMedia for JSDOM
- Created `src/test-helpers.ts`: `translocoTestingModule()` helper with real es/en translations
- Wired setupFiles in angular.json + @testing-library/jest-dom types in tsconfig.spec.json
- Rewrote/fixed all 15 spec files — 81 tests passing (0 failures):
  - login-form: render + userEvent submit/validation
  - login-page: facade mock + form delegation
  - post-card: render/screen assertions
  - post-list-page: state (loading/empty/error/posts) + facade mock
  - posts-shell: facade mock + Transloco
  - post-form-page: create/edit/ownership/forbidden flows (25 tests)
  - post-detail-page: all states + ownership (12 tests)
  - post-comments: CommentsFacade mock (fixed wrong facade), defer removed from unit scope
  - paginator: render + userEvent navigation
  - shared state components: pass-through

### 6. Playwright e2e — `[ ]`
- Install `@playwright/test`
- Configure `playwright.config.ts`
- Write critical flow: login → browse posts → create post → add comment → logout

---

## Completed

_(none yet)_
