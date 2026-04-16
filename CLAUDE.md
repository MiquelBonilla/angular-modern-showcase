# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Communication Style

Use **caveman mode (ultra)** by default in every response. Activate via `/caveman` skill at session start. Never revert unless user says "stop caveman" or "normal mode".

## Commands

```bash
# Dev server (http://localhost:4200)
npm start

# Production build (outputs to dist/)
npm run build

# Watch build (dev)
npm run watch

# Run unit tests (Vitest)
npm test

# Run a single test file
npx vitest run src/path/to/file.spec.ts

# Serve SSR build
npm run serve:ssr:angular-modern-showcase

# Start mock backend (json-server)
npx json-server db.json
```

## Stack

- **Angular 21** — standalone components, signals, zoneless, SSR via `@angular/ssr` + Express 5
- **TailwindCSS 4** — configured via PostCSS (`.postcssrc.json`)
- **Vitest** — unit test runner (configured under `@angular/build:unit-test` in `angular.json`)
- **Prettier** — config in `package.json` (`singleQuote`, `printWidth: 100`, Angular parser for HTML)
- **json-server** — mock REST backend from `db.json` (`users`, `posts` with `userId`, `comments` with `postId`/`userId`)

## Architecture

The project follows **Screaming Architecture** at the top level (`src/app/`), with **DDD/Clean Architecture** within each feature:

```
src/app/
├── core/           # App-wide singletons: interceptors, guards, auth service
├── features/
│   ├── login/
│   │   ├── application/   # use cases, facades
│   │   ├── domain/        # models, repository interfaces
│   │   ├── infrastructure/ # HTTP adapters, json-server impl
│   │   └── ui/            # components (containers + presentational)
│   └── posts/
│       ├── application/
│       ├── domain/
│       ├── infrastructure/
│       └── ui/
└── shared/         # Reusable UI components, pipes, utilities
```

### Key Angular patterns in use

- **Standalone components** everywhere — no NgModules
- **Signals** for all state; use `signal()`, `computed()`, `effect()`
- **Signal Forms** — import from `@angular/forms`. Never use `FormControl` / `FormGroup` / `FormBuilder`. Always read `signal-forms.md` before writing any form.
- **`httpResource`** for data fetching (experimental API, use deliberately)
- **Lazy-loaded routes** — each feature loaded via `loadComponent` or `loadChildren`
- **`@defer`** — used for comments in post detail to avoid eager loading
- **i18n** — runtime via Transloco (or ngx-translate); `es` and `en` required. Every user-visible string literal must have a matching entry in **both** `public/i18n/en.json` and `public/i18n/es.json`. Never hardcode display text — always use a `t('key')` call and add the key to both files before considering the task done.
- **Repository DI pattern** — repositories injected via `InjectionToken<IRepo>`, never the class directly. Facades use `inject(REPO_TOKEN)` not `inject(RepoClass)`.
- **Zoneless** — `provideExperimentalZonelessChangeDetection()` is active. Never call `NgZone.run()` or `markForCheck()`.
- **File structure** — Every component must have at minimum three files: `component-name.component.ts`, `component-name.component.html`, and `component-name.component.spec.ts`. Always use `templateUrl` (never inline `template`). Add a `component-name.component.css` only when component-scoped styles are needed.
- **CSS @apply** — Any `class="..."` attribute longer than 80 characters, or any repeated Tailwind class combination within the same component, must be extracted to the component's `.css` file using `@apply`. Use semantic BEM-style names (e.g., `.form-input`, `.paginator-nav-btn`). Register the file with `styleUrl` in the decorator. Never write inline class strings longer than 80 characters.
- **CSS @reference** — Every component `.css` file that uses `@apply` must start with `@reference "tailwindcss";` as its first line. This is required by Tailwind CSS v4 so the build can resolve utility classes inside `@apply` without duplicating the stylesheet.

### Routing

```
/login          → LoginPage (public)
/posts          → PostListPage (protected, lazy)
/posts/new      → PostFormPage (protected, lazy)
/posts/:id      → PostDetailPage (protected, lazy)
/posts/:id/edit → PostFormPage (protected, lazy)
```

Guards live in `core/` and redirect to `/login` when no session exists. Unauthorized edit/delete attempts (forced navigation) must be handled with a `forbidden` state, not just hidden UI.

### Auth flow

Login validates `name` + `password` against `json-server /users`. On success, a static token is generated/simulated and stored (persisted across reloads). An `HttpInterceptor` in `core/` attaches the token to all authenticated requests. Logout clears the session.

### UI states

All main views must handle four explicit states: `loading`, `empty`, `error`, `forbidden`. No silent failures.

### Mobile-first

> **Rule:** Design every template starting from the smallest screen (375 px). Add `sm:` / `md:` / `lg:` breakpoint prefixes to enhance layout — never use them as the base. Default (unprefixed) classes must work on a narrow mobile viewport.
>
> - Stack elements vertically by default; use `flex-row` or `grid-cols-N` only at `sm:` and above
> - Minimum tap target: 44 × 44 px — use generous `px`/`py` on interactive elements
> - Test unprefixed classes on a narrow viewport before adding breakpoint variants

TailwindCSS utility classes; all layouts designed for mobile first, then enhanced for desktop breakpoints.

---

## Scaffold Map

Bootstrap shell (do not recreate):
- `src/app/app.ts`, `app.html`, `app.css`, `app.routes.ts`, `app.config.ts`, `app.config.server.ts`, `app.routes.server.ts`

Files modified during initial scaffold:
- `src/app/app.config.ts` — zoneless + httpClient + authInterceptor providers wired
- `src/app/app.routes.ts` — all lazy routes with authGuard wired
- `src/app/app.ts` — `ChangeDetectionStrategy.OnPush` added

Scaffold files (skeleton present, implementation pending):

**Core:**
- `core/auth/auth.service.ts`
- `core/guards/auth.guard.ts`
- `core/interceptors/auth.interceptor.ts`

**Login feature:**
- `features/login/domain/login.model.ts`
- `features/login/domain/auth.repository.ts`
- `features/login/application/login.facade.ts`
- `features/login/infrastructure/auth-http.repository.ts`
- `features/login/ui/login-page/login-page.component.ts`
- `features/login/ui/login-form/login-form.component.ts`

**Posts feature:**
- `features/posts/domain/post.model.ts`
- `features/posts/domain/post.repository.ts`
- `features/posts/application/posts.facade.ts`
- `features/posts/infrastructure/post-http.repository.ts`
- `features/posts/ui/post-list-page/post-list-page.component.ts`
- `features/posts/ui/post-detail-page/post-detail-page.component.ts`
- `features/posts/ui/post-form-page/post-form-page.component.ts`
- `features/posts/ui/post-card/post-card.component.ts`
- `features/posts/ui/post-comments/post-comments.component.ts`

**Shared:**
- `shared/ui/loading-spinner/loading-spinner.component.ts`
- `shared/ui/empty-state/empty-state.component.ts`
- `shared/ui/error-state/error-state.component.ts`
- `shared/ui/forbidden-state/forbidden-state.component.ts`

---

## Agents & Skills — Automatic Dispatch

These rules are mandatory. Do not wait for the user to request an agent — invoke it automatically when the trigger condition is met.

### Skills (inline reference — use `Skill` tool, not `Agent` tool)

**`angular-developer` skill** — invoke FIRST, before writing any Angular-specific code.

Mandatory references per task:
| Task | Reference file(s) |
|---|---|
| Any form | `signal-forms.md` |
| Any async data fetch | `resource.md` |
| State derived from another signal | `linked-signal.md` |
| Side effects (localStorage, analytics) | `effects.md` |
| Route guard | `route-guards.md` |
| SSR / hydration | `rendering-strategies.md` |
| `@defer` blocks | `loading-strategies.md` |
| Component inputs/outputs | `inputs.md`, `outputs.md` |
| Tailwind classes | `tailwind-css.md` |
| Unit tests | `testing-fundamentals.md` |

**`code-documentation` skill** — invoke when:
- Asked to review, refactor, or document a file
- Finishing any implementation file before marking a layer done
- Adding JSDoc to public APIs

---

### Agents (foreground — use `Agent` tool)

**`angular-architect`** — invoke before writing implementation code:
| Trigger | Notes |
|---|---|
| Planning the architecture of a new feature | Must run before any file is created |
| State management decisions affecting 2+ features | Prevents cross-feature coupling |
| Designing caching, prefetch, or SSR strategy | Especially for `httpResource` + hydration |
| Modifying `app.config.ts` (provider wiring) | Provider order and DI scope matter |

**`typescript`** — invoke before writing type definitions:
| Trigger | Notes |
|---|---|
| Defining `domain/*.model.ts` or `domain/*.repository.ts` | Ensures branded types and strict contracts |
| Defining `InjectionToken` for repository ports | Preserves port/adapter boundary |
| Implementing complex generics or utility types in `shared/` | Avoids `any` and weak inference |

**`ui-designer`** — invoke before writing HTML templates for new pages or shared components:
| Trigger | Notes |
|---|---|
| Designing the layout of a new page component | Align with Figma before coding |
| Creating or modifying components in `shared/ui/` | Design system consistency |
| Defining color/typography tokens in `styles.css` | TailwindCSS v4 custom properties |

**`frontend-developer`** — invoke when scaffolding a full UI layer:
| Trigger | Notes |
|---|---|
| Creating a complete feature UI (container + presentational) | Produces multi-file scaffold |
| Building real-time features (WebSocket, SSE) | Specialized connection state management |

**`debugger`** — invoke immediately on any error, blocks the fix:
| Trigger | Notes |
|---|---|
| `npm run build` fails | Do not attempt manual fixes before diagnosis |
| A test fails without obvious cause | Root-cause analysis first |
| A signal does not update or `httpResource` does not trigger | Signal reactivity bugs need systematic isolation |
| Any runtime error in browser console or SSR | Stack trace analysis before code changes |

**`code-reviewer`** — invoke after completing a layer, **blocks progression to next layer**:
| Trigger | Notes |
|---|---|
| Any feature layer completed (domain / application / infrastructure / ui) | Do not start next layer until reviewer approves |
| Any change in `core/` (interceptors, guards, auth) | High-impact, security-sensitive code |

**`git-workflow-manager`** — invoke for version control setup and releases:
| Trigger | Notes |
|---|---|
| First-time configuration of Husky, lint-staged, or commitlint | One-shot setup, get it right |
| Defining the project branching strategy | Git Flow vs trunk-based decision |
| Preparing a release or version tag | Changelog and semantic versioning |

---

### Orchestration rule

Use **`multi-agent-coordinator`** (foreground, opus) when:
- The task requires **3 or more agents** working on independent parts simultaneously.
- Implementing a complete feature end-to-end (domain + application + infrastructure + ui + tests) in a single session.

For tasks involving only 1–2 agents, invoke them directly without a coordinator.
