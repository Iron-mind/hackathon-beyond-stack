# AGENTS.md

Guía para agentes de IA y personas que trabajen en este repositorio.

## Contexto

- Proyecto: **Plata sin fronteras**, propuesta para el Hackathon Beyond Stack.
- Estado: prototipo en exploración. El problema, el usuario y el alcance se definen en [README.md](./README.md).
- Antes de implementar producto, lee el README. Si una funcionalidad no responde a un problema
  definido ahí, no la agregues: primero documenta la decisión.

## Mapa del repositorio

```text
.
├─ apps/
│  ├─ landing/           # Sitio público estático: HTML + CSS + JS, servido con Vite
│  └─ web/               # Plataforma: React 19 + TypeScript + Vite
├─ packages/
│  └─ design-tokens/     # Tokens de diseño compartidos (CSS custom properties)
├─ AGENTS.md
├─ README.md
└─ package.json          # Workspaces npm y scripts raíz
```

### `apps/web/src`

```text
src/
├─ app/                  # Shell de la aplicación
│  ├─ layouts/           # AppLayout (header, main, footer) y RouteErrorPage
│  └─ router.tsx         # Definición central de rutas
├─ features/             # Una carpeta por funcionalidad de negocio
│  ├─ home/              # Página de inicio del scaffold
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
├─ scripts/main.js       # Comportamiento mínimo (menú móvil, año del footer)
└─ styles/               # main.css importa: base, layout y components
```

## Comandos

Ejecuta todo desde la raíz del repositorio. Requiere Node.js >= 22.12.

| Comando                | Qué hace                                                               |
| ---------------------- | ---------------------------------------------------------------------- |
| `npm install`          | Instala las dependencias de todos los workspaces                       |
| `npm run dev`          | Landing en http://localhost:5174 y plataforma en http://localhost:5173 |
| `npm run dev:landing`  | Solo la landing                                                        |
| `npm run dev:web`      | Solo la plataforma                                                     |
| `npm run build`        | Build de producción de todos los workspaces                            |
| `npm run lint`         | Oxlint sobre todo el repositorio                                       |
| `npm run typecheck`    | Verificación de tipos de la plataforma                                 |
| `npm run format`       | Formatea con Prettier                                                  |
| `npm run format:check` | Verifica el formato sin escribir                                       |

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

### Estilos

- Los colores, tipografía, espaciado y radios viven en `packages/design-tokens/tokens.css`.
  No escribas valores hex ni tamaños mágicos en los componentes.
- Usa tokens semánticos (`--color-*`, `--psf-text-*`, `--psf-space-*`). La paleta (`--psf-teal-*`)
  solo sirve para definir esos alias.
- Nombres de clase tipo BEM: `.card`, `.card__title`, `.btn--primary`.
- Los estilos de un componente van en un CSS contiguo importado por ese componente.
- Sin estilos inline, salvo valores calculados en tiempo de ejecución.

### Landing

- HTML semántico, accesible y sin frameworks de UI. No introduzcas React en `apps/landing`.
- Usa `%APP_URL%` para enlazar a la plataforma; el valor se resuelve desde `VITE_APP_URL`.
- Mantén el copy alineado con el README y marca explícitamente los datos de ejemplo.

## Recetas

- **Nueva funcionalidad**: crea `src/features/<nombre>/` con `index.ts`, agrega la página y registra
  la ruta en `app/router.tsx`.
- **Nuevo componente reutilizable**: agrégalo en `shared/ui/` y expórtalo en `shared/ui/index.ts`.
- **Nueva integración**: el cliente HTTP vive en `shared/api/`; las llamadas concretas y sus tipos
  viven en la feature que las usa. Nunca hardcodees URLs o claves: usa `shared/config/env.ts`.
- **Nuevo token**: agrégalo a `packages/design-tokens/tokens.css` y consúmelo por su alias semántico.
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
