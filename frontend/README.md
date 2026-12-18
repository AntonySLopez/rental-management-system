# Rental Management — Frontend

Aplicación web para gestionar alquileres de locales: inquilinos, locales, contratos, garantías, cuotas de alquiler y consumo de luz.

> Existen pendientes y diferencias entre documentos: ver [docsGuie/pendientes.md](docsGuie/pendientes.md).

---

## 1. Tecnologías

Tomadas de `package.json`:

| Tecnología | Versión | Para qué se usa (según F9/F10) |
|---|---|---|
| Angular | ^22.1 | Framework (componentes standalone, signals, lazy loading) |
| Angular Material + CDK | ^22.1 | Tablas, diálogos, selectores, formularios, navegación (tema Material Design 3) |
| RxJS | ~7.8 | Peticiones HTTP |
| TypeScript | ~6.0 | Lenguaje |
| pnpm | 10.7.1 | Gestor de paquetes (`packageManager`) |
| Tailwind CSS | ^4.3 | Está en `package.json`; los documentos no describen su uso |
| Vitest | ^4 | Está en `package.json`; es el runner de `ng test` |

---

## 2. Puesta en marcha

```bash
pnpm install     # instalar dependencias
pnpm start       # ng serve → http://localhost:4200/
pnpm build       # compilar a dist/
pnpm watch       # compilar en modo desarrollo y observar cambios
pnpm test        # ng test (Vitest)
```

- La app llama a la API en `http://localhost:3000` (campo `apiUrl` de `src/environments/`). El backend debe estar corriendo en ese puerto.
- Hay dos archivos: `environment.ts` (`production: true`) y `environment.development.ts` (`production: false`). Hoy ambos apuntan a la misma URL.
- **Pendiente:** versión de Node requerida y cómo levantar el backend.

---

## 3. Pantallas y rutas

Las rutas están en `src/app/app.routes.ts` y en el `*.routes.ts` de cada feature (carga diferida).

Todo lo que está bajo `MainLayoutComponent` exige sesión (`authGuard`). `/` redirige a `/dashboard`. Una ruta desconocida redirige a `/`.

| Código | Pantalla | Ruta |
|---|---|---|
| P0 | Iniciar sesión (solo sin sesión: `noAuthGuard`) | `/login` |
| P1 | Lista de inquilinos | `/inquilinos` |
| P2 | Detalle de inquilino | `/inquilinos/:id` |
| P3 | Lista de locales | `/locales` |
| P4 | Detalle de local | `/locales/:id` |
| P5 | Lista de contratos | `/contratos` |
| P6 | Crear contrato | `/contratos/crear` |
| P7 | Detalle de contrato (con pestañas de garantía, cuotas y consumos) | `/contratos/:id` |
| P8 | Dashboard | `/dashboard` |

Diálogos (modales, se abren con `MatDialog`):

| Código | Diálogo |
|---|---|
| D1 | Formulario de inquilino (crear y editar) |
| D2 | Formulario de local (crear y editar) |
| D3 | Editar contrato (local y observaciones) |
| D4 | Renovar contrato |
| D5 | Confirmar cierre de contrato |
| D6 | Registrar movimiento de garantía |
| D7 | Detalle de pago de cuota |
| D8 | Registrar pago de cuota |
| D9 | Registrar consumo de luz |
| D10 | Detalle de consumo de luz |
| D11 | Registrar pago de consumo de luz |

---

## 4. Estructura de carpetas

```text
src/app/
├── core/          # Singleton: auth (token JWT), config, guards, interceptores
├── layout/        # Estructura fija: main-layout, header, sidebar, breadcrumbs
├── shared/        # Reutilizable: componentes, directivas, pipes, modelos
├── features/      # Un módulo por dominio
│   ├── auth/
│   ├── dashboard/
│   ├── inquilinos/
│   ├── locales/
│   └── contratos/ # Incluye garantías, cuotas y consumo de luz
├── app.routes.ts  # Rutas principales
└── app.config.ts  # Configuración de la app
```

Cada feature sigue esta estructura:

```text
features/[feature]/
├── paginas/       # Componentes "Smart" con ruta (P#): lista y detalle
├── dialogos/      # Modales (D#)
├── componentes/   # Componentes "Dumb" (solo muestran datos): tarjetas, subtablas
├── servicios/     # Llamadas HTTP a la API (según B7)
├── modelos/       # Interfaces TypeScript de entrada y salida
└── [feature].routes.ts
```

> Garantías, cuotas y consumo de luz viven dentro de `features/contratos/`, como pestañas de la pantalla P7.

Reglas por capa (F9):

| Capa | Regla |
|---|---|
| `core/guards/` | Solo consulta a `auth.service`; no hace HTTP |
| `core/interceptores/` | Pone el token en las peticiones y maneja errores globales |
| `shared/componentes/` | No usa servicios de ninguna feature; se comunica con `@Input()` y `@Output()` |
| `shared/pipes/` | Funciones puras que formatean (moneda, fecha) |
| `features/*/paginas/` | No usan `HttpClient`; llaman a su servicio |
| `features/*/dialogos/` | Reciben datos con `MAT_DIALOG_DATA` y devuelven un resultado al cerrar |
| `features/*/servicios/` | Devuelven observables tipados; no guardan estado de pantalla |
| `features/*/modelos/` | Solo tipos; sin código ejecutable |

---

## 5. Cómo fluye una acción

1. El usuario hace clic, envía un formulario o cambia de página.
2. El componente (`paginas/` o `dialogos/`) valida el formulario reactivo y pone `cargando = signal(true)`.
3. Llama al método del servicio de su feature.
4. El servicio arma los parámetros y el DTO según B7 y usa `HttpClient`.
5. Los interceptores actúan: `auth.interceptor` agrega el Bearer token y `error.interceptor` captura 401, 403 y 500.
6. El backend responde.
7. De vuelta en el componente:
   - **ok:** actualiza los signals, cierra el modal si lo había (`dialogRef.close`), avisa con `MatSnackBar` y pone `cargando = false`.
   - **error:** guarda el mensaje en un signal, muestra errores en los campos y pone `cargando = false`.
8. El template (`@if` / `@for`) se redibuja con los signals.

Estados de una vista: `cargando`, `con-datos`, `vacio` (la petición salió bien pero `total == 0`) y `error`.

---

## 6. Casos de uso y endpoints por módulo

Los formatos de entrada, salida y las reglas de dominio de cada endpoint están en `docs/backend/B 7 -- Contratos.md`. El flujo detallado de cada caso está en `docs/frontend/F 8 -- Flujo detallado (Refactor).md`.

Los listados aceptan `page` (por defecto 1) y `limit` (por defecto 10, máximo 100).

### Inquilinos

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #1 Registrar | P1 → D1 → P2 | EP#1 `POST /inquilinos/register` |
| #2 Listar | P1 | EP#2 `GET /inquilinos` |
| #3 Ver detalle | P1 → P2 | EP#3 `GET /inquilinos/:id` |
| #4 Actualizar | P2 → D1 | EP#4 `PATCH /inquilinos/:id` |

### Locales

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #5 Registrar | P3 → D2 → P4 | EP#5 `POST /locales/register` |
| #6 Listar | P3 | EP#6 `GET /locales` |
| #7 Ver detalle | P3 → P4 | EP#7 `GET /locales/:id` |
| #8 Actualizar | P4 → D2 | EP#8 `PATCH /locales/:id` |

### Contratos

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #9 Crear | P5 → P6 → P7 | EP#9 `POST /contratos` (P6 carga selectores con EP#2 y EP#6) |
| #10 Listar | P5 | EP#10 `GET /contratos` |
| #11 Ver detalle | P5 → P7 | EP#11 `GET /contratos/:id` |
| #12 Actualizar | P7 → D3 | EP#12 `PATCH /contratos/:id` (D3 carga locales con EP#6) |
| #13 Cerrar | P7 → D5 | EP#13 `PATCH /contratos/:id/cerrar` |
| #14 Renovar | P7 → D4 | EP#14 `PATCH /contratos/:id/renovar` |

### Garantía (pestaña de P7)

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #15 Ver garantía | P7 | EP#15 `GET /garantias/:contrato_id` |
| #16 Listar movimientos | P7 | EP#16 `GET /garantias/:contrato_id/movimientos` |
| #17 Registrar movimiento | P7 → D6 | EP#17 `POST /garantias/:contrato_id/movimientos/registrar` |

### Alquiler y cuotas (pestaña de P7)

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #18 Listar cuotas | P7 | EP#18 `GET /alquiler/:contrato_id/cuotas` |
| #19 Ver pago de cuota | P7 → D7 | EP#19 `GET /alquiler/:contrato_id/cuotas/:id` |
| #20 Registrar pago | P7 → D8 | EP#20 `POST /alquiler/:contrato_id/cuotas/:id/pagos` |

### Consumo de luz (pestaña de P7)

| Caso | Pantalla / Diálogo | Endpoint |
|---|---|---|
| #21 Registrar consumo | P7 → D9 | EP#21 `POST /consumo/:contrato_id/registrar` |
| #22 Listar consumos | P7 | EP#22 `GET /consumo/:contrato_id/` |
| #23 Ver detalle | P7 → D10 | EP#23 `GET /consumo/:contrato_id/detalle/:id` |
| #24 Registrar pago | P7 → D11 | EP#24 `POST /consumo/:contrato_id/pagar/:id` |

Después de registrar un pago o un consumo, P7 vuelve a cargar el contrato (EP#11) para recalcular la deuda.

### Transversales

| Caso | Pantalla | Endpoint |
|---|---|---|
| #25 Dashboard | P8 | **Pendiente** (F8 no define endpoints) |
| #26 Iniciar sesión | P0 | `POST /auth/login` (está en F8; no está en B7) |
| #26 Cerrar sesión | Barra superior (L1A) | Ninguno: borra la sesión del storage y va a `/login` |

---

## 7. Seguridad y sesión

- **Login (P0):** si el servidor responde bien, guarda el token en `localStorage` y navega a `/dashboard`.
- **`authGuard`:** si no hay token, redirige a `/login`.
- **`noAuthGuard`:** si ya hay sesión, redirige a `/dashboard`.
- **`auth.interceptor`:** agrega el Bearer token en cada petición.
- **`error.interceptor`:** ante un 401 cierra la sesión; también captura 403 y 500 y avisa al usuario.
- **Estado de sesión:** `auth.service` y `auth.state` (un signal con el usuario y el estado de la sesión).
- Solo existe el rol admin.

---

## 8. Convenciones de interfaz

- Formularios reactivos tipados (`FormGroup` / `Validators`), con errores mostrados en cada campo.
- Pipes compartidos: `moneda` (PEN / S/., 2 decimales) y `fecha`.
- Componentes compartidos: tabla paginada, estado vacío, spinner de carga y diálogo de confirmación.

---

## 9. Fuera de alcance por ahora (F10)

- Cache.
- Guard por rol.
- Persistencia local de datos de negocio (solo se guarda el token).
- HTTPS y CORS: los resuelven el backend y el despliegue.

---

## 10. Documentación relacionada

- `docs/frontend/F 8 -- Flujo detallado (Refactor).md`: flujo de cada pantalla y diálogo.
- `docs/frontend/F 9 -- Estructura física.md`: estructura de carpetas y arquitectura.
- `docs/frontend/F10 — Infraestructura Complementaria.md`: seguridad, usabilidad y dependencias.
- `docs/backend/B 7 -- Contratos.md`: contratos de los endpoints.
- [Angular CLI](https://angular.dev/tools/cli)
