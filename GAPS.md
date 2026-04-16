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

### 5. Testing Library — `[ ]`
- Install `@testing-library/angular` + `@testing-library/user-event` + `@testing-library/jest-dom`
- Rewrite/expand key specs:
  - auth.service.spec.ts
  - auth.guard.spec.ts
  - login-page.component.spec.ts
  - post-list-page.component.spec.ts
  - post-detail-page.component.spec.ts
  - post-form-page.component.spec.ts (ownership/forbidden)
  - posts.facade.spec.ts
  - comments.facade.spec.ts

### 6. Playwright e2e — `[ ]`
- Install `@playwright/test`
- Configure `playwright.config.ts`
- Write critical flow: login → browse posts → create post → add comment → logout

---

## Completed

_(none yet)_
