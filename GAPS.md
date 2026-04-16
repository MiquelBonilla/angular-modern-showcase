# Quality Gaps — angular-modern-showcase

Audit date: 2026-04-16. All functional requirements DONE. Only quality/testing gaps remain.

## Priority queue

### 1. ESLint — `[ ]`
- Install `@angular-eslint/eslint-plugin`, `@angular-eslint/template-parser`, `typescript-eslint`
- Configure `eslint.config.ts` with Angular + TS rules
- Add `lint` script to `package.json`

### 2. Prettier — `[ ]`
- Config already in `package.json` (singleQuote, printWidth:100, Angular HTML parser)
- Install `prettier` as devDependency
- Add `format` + `format:check` scripts

### 3. Husky + lint-staged — `[ ]`
- Install `husky` + `lint-staged`
- `pre-commit` hook → runs lint-staged (ESLint + Prettier on staged files)
- Configure `lint-staged` in `package.json`

### 4. commitlint — `[ ]`
- Install `@commitlint/cli` + `@commitlint/config-conventional`
- `commit-msg` hook → `commitlint --edit`
- Add `commitlint.config.ts`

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
