# Irovak — Implementación del Core de la aplicación

## 1. Contexto del proyecto

Irovak es una plataforma financiera transfronteriza orientada a migrantes, la diáspora latinoamericana y familias cuyos integrantes residen en diferentes países.

La aplicación ofrece funcionalidades similares a una billetera digital internacional, tomando como referencia plataformas como Belo, pero se diferencia mediante la incorporación de:

- Círculos familiares con fondos compartidos.
- Distribución inteligente del dinero.
- Proyecciones financieras.
- Objetivos financieros familiares.
- Asistencia conversacional mediante inteligencia artificial (fuera del alcance de esta implementación).

El objetivo actual es desarrollar el **Core funcional de Irovak**, como una demo completamente frontend para un hackathon.

---

## 2. Instrucciones generales de desarrollo

Antes de implementar:

1. Analiza la estructura actual del repositorio.
2. Identifica el stack tecnológico, las dependencias, los componentes reutilizables y las convenciones existentes.
3. Identifica el sistema de diseño, la paleta de colores, la tipografía y los patrones visuales.
4. Reutiliza los componentes existentes siempre que sea posible.
5. Mantén las convenciones de arquitectura y estilo del proyecto.

### Restricciones obligatorias

- No implementar un backend.
- No crear servidores, endpoints HTTP ni bases de datos externas.
- No integrar APIs financieras reales.
- No integrar Belo ni otros proveedores financieros.
- No implementar el asistente conversacional, inteligencia artificial ni reconocimiento de voz.
- No almacenar contraseñas reales.
- No solicitar credenciales bancarias reales.
- Utilizar el stack tecnológico existente.
- Respetar el diseño visual existente.
- Toda la interfaz debe estar en español.
- Utilizar modo claro.
- Garantizar que todas las vistas sean responsive.
- Evitar dependencias innecesarias.
- Priorizar funcionalidades completas sobre elementos decorativos.

Todas las operaciones deben ser funcionales dentro de la simulación. No crear botones que no ejecuten ninguna acción.

---

## 3. Arquitectura y persistencia

La aplicación será completamente frontend.

Utilizar `localStorage` como mecanismo de persistencia para simular el comportamiento de un backend.

Crear una capa de servicios o repositorios que encapsule el acceso a `localStorage`, evitando acceder directamente a este desde los componentes visuales.

La arquitectura debe permitir reemplazar posteriormente los servicios simulados por servicios HTTP sin tener que modificar significativamente la interfaz.

### Servicios sugeridos

Adaptar los nombres y la organización al stack existente:

- `AuthService`
- `UserService`
- `WalletService`
- `TransactionService`
- `ExchangeService`
- `FamilyService`
- `FinancialPlanService`
- `FinancialGoalService`
- `CountryService`
- `DemoService`

No implementar estos servicios como endpoints. Deben ser módulos o funciones ejecutados localmente.

### Persistencia

Guardar, como mínimo:

- Usuarios.
- Sesión activa.
- Preferencias de usuario.
- País de residencia.
- Billeteras.
- Saldos por moneda.
- Transacciones.
- Grupos familiares.
- Membresías familiares.
- Solicitudes de retiro.
- Planes financieros.
- Objetivos financieros.
- Estado de inicialización de la demo.

Utilizar un namespace propio de Irovak para las claves de almacenamiento.

Mantener consistencia entre los datos persistidos y el estado de la interfaz.

Los datos deben conservarse al recargar la página, cerrar el navegador o cambiar de usuario dentro del mismo navegador.

La simulación es local. No existe sincronización entre dispositivos o navegadores independientes.

---

## 4. Autenticación simulada

### 4.1. Login

Implementar una vista de inicio de sesión con:

- Correo electrónico.
- Contraseña.
- Botón de inicio de sesión.
- Enlace hacia el registro.

El inicio de sesión debe funcionar con cualquier correo electrónico válido y cualquier contraseña no vacía.

No validar la contraseña contra información persistida.

Si el correo ya existe:

- Recuperar el usuario existente.
- Restaurar sus datos, saldos, familias y configuraciones.
- Crear la sesión activa.

Si el correo no existe:

- Crear automáticamente un usuario.
- Generar un identificador único.
- Utilizar como nombre el prefijo del correo antes del símbolo `@`.
- Inicializar su billetera.
- Asignarle un saldo ficticio inicial de 500 USD.
- Crear la sesión activa.
- Redirigir al dashboard.

Normalizar los correos electrónicos para evitar usuarios duplicados por diferencias entre mayúsculas y minúsculas.

La contraseña es exclusivamente un elemento visual del flujo de autenticación y no debe persistirse.

### 4.2. Registro

Implementar una vista de registro con:

- Nombre.
- Correo electrónico.
- Contraseña.
- Confirmación de contraseña.

El registro debe crear un usuario local e iniciar sesión automáticamente.

Validar los campos básicos y evitar duplicar usuarios existentes.

### 4.3. Cierre de sesión

El cierre de sesión debe eliminar únicamente la sesión activa.

No eliminar los datos del usuario.

### 4.4. Protección de vistas

Las vistas privadas deben requerir una sesión activa simulada.

Si no existe una sesión, redirigir al login.

Esta protección es únicamente para simular el flujo de navegación y no constituye un mecanismo real de seguridad.

### 4.5. Selector de cuentas

Incorporar un selector de usuarios existentes para cambiar rápidamente entre cuentas.

Esta funcionalidad es especialmente importante para demostrar el comportamiento de proveedores e integrantes de una familia.

Al cambiar de usuario, actualizar inmediatamente todos los datos y permisos visibles.

---

## 5. Perfil del usuario

Implementar una vista o modal de edición de perfil.

Permitir editar:

- Nombre.
- Correo electrónico.
- País de residencia.

Mostrar:

- Identificador único del usuario.
- Moneda local.
- Avatar generado mediante las iniciales del nombre.

Los cambios deben persistirse en `localStorage`.

Utilizar el identificador interno del usuario para establecer relaciones entre billeteras, transacciones y familias. Cambiar el correo no debe romper dichas relaciones.

---

## 6. Detección de país y moneda local

La aplicación debe intentar determinar automáticamente el país de residencia del usuario.

### Estrategia de detección

Utilizar los mecanismos disponibles en el navegador, como:

- Configuración regional.
- Idioma del navegador.
- Zona horaria mediante `Intl.DateTimeFormat`.
- Preferencia previamente almacenada.

No utilizar servicios externos de geolocalización.

Estos mecanismos son aproximaciones y no garantizan conocer el país real del usuario.

Si no se puede identificar el país con suficiente certeza, mostrar un modal solicitando seleccionarlo.

Permitir corregir posteriormente el país detectado desde el perfil.

### Países y monedas soportados

| País                 | Moneda |
| -------------------- | ------ |
| Colombia             | COP    |
| Argentina            | ARS    |
| Brasil               | BRL    |
| Chile                | CLP    |
| México               | MXN    |
| Perú                 | PEN    |
| Bolivia              | BOB    |
| Venezuela            | VES    |
| Uruguay              | UYU    |
| Paraguay             | PYG    |
| Ecuador              | USD    |
| Panamá               | USD    |
| Costa Rica           | CRC    |
| República Dominicana | DOP    |
| Guatemala            | GTQ    |
| Honduras             | HNL    |
| Nicaragua            | NIO    |
| El Salvador          | USD    |
| Estados Unidos       | USD    |
| Otro                 | USD    |

Guardar el país seleccionado como preferencia del usuario.

La aplicación debe mostrar el equivalente aproximado de sus recursos en la moneda local utilizando tasas de cambio simuladas.

La detección o modificación del país no debe convertir automáticamente ni alterar los saldos existentes.

---

## 7. Sistema de billeteras multidivisa

Cada usuario debe disponer de una billetera con saldos independientes para diferentes monedas.

### Monedas soportadas

- USD.
- USDC.
- USDT.
- Monedas locales de los países soportados.

USD, USDC y USDT deben tratarse como activos independientes.

### Saldo inicial

Cada usuario nuevo creado mediante login o registro debe recibir:

- 500 USD ficticios.
- 0 USDC.
- 0 USDT.
- 0 en las demás monedas.

El saldo inicial debe asignarse una sola vez.

Los usuarios creados automáticamente como destinatarios o integrantes familiares deben inicializarse con saldo cero para evitar generar dinero ficticio adicional por cada transferencia o incorporación.

### Dashboard de billetera

Mostrar:

- Saldo total equivalente en USD.
- Saldo total equivalente en moneda local.
- Saldos individuales por moneda.
- Stablecoins disponibles.
- Últimas transacciones.
- Acciones financieras rápidas.

### Acciones principales

- Agregar dinero.
- Enviar dinero.
- Recibir dinero.
- Retirar dinero.
- Comprar stablecoins.
- Vender stablecoins.
- Convertir monedas.

Los saldos equivalentes deben calcularse dinámicamente. No deben almacenarse como dinero adicional disponible.

---

## 8. Recargas simuladas

Permitir agregar dinero ficticio a la billetera mediante un botón de recarga.

Al seleccionarlo:

1. Solicitar el monto.
2. Solicitar la moneda que se desea recargar.
3. Mostrar una confirmación.
4. Agregar el saldo.
5. Registrar la transacción.
6. Actualizar la interfaz.

No solicitar métodos de pago, tarjetas ni información bancaria.

Validar que el monto sea positivo.

Identificar claramente la operación como simulada.

---

## 9. Transferencias entre usuarios

Permitir transferencias internas entre usuarios de Irovak.

### Flujo

1. Introducir el correo electrónico o identificador del destinatario.
2. Seleccionar la moneda de origen.
3. Introducir el monto.
4. Mostrar el destinatario y un resumen de la transferencia.
5. Confirmar.
6. Descontar el monto del remitente.
7. Acreditar el monto al destinatario.
8. Registrar los movimientos correspondientes.

### Destinatarios inexistentes

Si se introduce un correo válido que no corresponde a un usuario existente:

- Crear automáticamente el usuario destinatario.
- Generar su identificador.
- Asignar como nombre el prefijo del correo.
- Inicializar su billetera con saldo cero.
- Acreditar la transferencia.

Posteriormente, ese usuario podrá iniciar sesión utilizando dicho correo.

Si se introduce un identificador interno que no existe y que no es un correo electrónico válido, mostrar un error descriptivo.

### Validaciones

- No permitir montos negativos o iguales a cero.
- No permitir transferencias superiores al saldo disponible.
- No permitir transferencias hacia la misma cuenta.
- Evitar operaciones duplicadas.
- Mostrar claramente la moneda enviada.
- Actualizar ambos usuarios de manera consistente.

### Recepción

Implementar una vista para recibir dinero que muestre:

- Nombre del usuario.
- Correo electrónico.
- Identificador.
- Botones para copiar los datos.

No es necesario implementar códigos QR reales.

---

## 10. Compra, venta y conversión de monedas

Implementar un módulo de intercambio de divisas y stablecoins.

Debe permitir simular las operaciones básicas de una plataforma financiera internacional.

### Operaciones disponibles

- USD a USDC.
- USD a USDT.
- USDC a moneda local.
- USDT a moneda local.
- Moneda local a USDC.
- Moneda local a USDT.
- Conversión entre monedas soportadas.

### Tasas de cambio

Utilizar tasas fijas centralizadas en un archivo de configuración.

Ejemplo ilustrativo:

| Moneda | Equivalencia simulada por USD |
| ------ | ----------------------------: |
| USD    |                             1 |
| USDC   |                             1 |
| USDT   |                             1 |
| COP    |                         4.000 |
| ARS    |                         1.500 |
| BRL    |                          5,50 |
| CLP    |                           950 |
| MXN    |                            18 |
| PEN    |                          3,70 |
| BOB    |                          6,96 |
| VES    |                           100 |

Completar las tasas faltantes para las demás monedas soportadas.

Estas tasas son ficticias y no deben presentarse como cotizaciones reales de mercado.

### Flujo de intercambio

1. Seleccionar el activo de origen.
2. Seleccionar la moneda de destino.
3. Introducir el monto.
4. Calcular automáticamente el equivalente.
5. Mostrar la tasa de cambio aplicada.
6. Mostrar la comisión simulada.
7. Mostrar el monto final.
8. Solicitar confirmación.
9. Descontar el activo de origen.
10. Acreditar el activo de destino.
11. Registrar la transacción.

Por simplicidad, utilizar una comisión simulada de 0 % por defecto, configurable desde el código.

### Interfaz de intercambio

Incluir:

- Selector de moneda de origen.
- Selector de moneda de destino.
- Saldo disponible.
- Botón para utilizar el saldo máximo.
- Botón para invertir las monedas.
- Cotización simulada.
- Resumen de la operación.
- Confirmación de intercambio.

---

## 11. Operaciones P2P simuladas

Implementar una experiencia simplificada de compra y venta P2P de stablecoins.

El objetivo es demostrar cómo un usuario puede vender dólares digitales y recibir dinero en su moneda local.

No implementar un marketplace real ni un sistema de custodia o escrow.

### Vista P2P

Incluir:

- Pestaña Comprar.
- Pestaña Vender.
- Selector de stablecoin: USDC o USDT.
- Selector de moneda local.
- Listado de ofertas ficticias.

Cada oferta puede mostrar:

- Nombre ficticio del comerciante.
- Precio por unidad.
- Límites mínimos y máximos.
- Cantidad disponible.
- Porcentaje ficticio de operaciones completadas.
- Método de pago simulado.

### Flujo de venta

Ejemplo:

Un usuario vende 100 USDT y recibe 400.000 COP.

1. Seleccionar una oferta.
2. Introducir la cantidad.
3. Mostrar la cotización.
4. Confirmar la venta.
5. Simular el procesamiento.
6. Descontar los USDT.
7. Acreditar la moneda local.
8. Registrar la operación como completada.

Implementar el flujo inverso para la compra.

Los comerciantes y ofertas son datos sintéticos. No representan usuarios o proveedores reales.

---

## 12. Retiros individuales

Permitir retirar dinero ficticio desde la billetera personal.

### Flujo

1. Seleccionar el saldo o moneda que se desea retirar.
2. Introducir el monto.
3. Mostrar una confirmación.
4. Descontar el monto de la billetera.
5. Registrar el retiro como completado.

No solicitar cuentas bancarias, documentos ni información adicional.

No permitir retiros superiores al saldo disponible.

---

## 13. Historial de transacciones

Implementar una vista de historial financiero.

Cada transacción debe contener:

- Identificador único.
- Tipo de operación.
- Monto.
- Moneda.
- Fecha y hora.
- Estado.
- Usuario de origen, cuando corresponda.
- Usuario de destino, cuando corresponda.
- Familia relacionada, cuando corresponda.
- Detalles de conversión, cuando corresponda.

### Tipos de transacción

- Recarga.
- Transferencia enviada.
- Transferencia recibida.
- Retiro individual.
- Conversión de monedas.
- Compra P2P.
- Venta P2P.
- Aporte familiar.
- Retiro familiar.

### Estados

- Pendiente.
- Procesando.
- Completada.
- Rechazada.
- Cancelada.

### Funcionalidades

- Filtrar por tipo.
- Filtrar por moneda.
- Filtrar por estado.
- Filtrar por fecha.
- Consultar detalles de una transacción.
- Diferenciar visualmente ingresos y egresos.

Ordenar por fecha descendente.

---

## 14. Círculos familiares

Esta es una de las funcionalidades principales y diferenciadoras de Irovak.

Un círculo familiar representa un fondo económico compartido entre personas que pueden residir en diferentes países.

Un usuario puede pertenecer a múltiples familias sin límite funcional.

### 14.1. Creación de familias

Permitir crear una familia indicando:

- Nombre.
- Descripción opcional.

El usuario creador será automáticamente:

- Administrador.
- Proveedor.

Cada familia tendrá:

- Identificador único.
- Nombre.
- Administrador.
- Lista de miembros.
- Saldo compartido en USD.
- Historial de movimientos.
- Solicitudes de retiro.
- Plan financiero activo.
- Objetivos financieros.

El saldo inicial familiar será cero.

### 14.2. Roles familiares

#### Administrador

Es un proveedor con permisos adicionales.

Puede:

- Editar la información familiar.
- Agregar miembros.
- Eliminar miembros.
- Gestionar los roles de otros miembros.
- Realizar aportes.
- Consultar movimientos.
- Consultar y gestionar solicitudes.
- Gestionar la planificación y los objetivos familiares.

#### Proveedor

Puede:

- Agregar fondos.
- Consultar el saldo familiar.
- Consultar los movimientos familiares.
- Consultar solicitudes de retiro.
- Consultar el plan financiero.
- Consultar los objetivos familiares.

No puede retirar fondos familiares.

#### Integrante

Puede:

- Consultar el saldo familiar.
- Solicitar retiros.
- Recibir los fondos aprobados en su billetera personal.
- Consultar los movimientos familiares.
- Consultar el plan financiero.
- Consultar los objetivos familiares.

No puede agregar fondos directamente al círculo familiar.

Un usuario no puede ser simultáneamente proveedor e integrante dentro de la misma familia.

Sí puede ser proveedor en una familia e integrante en otra.

### 14.3. Incorporación de miembros

El administrador puede agregar miembros mediante su correo electrónico.

Debe seleccionar el rol:

- Proveedor.
- Integrante.

No implementar invitaciones que requieran aceptación.

Si el usuario no existe, crearlo automáticamente con saldo cero.

Evitar agregar dos veces al mismo usuario.

El usuario agregado debe poder iniciar sesión posteriormente y visualizar la familia.

### 14.4. Vista de familias

Mostrar todas las familias a las que pertenece el usuario.

Cada tarjeta familiar debe mostrar:

- Nombre.
- Saldo compartido.
- Número de integrantes.
- Número de proveedores.
- Rol del usuario actual.
- Solicitudes pendientes, cuando corresponda.

Incluir un botón para crear una nueva familia.

### 14.5. Dashboard familiar

Mostrar:

- Saldo disponible en USD.
- Equivalente en la moneda local del usuario actual.
- Total de aportes.
- Total de retiros.
- Proveedores.
- Integrantes.
- Historial de movimientos.
- Solicitudes de retiro.
- Planificación financiera.
- Objetivos familiares.

Las acciones visibles deben adaptarse al rol del usuario.

---

## 15. Aportes familiares

Los proveedores pueden agregar dinero al fondo familiar mediante dos modalidades.

### Modalidad A: desde la billetera personal

1. Seleccionar la familia.
2. Introducir el monto.
3. Seleccionar la moneda de origen.
4. Convertir a USD si es necesario.
5. Mostrar el resumen.
6. Confirmar.
7. Descontar el monto de la billetera personal.
8. Acreditar el equivalente en USD a la familia.
9. Registrar los movimientos.

### Modalidad B: recarga directa simulada

1. Seleccionar la familia.
2. Introducir el monto en USD.
3. Confirmar.
4. Acreditar dinero ficticio directamente al fondo familiar.
5. Registrar el aporte.

La recarga directa no descuenta dinero de la billetera personal porque representa una fuente externa simulada.

Todos los miembros deben poder consultar el historial de aportes.

---

## 16. Solicitudes de retiro familiar

Los integrantes no pueden retirar directamente dinero del fondo familiar.

Cada retiro requiere la aprobación de un proveedor.

Para el hackathon, dicha aprobación será automática y simulada.

### Flujo

1. El integrante selecciona la familia.
2. Pulsa el botón Solicitar retiro.
3. Introduce el monto en USD.
4. Opcionalmente introduce un motivo.
5. Confirma la solicitud.
6. Se crea una solicitud con estado Pendiente.
7. Se reserva temporalmente el monto solicitado.
8. Se muestra una pantalla o modal de espera de aprobación.

### Pantalla de aprobación

La pantalla debe mostrar:

- Monto solicitado.
- Nombre de la familia.
- Estado de la solicitud.
- Animación de carga.
- Temporizador de 60 segundos.
- Mensaje: Esperando la aprobación de un proveedor.

Al cumplirse exactamente 5 segundos desde la creación de la solicitud:

- Aprobar automáticamente la solicitud.
- Asignar un proveedor existente de la familia como aprobador simulado.
- Descontar el monto del fondo familiar.
- Acreditar el monto en USD a la billetera personal del integrante.
- Liberar la reserva correspondiente.
- Actualizar el estado a Completada.
- Registrar la transacción.
- Detener el temporizador.
- Mostrar una confirmación de éxito.

No esperar los 60 segundos completos.

Los 60 segundos representan el tiempo máximo visual de espera. La aprobación simulada ocurre en el segundo 5.

### Persistencia de solicitudes

Guardar:

- Fecha de creación.
- Fecha programada de aprobación.
- Estado.
- Monto.
- Integrante solicitante.
- Familia.
- Proveedor aprobador simulado.

Si el usuario recarga la página o cambia de cuenta durante la espera, recuperar la solicitud y procesarla cuando corresponda.

La aprobación debe ejecutarse una sola vez.

### Validaciones

- No permitir solicitar más dinero del disponible.
- Considerar las reservas de otras solicitudes pendientes.
- No permitir retiros por parte de proveedores.
- Evitar aprobaciones duplicadas.
- No permitir saldos negativos.
- Verificar que el solicitante sigue perteneciendo a la familia.
- Verificar que existe al menos un proveedor.

Identificar la aprobación como simulada, evitando presentar el flujo como una autorización real realizada por otra persona.

---

## 17. Planificación financiera

Implementar un módulo llamado Planificador financiero o Family Planner.

Debe estar disponible tanto en la billetera individual como en los círculos familiares.

El módulo tendrá tres funcionalidades principales:

1. Distribución del dinero.
2. Proyección financiera.
3. Objetivos financieros familiares.

La planificación será informativa y no restringirá el uso de los fondos.

No mover dinero ni bloquear saldos como consecuencia de crear un plan.

### 17.1. Distribución del dinero

Permitir al usuario definir cómo desea distribuir un presupuesto.

#### Datos de entrada

- Nombre del plan.
- Monto disponible para planificar.
- Período: semanal, mensual o anual.
- Modalidad de distribución.

El monto puede introducirse manualmente o utilizar el saldo disponible como referencia.

#### Modalidades

Distribución por porcentajes:

- Cada categoría tiene un porcentaje editable.
- Calcular automáticamente el monto correspondiente.
- Mostrar el porcentaje total.
- Mostrar el porcentaje pendiente de asignar.

Distribución por montos:

- Cada categoría tiene un monto editable.
- Calcular automáticamente su porcentaje.
- Mostrar el total distribuido.
- Mostrar el dinero restante por asignar.

Permitir alternar entre ambas modalidades conservando la distribución.

#### Categorías predefinidas

- Alimentación.
- Vivienda.
- Servicios públicos.
- Transporte.
- Educación.
- Salud.
- Ahorro.
- Fondo de emergencia.
- Recreación.
- Otros.

Permitir:

- Agregar categorías personalizadas.
- Editar categorías.
- Eliminar categorías.
- Modificar valores.

#### Representación visual

Mostrar una barra horizontal segmentada por colores que represente la distribución del presupuesto.

Debajo de la barra mostrar:

- Nombre de categoría.
- Indicador de color.
- Porcentaje.
- Monto asignado.

Ejemplo:

| Categoría          | Porcentaje |   Monto |
| ------------------ | ---------: | ------: |
| Alimentación       |       40 % | 200 USD |
| Servicios públicos |       24 % | 120 USD |
| Educación          |       20 % | 100 USD |
| Ahorro familiar    |       16 % |  80 USD |
| Total              |      100 % | 500 USD |

Mostrar alertas si:

- La distribución supera el 100 %.
- El presupuesto asignado supera el monto disponible.
- Existen categorías sin asignación.
- Existen valores inválidos.

Permitir guardar distribuciones incompletas siempre que no excedan el presupuesto.

---

## 18. Proyección financiera

Implementar una funcionalidad que permita estimar la evolución económica del usuario o de una familia.

El objetivo es anticipar si los recursos actuales y los aportes esperados serán suficientes para cubrir sus necesidades.

### Datos de entrada

- Saldo inicial.
- Ingresos recurrentes.
- Gastos recurrentes.
- Período de planificación.
- Horizonte de proyección.

Permitir utilizar el saldo actual de la billetera o familia como valor inicial.

El usuario también podrá introducir un saldo hipotético para simular escenarios.

### Ingresos recurrentes

Permitir agregar múltiples fuentes:

- Remesas.
- Aportes familiares.
- Salario.
- Otros ingresos.

Cada fuente contiene:

- Nombre.
- Monto.
- Frecuencia.

### Gastos recurrentes

Permitir agregar múltiples gastos:

- Vivienda.
- Alimentación.
- Servicios.
- Educación.
- Salud.
- Otros.

Cada gasto contiene:

- Nombre.
- Monto.
- Frecuencia.

### Cálculos

Calcular:

- Ingresos por período.
- Gastos por período.
- Balance neto.
- Saldo proyectado.
- Déficit o superávit.
- Tiempo estimado hasta agotar el saldo.
- Aporte adicional necesario para cubrir los gastos.

Utilizar cálculos deterministas.

No utilizar inteligencia artificial.

Normalizar correctamente las frecuencias semanales, mensuales y anuales antes de realizar los cálculos. Documentar las convenciones utilizadas.

### Ejemplo

Saldo inicial: 600 USD.

Ingresos mensuales: 450 USD.

Gastos mensuales: 550 USD.

Balance mensual: -100 USD.

Proyección:

| Período | Saldo proyectado |
| ------- | ---------------: |
| Actual  |          600 USD |
| Mes 1   |          500 USD |
| Mes 2   |          400 USD |
| Mes 3   |          300 USD |
| Mes 4   |          200 USD |
| Mes 5   |          100 USD |
| Mes 6   |            0 USD |

### Visualización

Implementar una gráfica de línea o área que represente el saldo proyectado.

Mostrar:

- Saldo inicial.
- Evolución por período.
- Punto de agotamiento del saldo.
- Indicadores positivos o negativos.
- Resumen financiero.

Los valores negativos representan un déficit proyectado, no un saldo bancario negativo real.

### Recomendaciones deterministas

Generar mensajes a partir de reglas simples.

Ejemplos:

- Tus gastos superan tus ingresos en 100 USD mensuales.
- Con tu saldo actual, podrías cubrir aproximadamente seis meses de déficit.
- Necesitas aumentar tus aportes en 100 USD por mes para alcanzar el equilibrio.
- Tus ingresos cubren tus gastos.
- Tienes un excedente que podrías destinar al ahorro.

No presentar estas recomendaciones como resultados generados por IA.

### Simulación interactiva

Permitir modificar los ingresos, gastos y saldo inicial para observar inmediatamente cómo cambia la proyección.

Esto permitirá demostrar escenarios como:

- Reducción de las remesas.
- Incremento de los gastos.
- Incorporación de un nuevo proveedor.
- Aparición de un gasto extraordinario.

Los cambios de simulación no deben modificar las transacciones ni los saldos reales de la demo.

---

## 19. Objetivos financieros familiares

Implementar objetivos económicos colaborativos dentro de cada familia.

Ejemplos:

- Fondo de emergencia.
- Matrícula universitaria.
- Gastos médicos.
- Reunificación familiar.
- Compra de vivienda.
- Viajes familiares.

### Creación de objetivos

Solicitar:

- Nombre.
- Descripción opcional.
- Monto objetivo en USD.
- Monto acumulado.
- Fecha objetivo opcional.
- Categoría.

### Vista de objetivos

Mostrar cada objetivo mediante:

- Nombre.
- Icono representativo.
- Monto acumulado.
- Monto objetivo.
- Porcentaje completado.
- Barra de progreso.
- Dinero restante.
- Fecha objetivo.
- Estado.

### Gestión

El administrador puede:

- Crear objetivos.
- Editar objetivos.
- Eliminar objetivos.
- Actualizar el monto acumulado.

Los proveedores e integrantes pueden consultar el progreso.

### Relación con los fondos

Los objetivos son herramientas de planificación.

No deben crear una segunda billetera ni reservar automáticamente el dinero de la familia.

El monto acumulado representa progreso declarado o asignado virtualmente.

Mostrar claramente esta distinción para evitar que el usuario interprete el progreso como fondos adicionales.

Calcular, cuando exista una fecha objetivo, el aporte periódico aproximado necesario para alcanzar la meta.

Permitir múltiples objetivos por familia.

---

## 20. Persistencia de planes financieros

Mantener un único plan financiero activo por contexto.

Esto significa:

- Un plan activo por usuario.
- Un plan activo por familia.

Cada plan puede contener tanto la distribución del presupuesto como la proyección financiera.

Permitir:

- Crear el plan.
- Editar el plan.
- Guardar cambios.
- Eliminar o reiniciar el plan.

No implementar un historial de versiones ni múltiples planes activos.

En el contexto familiar:

- El administrador puede editar el plan.
- Los proveedores e integrantes pueden visualizarlo.

Los objetivos familiares se almacenan independientemente del plan activo.

---

## 21. Navegación y experiencia de usuario

### Navegación de escritorio

Utilizar un sidebar con las secciones:

- Inicio.
- Billetera.
- Transferencias.
- Intercambio.
- P2P.
- Familias.
- Planificador financiero.
- Historial.
- Perfil.

### Navegación móvil

Utilizar un menú inferior con las principales secciones:

- Inicio.
- Billetera.
- Familias.
- Planificador.
- Más.

Agrupar las acciones secundarias dentro de Más o dentro de las vistas correspondientes.

### Dashboard principal

Mostrar:

- Saludo personalizado.
- Saldo total equivalente en USD.
- Equivalente en moneda local.
- Acciones rápidas.
- Resumen de saldos por moneda.
- Resumen de familias.
- Estado financiero.
- Transacciones recientes.
- Solicitudes pendientes, cuando corresponda.

Evitar saturar el dashboard con información secundaria.

### Diseño responsive

Garantizar el correcto funcionamiento en:

- Teléfonos móviles.
- Tablets.
- Computadores portátiles.
- Computadores de escritorio.

Verificar especialmente:

- Formularios.
- Modales.
- Selectores de monedas.
- Gráficas.
- Tablas.
- Tarjetas familiares.
- Navegación.
- Pantallas de confirmación.

En pantallas pequeñas, transformar las tablas complejas en tarjetas o contenedores adaptables.

Evitar desplazamiento horizontal innecesario.

Mantener las acciones principales fácilmente accesibles.

---

## 22. Datos iniciales de demostración

Inicializar datos ficticios automáticamente durante la primera ejecución.

Crear un escenario completo que permita demostrar las funcionalidades sin configurar manualmente todas las cuentas.

### Usuarios sugeridos

| Nombre | Correo                 | País           | Rol familiar              |
| ------ | ---------------------- | -------------- | ------------------------- |
| Carlos | carlos@demo.irovak.app | Estados Unidos | Administrador y proveedor |
| Laura  | laura@demo.irovak.app  | Brasil         | Proveedor                 |
| María  | maria@demo.irovak.app  | Colombia       | Integrante                |
| Daniel | daniel@demo.irovak.app | Colombia       | Integrante                |

### Familia de ejemplo

Nombre: Familia Rodríguez.

Saldo familiar: 850 USD.

Incluir:

- Proveedores.
- Integrantes.
- Aportes históricos.
- Retiros históricos.
- Transacciones individuales.
- Saldos en múltiples monedas.
- Un presupuesto familiar.
- Una proyección financiera.
- Dos o tres objetivos familiares.

Los datos iniciales deben mantener consistencia entre saldos, aportes e historial.

### Ofertas P2P

Generar ofertas ficticias para diferentes monedas locales y stablecoins.

### Reiniciar demo

Incluir una opción dentro del perfil o configuración para reiniciar los datos de demostración.

Solicitar confirmación antes de ejecutar.

La acción debe eliminar exclusivamente las claves pertenecientes a Irovak y restaurar los datos iniciales.

No utilizar `localStorage.clear()`, ya que podría eliminar información de otras funcionalidades del proyecto.

---

## 23. Modelos de datos sugeridos

Adaptar estos modelos a las convenciones del repositorio.

### User

- id
- name
- email
- country
- localCurrency
- createdAt
- updatedAt

### Wallet

- id
- userId
- balances
- updatedAt

### Balance

- currency
- amount

### Transaction

- id
- type
- status
- amount
- currency
- sourceUserId
- destinationUserId
- familyId
- destinationAmount
- destinationCurrency
- exchangeRate
- fee
- description
- relatedTransactionId
- createdAt
- completedAt

### Family

- id
- name
- description
- administratorId
- currency
- balance
- createdAt
- updatedAt

### FamilyMember

- id
- familyId
- userId
- role
- isAdministrator
- joinedAt

Roles permitidos:

- provider
- member

### WithdrawalRequest

- id
- familyId
- requestedBy
- approvedBy
- amount
- reason
- status
- createdAt
- scheduledApprovalAt
- completedAt

### FinancialPlan

- id
- ownerType
- ownerId
- name
- currency
- period
- budgetAmount
- distributionMode
- categories
- recurringIncome
- recurringExpenses
- projectionSettings
- createdAt
- updatedAt

### BudgetCategory

- id
- name
- amount
- percentage
- color

### RecurringMovement

- id
- name
- amount
- frequency
- type

### FinancialGoal

- id
- familyId
- name
- description
- category
- targetAmount
- currentAmount
- targetDate
- createdAt
- updatedAt

### ExchangeRate

- currency
- ratePerUsd

### P2POffer

- id
- merchantName
- operationType
- asset
- fiatCurrency
- price
- minAmount
- maxAmount
- availableAmount
- completionRate
- paymentMethod

### Session

- userId
- createdAt

---

## 24. Reglas generales de consistencia

Todas las operaciones financieras simuladas deben respetar las siguientes reglas:

- No permitir saldos negativos.
- No aceptar montos inválidos.
- No permitir transacciones duplicadas.
- Utilizar identificadores únicos.
- Registrar movimientos financieros.
- Validar los permisos antes de ejecutar operaciones.
- No modificar el saldo de usuarios ajenos accidentalmente.
- Mantener consistencia entre débitos y créditos.
- Utilizar las tasas de cambio centralizadas.
- No duplicar el saldo por representar equivalentes en otras monedas.
- Evitar asignar repetidamente el saldo inicial de 500 USD.
- Considerar reservas de retiros familiares pendientes.
- Evitar procesar dos veces una solicitud aprobada.

Utilizar representación monetaria de precisión fija o una estrategia equivalente que evite errores de punto flotante.

Realizar las modificaciones relacionadas de una operación sobre un único estado financiero coherente antes de persistirlo.

Gestionar datos inexistentes, JSON inválido y errores de almacenamiento sin provocar fallos completos de la aplicación.

Los controles implementados en frontend son reglas de simulación, no garantías de seguridad financiera real.

---

## 25. Estados visuales y feedback

Implementar estados de:

- Carga.
- Procesamiento.
- Éxito.
- Error.
- Confirmación.
- Sin resultados.
- Sin transacciones.
- Sin familias.
- Sin planes financieros.

Utilizar notificaciones o toasts para informar los resultados de las operaciones.

Solicitar confirmación antes de:

- Transferir dinero.
- Retirar dinero.
- Realizar conversiones.
- Comprar o vender stablecoins.
- Agregar fondos familiares.
- Solicitar retiros familiares.
- Eliminar objetivos.
- Reiniciar la demo.

Deshabilitar botones mientras se procesa una operación para evitar ejecuciones duplicadas.

Mantener una indicación discreta y visible de que la aplicación funciona en modo demostración con dinero ficticio.

---

## 26. Funcionalidades fuera del alcance

No implementar:

- Backend.
- Base de datos externa.
- Autenticación real.
- Asistente conversacional.
- Reconocimiento de voz.
- Modelos de lenguaje.
- Inteligencia artificial.
- Integración con Belo.
- Integración con ONG.
- Integración bancaria.
- Blockchain real.
- Transacciones con dinero real.
- Custodia de criptomonedas.
- KYC real.
- Marketplace P2P real.
- Notificaciones push.
- Envío real de correos.
- Cotizaciones financieras en tiempo real.

No dedicar tiempo a funcionalidades ajenas al Core solicitado.

---

## 27. Orden de implementación

Priorizar la construcción en las siguientes fases.

### Fase 1 — Fundamentos

- Análisis del repositorio.
- Modelos de datos.
- Persistencia local.
- Servicios simulados.
- Datos iniciales.
- Autenticación.
- Perfil.
- Selector de usuarios.
- Navegación responsive.

### Fase 2 — Billetera

- Saldos multidivisa.
- Dashboard.
- Detección de país.
- Moneda local.
- Recargas.
- Transferencias.
- Retiros.
- Conversión de monedas.
- Operaciones P2P.
- Historial.

### Fase 3 — Familias

- Creación de familias.
- Gestión de miembros.
- Roles y permisos.
- Dashboard familiar.
- Aportes.
- Solicitudes de retiro.
- Aprobación automática.
- Actualización consistente de saldos.

### Fase 4 — Planificación financiera

- Distribución por porcentajes.
- Distribución por montos.
- Categorías personalizables.
- Proyección financiera.
- Simulación de escenarios.
- Objetivos familiares.
- Persistencia del plan activo.

### Fase 5 — Validación y pulido

- Responsividad.
- Corrección de errores.
- Validaciones.
- Consistencia financiera.
- Estados visuales.
- Pruebas de los flujos principales.
- Reinicio de la demo.
- Documentación.
- Verificación del build.

---

## 28. Criterios de aceptación

La implementación se considerará completa cuando sea posible realizar los siguientes escenarios.

### Escenario 1: autenticación

- Iniciar sesión con un correo inexistente y cualquier contraseña no vacía.
- Crear automáticamente el usuario.
- Mostrar un saldo inicial de 500 USD.
- Cerrar sesión.
- Volver a iniciar sesión.
- Conservar el saldo y los datos.

### Escenario 2: transferencia

- Enviar 100 USD a un correo inexistente.
- Crear automáticamente al destinatario con saldo inicial cero.
- Descontar 100 USD del remitente.
- Cambiar a la cuenta del destinatario.
- Verificar que dispone de 100 USD.
- Consultar la transacción en ambas cuentas.

### Escenario 3: intercambio

- Convertir 100 USD a USDT.
- Vender 50 USDT.
- Recibir el equivalente en moneda local.
- Verificar que los saldos son independientes.
- Consultar el historial.

### Escenario 4: familia

- Crear una familia.
- Agregar un proveedor.
- Agregar un integrante.
- Realizar un aporte de 200 USD.
- Cambiar a la cuenta del integrante.
- Consultar el fondo familiar.

### Escenario 5: retiro familiar

- Solicitar 80 USD desde la cuenta del integrante.
- Mostrar la espera de aprobación con un temporizador de 60 segundos.
- Aprobar automáticamente en el segundo 5.
- Descontar 80 USD del fondo familiar.
- Acreditar 80 USD a la billetera personal.
- Registrar el movimiento.
- Verificar que recargar la página no vuelve a ejecutar el retiro.

### Escenario 6: distribución financiera

- Crear un presupuesto de 500 USD.
- Distribuirlo mediante porcentajes.
- Visualizar la barra segmentada.
- Cambiar a distribución por montos.
- Agregar una categoría personalizada.
- Guardar el plan.
- Recargar y recuperar la información.

### Escenario 7: proyección financiera

- Introducir ingresos y gastos recurrentes.
- Visualizar el saldo proyectado.
- Modificar los ingresos.
- Actualizar inmediatamente la gráfica.
- Mostrar el déficit o superávit correspondiente.

### Escenario 8: objetivos familiares

- Crear un objetivo de 1.000 USD.
- Registrar un progreso de 400 USD.
- Mostrar un avance del 40 %.
- Consultar el objetivo desde otra cuenta familiar.
- Verificar que no altera automáticamente el fondo disponible.

### Escenario 9: responsividad

- Utilizar todas las funcionalidades principales desde una pantalla móvil.
- Verificar navegación, formularios, gráficas y modales.
- No encontrar elementos inaccesibles ni desbordamientos horizontales.

### Escenario 10: reinicio

- Modificar los datos de demostración.
- Reiniciar la demo.
- Recuperar el escenario inicial.
- Confirmar que no existen datos duplicados.

---

## 29. Instrucciones finales para el agente

Implementa las funcionalidades directamente sobre el repositorio.

No te limites a generar una propuesta de arquitectura, pseudocódigo o una explicación de cómo podría desarrollarse.

Realiza los cambios necesarios en el código.

Prioriza la simplicidad y el funcionamiento completo de los flujos principales.

No reemplaces innecesariamente el diseño existente.

No introduzcas complejidad propia de sistemas financieros de producción, dado que se trata de una demo para un hackathon.

Si existe una funcionalidad parcialmente implementada, complétala o adáptala en lugar de duplicarla.

Si encuentras decisiones menores no especificadas, utiliza la alternativa más sencilla y coherente con el proyecto.

Al finalizar:

1. Ejecuta las verificaciones disponibles en el repositorio.
2. Comprueba que la aplicación compila correctamente.
3. Corrige errores de TypeScript, linting o build cuando corresponda.
4. Verifica los flujos principales.
5. Actualiza el README con las instrucciones de ejecución, las cuentas de demostración y las limitaciones.
6. Resume las funcionalidades implementadas.
7. Indica los archivos principales modificados.
8. Identifica cualquier funcionalidad pendiente o limitación existente.

El resultado debe ser una demo funcional, visualmente consistente, responsive, persistente y lista para presentar en el hackathon.

**No implementar el asistente conversacional. El alcance de esta tarea es exclusivamente el Core de Irovak.**
