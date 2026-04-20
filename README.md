# Angular Modern Showcase

SPA Angular 21 para gestión de posts y comentarios sobre un backend mock con json-server.

## Requisitos previos

- Node.js >= 20
- npm >= 11
- Puertos libres: **4200** (app) y **3000** (mock API)

## Instalación

```bash
git clone <repo>
cd angular-modern-showcase
npm install
```

## Arranque en desarrollo

Ejecutar en dos terminales en paralelo:

```bash
# Terminal 1 — mock API
npm run mock:api

# Terminal 2 — app Angular
npm start
```

- App: http://localhost:4200
- API: http://localhost:3000

## Credenciales mock

| Usuario | Contraseña |
| ------- | ---------- |
| alice   | alice123   |
| bruno   | bruno123   |
| carla   | carla123   |
| diego   | diego123   |

## Scripts

| Propósito           | Comando                                       |
| ------------------- | --------------------------------------------- |
| Servidor dev        | `npm start`                                   |
| Build producción    | `npm run build`                               |
| Build watch         | `npm run watch`                               |
| Servir SSR          | `npm run serve:ssr:angular-modern-showcase`   |
| Mock API            | `npm run mock:api`                            |
| Lint                | `npm run lint`                                |
| Lint + fix          | `npm run lint:fix`                            |
| Formato             | `npm run format`                              |
| Tests unitarios     | `npm test`                                    |
| Tests e2e           | `npm run e2e`                                 |
| Tests e2e (UI)      | `npm run e2e:ui`                              |

> Los tests e2e requieren el mock API y la app corriendo en paralelo antes de ejecutarlos.

## Decisiones técnicas y tradeoffs

- **Arquitectura híbrida: Screaming + Clean Architecture** — La estructura de carpetas grita el dominio (`features/login`, `features/posts`) siguiendo Screaming Architecture, mientras que dentro de cada feature se aplica Clean Architecture con capas explícitas (`domain`, `application`, `infrastructure`, `ui`). Screaming Architecture sola no impone separación de responsabilidades; Clean Architecture sola sin una estructura expresiva dificulta la navegación del proyecto. La combinación ofrece orientación inmediata y rigor entre capas.

- **`httpResource` y `rxResource`** — `httpResource` es la API experimental de Angular para data fetching reactivo y es un requisito explícito del proyecto; se usa como capa principal de obtención de datos. Internamente se migró de `resource()` a `rxResource()` para obtener cancelación automática de requests HTTP en vuelo cuando cambian los parámetros reactivos, evitando race conditions sin código adicional.

- **Gestión de estado con signals y patrón Facade** — No se usa ninguna librería externa de estado. Todo el estado local es un `signal()`; el estado derivado se expresa con `computed()` y los efectos de borde (localStorage, analytics) con `effect()`. Las Facades actúan como capa de aplicación: encapsulan los casos de uso, coordinan repositorios y exponen señales de solo lectura a la UI, evitando que los componentes accedan directamente a la infraestructura.

- **`@defer` para comentarios y scroll infinito** — Los comentarios del detalle de post se cargan con un bloque `@defer` vinculado a la intersección del viewport: el request HTTP no se lanza hasta que el usuario llega a esa sección, evitando carga eagér innecesaria. Una vez cargados, los comentarios se muestran con scroll infinito en lugar de paginación, lo que encaja mejor con el patrón de lectura natural de un hilo de comentarios.

- **Transloco en lugar de ngx-translate** — Mejor soporte nativo para SSR (loader de servidor dedicado) y carga lazy de archivos de traducción por ruta.

- **SSR activado** (`@angular/ssr` + Express 5) — El bundle SSR convive con el build de browser. En desarrollo se sirve solo el cliente; SSR requiere `npm run build` seguido de `npm run serve:ssr:*`.

- **Zoneless** (`provideZonelessChangeDetection`) — Sin Zone.js. Todo el estado reactivo pasa por signals; nunca se llama `markForCheck()` ni `NgZone.run()`.

- **Signal Forms** — Cero uso de `FormControl` / `FormGroup` / `FormBuilder`. Todos los formularios usan la API de Signal Forms de `@angular/forms`.

- **Repository DI pattern** — Los repositorios se inyectan via `InjectionToken<IRepo>`, nunca la clase de implementación directamente, preservando el boundary entre infraestructura y aplicación.

- **Mock API con middleware propio** — `mock-api/middlewares.js` extiende json-server para simular autenticación y filtros relacionales sin necesidad de un backend real.

## Uso de IA

Se utilizaron varias herramientas de IA durante el desarrollo:

**Claude Code** (claude.ai/code) — asistente principal:

- Scaffolding de la estructura de carpetas y archivos esqueleto.
- Generación de código repetitivo: repositorios HTTP, providers DI y archivos de test con Testing Library.
- Diagnóstico de bugs: race conditions en `resource()` (derivó en la migración a `rxResource()`), problemas de hidratación SSR con `localStorage` y errores de configuración de Transloco en servidor.
- Revisión de arquitectura: validación del patrón híbrido Screaming + Clean Architecture y del boundary entre capas.

_Skills utilizadas:_

- **`angular-developer`** — invocada antes de escribir cualquier código Angular; consume documentación oficial de signals, Signal Forms, `httpResource`, `@defer`, guards y Tailwind como contexto.
- **`caveman`** (modo ultra) — compresión de respuestas en toda la sesión para reducir el consumo de tokens sin perder precisión técnica.
- **`simplify`** — revisión de código recién modificado para eliminar redundancias y mejorar legibilidad tras implementar cada capa.
- **`code-documentation`** — generación de JSDoc en APIs públicas de repositorios, facades y tokens DI al cerrar cada capa.

_Agentes utilizados:_

- **`angular-architect`** — diseño de la estructura de features, decisiones de DI scope, estrategia de `httpResource` + hidratación SSR.
- **`typescript`** — definición de modelos de dominio (`domain/*.model.ts`), interfaces de repositorio y `InjectionToken` con tipos estrictos.
- **`ui-designer`** — diseño de layouts de páginas y componentes compartidos (`shared/ui/`) alineados con el diseño de referencia Figma.
- **`frontend-developer`** — scaffolding completo de la capa UI (contenedores + presentacionales) para `posts` y `login`.
- **`debugger`** — diagnóstico sistemático de fallos de build, errores de reactividad de signals y stack traces de SSR.
- **`code-reviewer`** — revisión bloqueante al terminar cada capa (domain → application → infrastructure → ui) antes de pasar a la siguiente.
- **`git-workflow-manager`** — configuración de Husky, lint-staged, commitlint y definición de la estrategia de ramas (Git Flow).
- **`multi-agent-coordinator`** — orquestación de implementaciones end-to-end que involucran 3 o más agentes en paralelo.

_MCP utilizados:_

- **GitHub MCP** — consulta de issues y PRs del repositorio directamente desde la sesión de Claude Code.

_Decisiones revisadas o corregidas manualmente:_

- La API de zoneless cambió de `provideExperimentalZonelessChangeDetection` a `provideZonelessChangeDetection` en Angular 21; la IA usaba el nombre anterior y fue corregido.
- El flujo de autenticación con json-server requirió ajuste manual del middleware para manejar correctamente las credenciales sin exponer contraseñas en respuestas.
- Los tokens DI y el orden de providers en `app.config.ts` fueron revisados manualmente para evitar dependencias circulares.

---

> **Nota sobre autoría del código**
>
> La estructura del proyecto, el boilerplate y la generación de código repetitivo han sido acelerados mediante IA, centrando el esfuerzo manual en la orquestación de la arquitectura, la lógica de negocio crítica y la resolución de conflictos de hidratación y reactividad. Las correcciones manuales concretas están descritas arriba.
>
> El principal cuello de botella durante el desarrollo fue alcanzar el límite de uso por sesión de la suscripción Pro con frecuencia, lo que obligó a alternar con Gemini como alternativa. Con una suscripción Max, que amplía significativamente ese límite, el tiempo total de construcción del proyecto podría haberse reducido entre un 40 y un 50 %, al eliminar las interrupciones de contexto y mantener la continuidad del agente principal.

**Gemini Flash y Gemini 3.1 Pro** — utilizados cuando se alcanzó el límite diario de sesión de Claude Code:

- Búsqueda de información sobre APIs experimentales de Angular 21 (`httpResource`, Signal Forms).
- Resolución de problemas puntuales de configuración (Playwright web server, commitlint con TypeScript config).
- Contraste de alternativas en decisiones de arquitectura.
