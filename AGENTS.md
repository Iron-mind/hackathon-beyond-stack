# AGENTS.md

Guía para agentes de IA y personas que trabajen en este repositorio.

## Contexto

- Proyecto: **Plata sin fronteras**, propuesta para el Hackathon Beyond Stack. La landing usa la
  identidad **IROVAK (Family Care AI)** de la demo.
- Estado: prototipo en exploración. El problema, el usuario y el alcance se definen en [README.md](./README.md).
- El alcance funcional del core (auth simulada, billeteras, familias, planificación) está en
  [apps/docs/core-specs.md](./apps/docs/core-specs.md); respétalo antes de implementar features.
- Antes de implementar producto, lee el README. Si una funcionalidad no responde a un problema
  definido ahí, no la agregues: primero documenta la decisión.

## Mapa del repositorio

```text
.
├─ apps/
│  ├─ docs/              # Especificaciones del core de IROVAK
│  ├─ landing/           # Landing IROVAK: HTML + CSS + JS, servido con Vite
│  └─ web/               # Plataforma: React 19 + TypeScript + Vite
├─ packages/
│  └─ design-tokens/     # Paleta compartida y tokens de la plataforma
├─ scripts/
│  └─ assemble-deploy.mjs  # Ensambla landing + plataforma en dist/ para Firebase
├─ firebase.json           # Hosting: landing en / y plataforma en /home/
├─ .firebaserc             # Proyecto Firebase vinculado (irovak)
├─ AGENTS.md
├─ README.md
└─ package.json            # Workspaces npm y scripts raíz
```

### `apps/web/src`

```text
src/
├─ app/                  # Shell de la aplicación
│  ├─ layouts/           # AppLayout (header, main, footer) y RouteErrorPage
│  └─ router.tsx         # Definición central de rutas
├─ features/             # Una carpeta por funcionalidad de negocio
│  ├─ core/              # Cuenta, billetera, familias y planificación de IROVAK
│  └─ not-found/
├─ shared/               # Código reutilizable sin lógica de negocio
│  ├─ api/               # Cliente HTTP y contratos con el backend
│  ├─ config/            # Variables de entorno y enlaces externos
│  ├─ styles/            # Reset y estilos globales
│  └─ ui/                # Componentes de interfaz reutilizables
├─ main.tsx              # Punto de entrada (router + estilos)
└─ vite-env.d.ts         # Tipado de variables de entorno
```

### `apps/landing`

```text
src/
├─ scripts/
│  ├─ main.js            # Punto de entrada: tema, reveal e inicialización
│  ├─ data.js            # Países, proveedores, dialectos y pasos de seguimiento
│  ├─ lib/               # Utilidades DOM (elementos, formato de dinero) y estado
│  └─ features/          # mapa, kit de marca, maqueta del celular, asistente y seguimiento
└─ styles/               # tokens.css, base.css, layout.css, components.css, assistant.css
```

La landing es una demo autocontenida: asistente con modismos, cotización simulada y seguimiento en
vivo con datos ficticios.

## Comandos

Ejecuta todo desde la raíz del repositorio. Requiere Node.js >= 22.12.

| Comando                | Qué hace                                                               |
| ---------------------- | ---------------------------------------------------------------------- |
| `npm install`          | Instala las dependencias de todos los workspaces                       |
| `npm run dev`          | Landing en http://localhost:5174 y plataforma en http://localhost:5173 |
| `npm run dev:landing`  | Solo la landing                                                        |
| `npm run dev:web`      | Solo la plataforma                                                     |
| `npm run build`        | Build de producción de todos los workspaces                            |
| `npm run build:deploy` | Build unificado para Firebase: landing en `/` y plataforma en `/home/` |
| `npm run deploy`       | `build:deploy` + `firebase deploy --only hosting` (proyecto `irovak`)  |
| `npm run lint`         | Oxlint sobre todo el repositorio                                       |
| `npm run typecheck`    | Verificación de tipos de la plataforma                                 |
| `npm run format`       | Formatea con Prettier                                                  |
| `npm run format:check` | Verifica el formato sin escribir                                       |

### Rutas de despliegue

- `/` → landing (`apps/landing`).
- `/home/**` → plataforma (`apps/web`), con `base=/home/` y `basename` de React Router tomado de
  `import.meta.env.BASE_URL`.
- `npm run build:deploy` ensambla ambos builds en `dist/` y `firebase.json` aplica el fallback de
  SPA. Si cambia la ruta de la plataforma, actualiza `vite.config.ts`, `firebase.json` y
  `scripts/assemble-deploy.mjs` juntos.
- `.firebaserc` vincula el repositorio con el proyecto `irovak` (sitio `irovak.web.app`).

Requiere `firebase-tools` instalado y la sesión iniciada (`firebase login`). Para validar el
hosting sin publicar nada:

```bash
firebase deploy --only hosting --dry-run
```

## Convenciones de código

### General

- Identificadores en inglés; textos de interfaz, documentación y comentarios en español.
- Un componente por archivo, en `PascalCase.tsx`. Utilidades y hooks en `camelCase.ts`.
- No agregues dependencias sin justificar el problema que resuelven.
- No dejes código comentado ni `console.log` de depuración.

### TypeScript

- El proyecto usa `strict`, `noUnusedLocals` y `noUnusedParameters`: no dejes variables sin usar.
- `erasableSyntaxOnly` está activo: **no uses** `enum`, `namespace` ni parameter properties
  (`constructor(private x: T)`). Usa uniones de strings y campos explícitos.
- Importa tipos con `import type` (`verbatimModuleSyntax`).
- Usa el alias `@/` para rutas dentro de `src`.

### Capas

- `app/` compone features y define rutas. No contiene lógica de negocio.
- `features/<nombre>/` agrupa todo lo de una funcionalidad (componentes, hooks, llamadas a API,
  tipos) y expone su API pública únicamente por `index.ts`.
- `shared/` no puede importar de `features/` ni de `app/`.
- Una feature no importa archivos internos de otra feature: solo su `index.ts`.

### Diseño y marca

La landing y la plataforma son el mismo producto y comparten identidad visual. Ninguna de las dos
puede introducir colores, tipografías o estilos por fuera del sistema.

- **Paleta única** en `packages/design-tokens/palette.css`:
  - `--psf-navy-950` `#0A192F`: texto principal y superficies oscuras.
  - `--psf-blue-600` `#2563EB`: acciones, enlaces, foco y énfasis.
  - `--psf-lime-300` `#CEF324`: acento principal (CTA) y highlights.
  - `--psf-neutral-50` `#F4F4F6`: fondo en tema claro.
- **Tipografía**: Sora para títulos y marca, Inter para cuerpo/datos, DM Sans como apoyo.
- **Temas**: la landing admite claro/oscuro y cambio manual con `data-theme`. El core fija el tema
  claro según sus especificaciones.
- Si falta un tono, agrégalo a `palette.css` y consúmelo por variable. No escribas hex nuevos en
  componentes: los únicos hex permitidos fuera de `palette.css` son los SVG/assets donde `var()` no
  es fiable (logo, favicon, mapa) y deben coincidir con la paleta.
- La landing mapea la paleta a sus roles (`--primary`, `--secondary`, `--tertiary`, `--neutral`) en
  `apps/landing/src/styles/tokens.css`; la plataforma la expone como `--color-*` en
  `packages/design-tokens/tokens.css`.

### Estilos

- La plataforma consume `packages/design-tokens/tokens.css` (que importa `palette.css`) y usa los
  tokens semánticos `--color-*` y `--psf-*`. No uses valores hex ni tamaños mágicos en componentes.
- La landing consume `palette.css` y sus roles viven en `apps/landing/src/styles/tokens.css`.
- Nombres de clase tipo BEM: `.card`, `.card__title`, `.btn--primary`.
- Los estilos de un componente van en un CSS contiguo importado por ese componente.
- Sin estilos inline, salvo valores calculados en tiempo de ejecución.

### Landing

- HTML semántico, accesible y sin frameworks de UI. No introduzcas React en `apps/landing`.
- Mantén el copy de la demo (IROVAK / Family Care AI) y marca explícitamente los datos ficticios.
- El script se divide en módulos por responsabilidad (`scripts/features/*`). No agregues lógica
  nueva al HTML ni uses `onclick` inline.
- La demo no mueve dinero real: cualquier integración debe seguir siendo simulada.

## Recetas

- **Nueva funcionalidad**: crea `src/features/<nombre>/` con `index.ts`, agrega la página y registra
  la ruta en `app/router.tsx`.
- **Nuevo componente reutilizable**: agrégalo en `shared/ui/` y expórtalo en `shared/ui/index.ts`.
- **Nueva integración**: el cliente HTTP vive en `shared/api/`; las llamadas concretas y sus tipos
  viven en la feature que las usa. Nunca hardcodees URLs o claves: usa `shared/config/env.ts`.
- **Nuevo token**: en la plataforma, agrégalo a `packages/design-tokens/tokens.css` y consúmelo
  por su alias semántico; en la landing, a `apps/landing/src/styles/tokens.css`.
- **Nuevo paquete compartido**: créalo en `packages/<nombre>/` y decláralo como dependencia del app
  que lo use.

## Seguridad y privacidad

- No subas secretos al repositorio. Usa `.env.local` (ignorado) y documenta las variables en
  `.env.example`.
- Usa datos ficticios. No integres servicios financieros reales sin evaluación explícita.
- No registres datos personales en logs ni en analítica.
- El prototipo no debe mover dinero real ni prometer capacidades fuera de alcance.

## Git

- Commits pequeños con intención clara, en formato Conventional Commits: `feat:`, `fix:`,
  `chore:`, `docs:`, `refactor:`, `test:`.
- Ejemplo: `feat(web): agregar formulario de cotización`.

## Antes de terminar una tarea

1. `npm run lint`, `npm run typecheck` y `npm run build` pasan sin errores.
2. La UI se probó en viewport móvil y de escritorio; el foco es visible y se navega con teclado.
3. No se agregaron secretos, datos reales ni dependencias innecesarias.
4. Si cambió la estructura, los comandos o las variables de entorno, actualiza este archivo y el README.
5. Si tocaste rutas, `base`, `firebase.json` o el ensamblado, corre `npm run build:deploy` y
   `firebase deploy --only hosting --dry-run`.
