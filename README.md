# IROVAK · Plata sin fronteras

Demo del Hackathon Beyond Stack para migrantes y familias que comparten dinero entre países.
Incluye billetera multidivisa, transferencias, intercambio, P2P, fondos familiares y planificación.
[Especificaciones del core](apps/docs/core-specs.md)

## Ejecutar

Requiere Node.js 22.12 o superior.

```bash
npm install
npm run dev
```

Abre la [plataforma](http://localhost:5173) o la [landing](http://localhost:5174).

## Probar la demo

Usa cualquier contraseña ficticia no vacía con una cuenta de `@demo.irovak.app`:
`carlos` administra la Familia Rodríguez, `laura` aporta y `maria` o `daniel` pueden solicitar retiros.
El selector superior cambia de cuenta. **Perfil → Reiniciar demo** restaura el escenario inicial.

El dinero es ficticio. Los datos se guardan en el navegador y las contraseñas se descartan.

## Verificar y compilar

Ejecuta `npm run lint`, `npm run typecheck` y `npm run build`.
`npm run build:deploy` prepara Firebase Hosting con la landing en `/` y la plataforma en `/home/`.
