# Plata sin fronteras

Repositorio base para desarrollar nuestra propuesta al reto **Plata sin fronteras** del Hackathon Beyond Stack.

> Estado del proyecto: **idea en exploracion con scaffold tecnico inicial**. El concepto, el alcance y la solucion tecnica aun no estan definidos.

## Reto

- Plataforma: [HackRadar](https://hackradar.30x.com/)
- Recurso del reto: [Plata sin fronteras](https://hackradar.30x.com/recursos/plata-sin-fronteras)
- Evento: Beyond Stack Hackathon

La descripcion detallada y las condiciones oficiales pueden requerir acceso al HackRadar. Este README no sustituye las reglas del reto ni establece requisitos no confirmados.

## Objetivo

Crear una solucion que facilite el movimiento, uso o acceso al dinero de forma mas abierta, simple y segura entre personas, comunidades o contextos con diferentes fronteras.

El objetivo final debe convertirse en una propuesta concreta al validar:

- Que problema se resolvera.
- A quien beneficia.
- Que barrera geografica, financiera o tecnologica existe hoy.
- Como sera la propuesta de valor frente a alternativas existentes.
- Que puede construirse y demostrarse durante el hackathon.

## Estructura del repositorio

El repositorio es un monorepo con npm workspaces:

```text
.
├─ apps/
│  ├─ landing/          # Sitio publico: HTML + CSS + JS (Vite)
│  └─ web/              # Plataforma web: React + TypeScript (Vite)
├─ packages/
│  └─ design-tokens/    # Tokens de diseno de la plataforma (variables CSS)
├─ scripts/
│  └─ assemble-deploy.mjs # Une ambos builds en dist/ para Firebase
├─ firebase.json        # Hosting: landing en / y plataforma en /home/
├─ AGENTS.md            # Convenciones para agentes de IA y para el equipo
├─ package.json         # Scripts raiz y workspaces
└─ README.md
```

La landing implementa la demo de **IROVAK (Family Care AI)**: asistente con modismos, comparación
de costos simulada y seguimiento en vivo con datos ficticios. La plataforma contiene el flujo del
producto y se organiza por features (`src/features`), con codigo reutilizable en `src/shared`.

Las reglas de arquitectura, capas y estilo estan en [AGENTS.md](./AGENTS.md).

## Estado de la idea

### Hipotesis inicial

> Para definir.

### Usuarios potenciales

- Personas que realizan pagos o envios entre fronteras.
- Comunidades con necesidades de intercambio o financiamiento.
- Negocios que operan con usuarios de varios paises.
- Organizaciones que necesitan distribuir recursos de forma transparente.

Estas son areas de exploracion, no usuarios ni requerimientos confirmados.

### Problemas por investigar

- Costos elevados o poco claros.
- Tiempos de liquidacion.
- Falta de acceso a infraestructura financiera.
- Complejidad operativa y regulatoria.
- Diferencias entre monedas, metodos de pago y plataformas.
- Falta de confianza o trazabilidad.
- Experiencias fragmentadas para personas usuarias.

### Posibles capacidades

- Registro de usuarios y perfiles.
- Exploracion de opciones de pago o envio.
- Cotizacion y comparacion.
- Flujo de confirmacion.
- Seguimiento de operaciones.
- Panel operativo.
- Evidencia, trazabilidad o recibos.
- Integraciones con servicios externos.

La lista es exploratoria. Cada capacidad debe justificarse contra el problema elegido.

## Preguntas para cocinar la idea

1. Cual es el caso de uso mas importante y especifico?
2. Que problema evitamos, reducimos o resolvemos?
3. Que personas enfrentan este problema hoy?
4. Que alternativa usan actualmente?
5. Que dato demuestra la necesidad o el impacto?
6. Que puede hacer el producto de extremo a extremo?
7. Que parte puede demostrarse con un prototipo funcional?
8. Que riesgos legales, de seguridad, privacidad o fraude existen?
9. Que necesita el usuario para confiar en la solucion?
10. Que integracion externa aporta valor real?

## Criterios para elegir la propuesta

Una propuesta candidata debe:

- Atacar una necesidad concreta.
- Tener un usuario claramente identificado.
- Resolver un problema medible.
- Ser tecnicamente demostrable dentro del tiempo del reto.
- Tener un alcance acotado.
- Proteger datos sensibles.
- Poder explicar su impacto sin promesas exageradas.
- Contemplar seguridad, fraude y cumplimiento desde el diseno.

## Alcance inicial sugerido

Durante el hackathon conviene priorizar:

- Un unico caso de uso principal.
- Un flujo completo y demostrable.
- Una experiencia sencilla.
- Datos de demostracion claros.
- Una arquitectura facil de explicar.
- Evidencia visible del resultado y de su impacto.

### Fuera de alcance, por defecto

- Cobertura mundial completa.
- Lanzamiento regulado a produccion.
- Multiples monedas o metodos sin una necesidad confirmada.
- Automatizacion sin supervision en operaciones sensibles.
- Cualquier integracion financiera real que no haya sido evaluada y autorizada.

## Prototipo

### Historia central

> Como usuario, quiero completar una operacion transfronteriza de forma clara y confiable, para lograr **[resultado por definir]**.

### Flujo candidato

1. El usuario describe su necesidad.
2. La solucion identifica opciones disponibles.
3. Se muestran costos, tiempos y condiciones relevantes.
4. El usuario confirma una opcion.
5. El sistema registra y presenta el estado de la operacion.
6. El usuario recibe una confirmacion o evidencia verificable.

Este flujo es una plantilla y debe ajustarse al problema elegido.

## Arquitectura propuesta

La arquitectura concreta aun no esta definida.

```text
Usuario
  -> interfaz
  -> capa de aplicacion
  -> validaciones y reglas
  -> integraciones externas
  -> almacenamiento
```

Antes de implementar, se debe decidir:

- Tipo de interfaz.
- Persistencia.
- Servicios externos.
- Modelo de identidad.
- Manejo de secretos.
- Estrategia de auditoria y trazabilidad.
- Modelo de errores y reintentos.
- Enfoque de privacidad.

## Tecnologias

| Capa       | Eleccion                                                                                                       | Motivo                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Landing    | HTML + CSS + JavaScript, servida con Vite                                                                      | Sitio publico liviano y facil de desplegar               |
| Plataforma | React 19 + TypeScript + Vite                                                                                   | Componentes, tipado estricto y recarga rapida            |
| Ruteo      | React Router                                                                                                   | Rutas declarativas y manejo de errores                   |
| Estilos    | CSS con variables: `packages/design-tokens` (plataforma) y `apps/landing/src/styles/tokens.css` (marca IROVAK) | Paleta compartida: #0A192F · #2563EB · #CEF324 · #F4F4F6 |
| Calidad    | Oxlint + Prettier                                                                                              | Lint y formato homogeneos                                |

La eleccion de backend, persistencia e integraciones sigue pendiente y depende del flujo elegido.
No se debe seleccionar una tecnologia solo por popularidad o complejidad.

## Configuracion local

Requisitos: Node.js 22.12 o superior y npm.

```bash
npm install       # instala las dependencias de todos los workspaces
npm run dev       # landing en http://localhost:5174 y plataforma en http://localhost:5173
```

Tambien se pueden iniciar por separado:

```bash
npm run dev:landing
npm run dev:web
```

Otros comandos utiles:

```bash
npm run build        # build de produccion de todos los workspaces
npm run lint         # oxlint sobre todo el repositorio
npm run typecheck    # verificacion de tipos de la plataforma
npm run format       # formatea con prettier
```

La plataforma lee su configuracion desde `apps/web/.env.local` (ignorado por git); usa
`apps/web/.env.example` como plantilla. La landing no necesita variables de entorno.

## Despliegue en Firebase Hosting

El build de despliegue unifica ambas aplicaciones en un solo directorio:

- `https://<dominio>/` → landing.
- `https://<dominio>/home/...` → plataforma React, con fallback de SPA.

El proyecto de Firebase ya esta vinculado en `.firebaserc` (`irovak`, sitio por defecto
`https://irovak.web.app`). Requiere `firebase-tools` instalado y una sesion iniciada
(`firebase login`).

```bash
npm run build:deploy       # compila ambas apps y ensambla dist/
firebase deploy --only hosting
```

O en un solo paso:

```bash
npm run deploy             # build:deploy + firebase deploy --only hosting
```

`build:deploy` compila la landing, compila la plataforma con `base=/home/` y copia ambos builds
en `dist/`. `firebase.json` publica `dist/` y reescribe `/home/**` a `/home/index.html`, por lo
que las rutas internas de React Router funcionan al recargar la pagina.

En local cada app conserva su puerto (landing 5174, plataforma 5173) y el ruteo de la plataforma
funciona igual porque su `basename` sale de `import.meta.env.BASE_URL`.

## Validacion

El equipo debe verificar, como minimo:

- El flujo principal funciona de extremo a extremo.
- Los estados y errores son comprensibles.
- No se exponen datos sensibles.
- Los datos de prueba no son reales.
- Los limites del prototipo estan claros.
- El impacto se explica con resultados medibles.
- Las integraciones usan permisos y modos seguros.

## Metricas candidatas

- Tiempo de completar el flujo principal.
- Numero de pasos para completar una operacion.
- Tasa de finalizacion.
- Errores evitados o detectados.
- Ahorro o diferencia observable.
- Tiempo de respuesta.
- Nivel de claridad percibida.
- Datos necesarios y datos recolectados.

Solo debe medirse informacion relevante para la propuesta.

## Riesgos

| Riesgo                     | Impacto                            | Mitigacion inicial                                    |
| -------------------------- | ---------------------------------- | ----------------------------------------------------- |
| Alcance demasiado amplio   | Impide entregar un prototipo util  | Elegir un caso de uso unico                           |
| Integracion real compleja  | Bloquea el desarrollo              | Empezar con un mock seguro y documentado              |
| Manejo de datos personales | Riesgo de privacidad               | Minimizar datos y usar ejemplos ficticios             |
| Suposiciones no validadas  | Construir una solucion irrelevante | Entrevistar o consultar usuarios antes de implementar |
| Cumplimiento insuficiente  | Riesgo legal y de confianza        | Limitar el alcance y documentar responsabilidades     |
| Experiencia poco clara     | Baja adopcion                      | Priorizar el flujo principal y probarlo               |

## Entregables del hackathon

- [ ] Concepto final.
- [ ] Problema y usuarios definidos.
- [ ] Alcance y limitaciones documentados.
- [ ] Prototipo funcional.
- [ ] Arquitectura resumida.
- [ ] Flujo principal demostrable.
- [ ] Evidencia de validacion.
- [ ] Presentacion.
- [ ] Requisitos de ejecucion.
- [ ] Datos y pruebas de demostracion.
- [ ] Revision final de seguridad y privacidad.

## Siguiente paso

La primera decision es elegir un problema concreto dentro de la idea general de **Plata sin fronteras**.

Una vez definido, esta estructura debe completarse con:

1. Propuesta de valor.
2. Usuario principal.
3. Flujo del producto.
4. Alcance del MVP.
5. Tecnologias.
6. Indicadores de impacto.
7. Plan de ejecucion.
