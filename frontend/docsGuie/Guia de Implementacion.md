# Guía de Implementación Frontend — Ruta de Trabajo Profesional

Documento técnico que detalla la estrategia secuencial, fases de construcción, arquitectura de componentes y buenas prácticas para implementar el frontend en **Angular (Standalone Components + Signals + Angular Material 3)**, garantizando alineación estricta con:
* **[F 8 — Flujo detallado (Refactor)](file:///c:/Users/USER/Desktop/Portafolio/Proyectos/rental-management-system/docs/frontend/F%208%20--%20Flujo%20detallado%20(Refactor).md)**
* **[F 9 — Estructura física](file:///c:/Users/USER/Desktop/Portafolio/Proyectos/rental-management-system/docs/frontend/F%209%20--%20Estructura%20f%C3%ADsica.md)**
* **[B 7 — Contratos](file:///c:/Users/USER/Desktop/Portafolio/Proyectos/rental-management-system/docs/backend/B%207%20--%20Contratos.md)**

---

## 1. Principios de Arquitectura y Estándares

### 1.1 Filosofía de Implementación: *Vertical Slicing*
En lugar de una construcción horizontal (hacer todas las tablas primero, luego todos los modales, luego todos los servicios), se aplica **Vertical Slicing (Rebanada Vertical)**:
1. Se construye el **Cimiento Técnico y Cascarón Global (Layout)** una sola vez.
2. Se toma **un módulo a la vez** y se construye de punta a punta:
   $$\text{Modelos B7} \longrightarrow \text{Servicio HTTP} \longrightarrow \text{Página Lista } (P\#) \longrightarrow \text{Modal } (D\#) \longrightarrow \text{Página Detalle } (P\#)$$
3. Cada vertical slice queda **100% operativo y probado** contra los endpoints reales del backend antes de pasar al siguiente.

### 1.2 Patrón de Estado de Vista Reactivo (Signals)
Toda pantalla inteligente (*Smart Component*) maneja su ciclo de vida visual mediante el estándar de **4 estados** definido en F8:
* `cargando`: Petición asíncrona en curso (muestra spinner o skeleton).
* `con-datos`: Petición exitosa con datos listos para renderizar.
* `vacio`: Petición exitosa sin registros (`total === 0` o array vacío).
* `error`: Petición fallida (renderiza alerta o mensaje de error con reintento).

```ts
// Estándar de estado local en Smart Components
readonly estado = signal<'cargando' | 'con-datos' | 'vacio' | 'error'>('cargando');
readonly datos = signal<T | null>(null);
readonly mensajeError = signal<string | null>(null);
```

### 1.3 Nomenclatura y Trazabilidad
* **`P#` (Pantallas / Rutas):** Componentes asociados a una ruta independiente con `[feature].routes.ts`.
* **`D#` (Diálogos Modales):** Componentes montados dinámicamente con `MatDialog`.
* **`P#X` / `D#X` (Métodos de Control):** Identificadores unívocos de función de F8 (ej. `P1B.cargarInquilinos()`, `D1A.registrarInquilino()`).
* **`EP#` (Endpoints):** Especificaciones de endpoint y DTOs literales formalizados en B7.

---

## 2. Mapa Global de Fases de Construcción

```text
Fase 0: Cimientos Técnicos y Capa Shared
  └─ Variables de entorno, api.config.ts, app.config.ts, componentes y pipes de shared/.
       │
       ▼
Fase 1: Cascarón Global (Layout Shell & Lazy Routing)
  └─ MainLayoutComponent (Sidebar + Header + Breadcrumbs + <router-outlet>) y app.routes.ts.
       │
       ▼
Fase 2: Primer Vertical Slice (Módulo Inquilinos — Casos #1 a #4)
  └─ Modelos B7 ──► InquilinosService ──► Lista P1 ──► Modal D1 ──► Detalle P2.
       │
       ▼
Fase 3: Expansión de Dominio (Locales y Contratos)
  ├─ 3.1 Módulo Locales (Casos #5 a #8): Modelos ──► Servicio ──► P3 ──► D2 ──► P4.
  └─ 3.2 Módulo Contratos (Casos #9 a #24): P5, P6 y Hub Central P7 (Resumen, Garantía, Cuotas, Luz).
       │
       ▼
Fase 4: Dashboard Ejecutivo (P8 — Caso #25)
  └─ Métricas consolidadas, contadores de negocio y accesos directos.
       │
       ▼
Fase 5: Seguridad e Infraestructura Transversal (Caso #26)
  └─ Login P0, AuthService, AuthState, Interceptores (Auth/Error) y Guards (Auth/NoAuth).
```

---

## 3. Detalle Paso a Paso por Fase

### Fase 0: Cimientos Técnicos y Capa Shared
**Objetivo:** Disponer de la configuración base del cliente HTTP y de los componentes reutilizables antes de programar la primera pantalla de negocio.

1. **Variables de Entorno (`src/environments/`):**
   * `environment.ts` (desarrollo):
     ```ts
     export const environment = {
       production: false,
       apiUrl: 'http://localhost:3000' // Base URL del backend Express
     };
     ```
   * `environment.prod.ts` (producción).
2. **Configuración de Endpoints Centralizada (`src/app/core/config/api.config.ts`):**
   * Crear el mapa de constantes de rutas HTTP para no quemar URLs como cadenas mágicas en los servicios.
3. **Configuración de Aplicación Standalone (`src/app/app.config.ts`):**
   * Configurar `provideHttpClient(withFetch(), withInterceptors([...]))`.
   * Configurar `provideAnimationsAsync()` para Angular Material 3.
   * Configurar `provideRouter(routes, withComponentInputBinding())`.
4. **Andamiaje de la Capa `shared/` (según F9):**
   * `shared/modelos/paginacion.model.ts`: Interfaz genérica para respuestas paginadas (`page`, `limit`, `total`).
   * `shared/modelos/api-error.model.ts`: Formato estándar de error HTTP devuelto por la API.
   * `shared/pipes/moneda.pipe.ts`: Pipe puro para formatear valores en PEN (`S/. 1,200.00`).
   * `shared/pipes/fecha.pipe.ts`: Formato amigable de fechas `YYYY-MM-DD` / ISO.
   * `shared/componentes/cargando-spinner/`: Spinner centrado para estados `cargando`.
   * `shared/componentes/estado-vacio/`: Bloque visual para estado `vacio` (`total === 0`).
   * `shared/componentes/tabla-paginada/`: Wrapper reutilizable de `MatTable` + `MatPaginator`.
   * `shared/componentes/confirm-dialog/`: Diálogo de confirmación genérico reutilizable (usado directamente para `D5` y alertas críticas).

---

### Fase 1: Cascarón Global (Layout Shell & Lazy Routing)
**Objetivo:** Tener la aplicación navegable con su contenedor principal y menú lateral operativo.

1. **Estructura del Layout (`src/app/layout/`):**
   * `header/header.component.ts`: Barra superior con título institucional, indicador de usuario y botón de cierre de sesión (`L1A.cerrarSesion()`).
   * `sidebar/sidebar.component.ts`: Enlaces de navegación con iconos para Dashboard, Inquilinos, Locales y Contratos.
   * `breadcrumbs/breadcrumbs.component.ts`: Migas de pan reactivas según la ruta activa.
   * `main-layout/main-layout.component.ts`: Ensambla `Header`, `Sidebar`, `Breadcrumbs` y `<router-outlet>`.
2. **Enrutador Central (`src/app/app.routes.ts`):**
   * Declarar el layout principal envolviendo las rutas hijas mediante *Lazy Loading* (`loadChildren`):
     ```ts
     export const routes: Routes = [
       {
         path: '',
         component: MainLayoutComponent,
         children: [
           { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
           { path: 'dashboard', loadChildren: () => import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES) },
           { path: 'inquilinos', loadChildren: () => import('./features/inquilinos/inquilinos.routes').then(m => m.INQUILINOS_ROUTES) },
           { path: 'locales', loadChildren: () => import('./features/locales/locales.routes').then(m => m.LOCALES_ROUTES) },
           { path: 'contratos', loadChildren: () => import('./features/contratos/contratos.routes').then(m => m.CONTRATOS_ROUTES) }
         ]
       },
       { path: 'login', loadComponent: () => import('./features/auth/paginas/login/login.component').then(m => m.LoginComponent) },
       { path: '**', redirectTo: 'dashboard' }
     ];
     ```

---

### Fase 2: Primer Vertical Slice — Módulo Inquilinos (Casos #1 — #4)
**Objetivo:** Construir el primer flujo de negocio completo de punta a punta, validando el ciclo de vida, modelos de B7, servicios HTTP, tabla paginada y modales.

#### Paso 2.1 — Modelos (`src/app/features/inquilinos/modelos/inquilinos.models.ts`)
Transcribir las interfaces exactas de **B 7**:
* `NuevoInquilinoDto` (EP#1): `nombre` (máx 200), `telefono?` (máx 9 dígitos), `email?` (máx 100), `documento` (exactamente 8 dígitos).
* `NuevoInquilinoResponse` (EP#1): `{ id: string }`.
* `ListarInquilinosDto` (EP#2): `page?`, `limit?`.
* `InquilinoItem` (EP#2): `id`, `nombre`, `telefono`, `documento`, `estado`.
* `ListarInquilinosResponse` (EP#2): `data: InquilinoItem[]`, `total: number`, `page: number`, `limit: number`.
* `DetalleInquilinoResponse` (EP#3): `id`, `nombre`, `telefono`, `email`, `documento`, `fecha_registro`, `estado`.
* `ActualizarInquilinoDto` (EP#4): `nombre?`, `telefono?`, `email?`, `documento`.

#### Paso 2.2 — Servicio HTTP (`src/app/features/inquilinos/servicios/inquilinos.service.ts`)
Implementar los 4 métodos estrictamente tipados contra los endpoints de B7:
* `listar(page: number, limit: number): Observable<ListarInquilinosResponse>` $\longrightarrow$ `GET /inquilinos?page=&limit=` (EP#2).
* `obtenerPorId(id: number | string): Observable<DetalleInquilinoResponse>` $\longrightarrow$ `GET /inquilinos/:id` (EP#3).
* `registrar(dto: NuevoInquilinoDto): Observable<NuevoInquilinoResponse>` $\longrightarrow$ `POST /inquilinos/register` (EP#1).
* `actualizar(id: number | string, dto: ActualizarInquilinoDto): Observable<ActualizarInquilinoResponse>` $\longrightarrow$ `PATCH /inquilinos/:id` (EP#4).

#### Paso 2.3 — Pantalla Lista `P1` (`src/app/features/inquilinos/paginas/inquilinos-lista/`)
* **Lógica F8:**
  * `P1B.cargarInquilinos(page, limit)`: actualiza `estado.set('cargando')`. Si `total === 0` pasa a `vacio`; si `total > 0` almacena en `inquilinos.set(res.data)` y pasa a `con-datos`. En error, pasa a `error`.
  * `P1C.cambiarPagina(nuevaPagina)`: re-invoca `P1B`.
  * `P1A.abrirModalRegistro()`: abre `D1`. Al recibir `{ id }`, ejecuta `router.navigate(['/inquilinos', id])` para llevar al usuario a la ficha del nuevo inquilino.
  * `P1D.verDetalleInquilino(id)`: ejecuta `router.navigate(['/inquilinos', id])`.
* **Template HTML:** Integra `tabla-paginada`, `cargando-spinner` y `estado-vacio`.

#### Paso 2.4 — Modal Formulario `D1` (`src/app/features/inquilinos/dialogos/formulario-inquilino-dialog/`)
* **Lógica F8:**
  * Componente `MatDialog` reusable para **Creación** y **Edición**.
  * Recibe `data: { inquilino?: DetalleInquilinoResponse }` vía `MAT_DIALOG_DATA`.
  * `FormGroup` tipado con validaciones de B7:
    * `documento`: requerido, patrón `/^\d{8}$/`.
    * `nombre`: requerido, máx 200 caracteres, no solo espacios.
    * `telefono`: opcional, patrón `/^\d{9}$/`.
    * `email`: opcional, validador email, máx 100 caracteres.
  * `D1A.registrarInquilino()`: valida form $\rightarrow$ `POST /inquilinos/register` (EP#1) $\rightarrow$ éxito: `dialogRef.close(response.id)`.
  * `D1C.actualizarInquilino(id)`: valida form $\rightarrow$ `PATCH /inquilinos/:id` (EP#4) $\rightarrow$ éxito: `dialogRef.close(datosActualizados)`.
  * `D1B.cancelar()`: `dialogRef.close()`.

#### Paso 2.5 — Pantalla Detalle `P2` (`src/app/features/inquilinos/paginas/inquilinos-detalle/`)
* **Lógica F8:**
  * Captura parámetro `:id` de la ruta activa.
  * `P2A.cargarInquilino(id)`: consume `GET /inquilinos/:id` (EP#3) con los 4 estados de vista.
  * `P2B.abrirModalEdicion()`: abre `D1` precargado con los datos. Al resolver éxito, actualiza el signal `inquilino.set(datosActualizados)` o re-ejecuta `P2A`.

#### Paso 2.6 — Enrutamiento del Feature (`inquilinos.routes.ts`)
```ts
export const INQUILINOS_ROUTES: Routes = [
  { path: '', component: InquilinosListaComponent },     // P1
  { path: ':id', component: InquilinosDetalleComponent } // P2
];
```

---

### Fase 3: Expansión de Dominio (Locales y Contratos)

#### 3.1 Módulo Locales (Casos #5 — #8)
Replicación limpia del patrón validado en la Fase 2:
1. **Modelos (`locales.models.ts`):** `NuevoLocalDto` (EP#5), `NuevoLocalResponse`, `ListarLocalesDto` (EP#6), `LocalItem`, `ListarLocalesResponse`, `DetalleLocalResponse` (EP#7), `ActualizarLocalDto` (EP#8).
2. **Servicio (`locales.service.ts`):**
   * `registrar(dto)` $\longrightarrow$ `POST /locales/register` (EP#5).
   * `listar(page, limit)` $\longrightarrow$ `GET /locales` (EP#6).
   * `obtenerPorId(id)` $\longrightarrow$ `GET /locales/:id` (EP#7).
   * `actualizar(id, dto)` $\longrightarrow$ `PATCH /locales/:id` (EP#8).
3. **Vistas:**
   * Lista `P3` con `P3A` (abrir D2), `P3B` (listar), `P3C` (paginar), `P3D` (ver P4).
   * Modal `D2` con `D2A` (registrar local), `D2B` (cancelar), `D2C` (actualizar local).
   * Detalle `P4` con `P4A` (cargar detalle), `P4B` (abrir edición D2).
4. **Rutas:** `locales.routes.ts` (`''` para P3 y `':id'` para P4).

---

#### 3.2 Módulo Contratos (Casos #9 — #24)
Es el núcleo del sistema. Dado que agrupa Contratos, Garantías, Alquiler (Cuotas) y Consumos de Luz, se implementa mediante un **Hub Central con Pestañas** dentro de `features/contratos/`.

```text
/features/contratos/
├── paginas/
│   ├── contratos-lista/            # P5: Casos #9 y #10
│   ├── contrato-crear/             # P6: Caso #9
│   └── contrato-detalle/           # P7: Hub Central (Casos #11 a #24)
├── componentes/                    # Componentes Dumb incrustados en las pestañas de P7
│   ├── resumen-tab/                # Resumen de contrato, balance de deuda y acciones
│   ├── garantia-tab/               # Balance (EP#15) y tabla de movimientos (EP#16)
│   ├── cuotas-tab/                 # Cronograma de cuotas (EP#18)
│   └── consumos-tab/               # Tabla de lecturas de luz (EP#22)
├── dialogos/                       # Modales contextuales D3 a D11
│   ├── editar-contrato-dialog/     # D3 (EP#12)
│   ├── renovar-contrato-dialog/    # D4 (EP#14)
│   ├── movimiento-garantia-dialog/ # D6 (EP#17)
│   ├── detalle-pago-cuota-dialog/  # D7 (EP#19)
│   ├── registrar-pago-cuota-dialog/# D8 (EP#20)
│   ├── registrar-consumo-dialog/   # D9 (EP#21)
│   ├── detalle-consumo-dialog/     # D10 (EP#23)
│   └── registrar-pago-consumo-dialog/ # D11 (EP#24)
├── servicios/
│   └── contratos.service.ts        # Métodos para Contratos, Garantías, Cuotas y Luz
├── modelos/
│   └── contratos.models.ts         # Contratos y DTOs exactos de B7 (EP#9 a EP#24)
└── contratos.routes.ts
```

##### Implementación de Pantallas y Flujos en Contratos:
1. **Creación de Contrato (`P6` — Caso #9):**
   * `P6A.cargarSelectores()`: Realiza en paralelo (`forkJoin`) `GET /inquilinos` (EP#2) y `GET /locales` (EP#6) para llenar los `<mat-select>` de selección.
   * `P6B.crearContrato()`: Valida `NuevoContratoDto` (precio, garantía, lectura luz, método de pago) $\rightarrow$ `POST /contratos` (EP#9) $\rightarrow$ éxito: navega a `/contratos/:id` (`P7`).
2. **Lista de Contratos (`P5` — Caso #10):**
   * `P5B.cargarContratos(page, limit)` $\rightarrow$ `GET /contratos` (EP#10).
   * `P5A.irACrearContrato()` $\rightarrow$ navega a `/contratos/crear` (`P6`).
   * `P5D.verDetalleContrato(id)` $\rightarrow$ navega a `/contratos/:id` (`P7`).
3. **Hub Central de Detalle (`P7` — Casos #11 a #24):**
   * `P7A.cargarContrato(id)`: Consume `GET /contratos/:id` (EP#11). Carga inquilino, local, estado y el objeto `deuda: DeudaResumen` (`total_cuotas_adeudadas`, `total_consumos_pendientes`, `total_deuda`).
   * **Pestaña 1: Resumen del Contrato:**
     * Visualización de balance de deuda y ficha técnica.
     * `P7B.abrirModalEdicion()`: abre `D3` (local y observaciones $\rightarrow$ `PATCH /contratos/:id`, EP#12).
     * `P7C.solicitarCerrarContrato()`: abre `D5` (`confirm-dialog`) $\rightarrow$ `D5A.confirmarCierre()` $\rightarrow$ `PATCH /contratos/:id/cerrar` (EP#13).
     * `P7D.abrirModalRenovacion()`: abre `D4` $\rightarrow$ `D4A.renovarContrato()` $\rightarrow$ `PATCH /contratos/:id/renovar` (EP#14).
   * **Pestaña 2: Garantía:**
     * `P7E.cargarGarantia(contrato_id)` $\rightarrow$ `GET /garantias/:contrato_id` (EP#15).
     * `P7F.cargarMovimientos(contrato_id, page, limit)` $\rightarrow$ `GET /garantias/:contrato_id/movimientos` (EP#16).
     * `P7H.abrirModalMovimiento()`: abre `D6` $\rightarrow$ `D6A.registrarMovimiento()` $\rightarrow$ `POST /garantias/:contrato_id/movimientos/registrar` (EP#17).
   * **Pestaña 3: Cuotas de Alquiler:**
     * `P7I.cargarCuotas(contrato_id)` $\rightarrow$ `GET /alquiler/:contrato_id/cuotas` (EP#18).
     * `P7J.verDetallePago(cuota_id)`: abre `D7` $\rightarrow$ `D7A.cargarPago()` $\rightarrow$ `GET /alquiler/:contrato_id/cuotas/:id` (EP#19).
     * `P7K.abrirModalPagoCuota(cuota)`: abre `D8` precargado con el monto $\rightarrow$ `D8A.registrarPago()` $\rightarrow$ `POST /alquiler/:contrato_id/cuotas/:id/pagos` (EP#20).
     * *Regla de negocio reactiva:* Al pagar cuota exitosamente en `D8`, se refresca la lista de cuotas y se invoca `P7A.cargarContrato(id)` para recalcular el balance de deuda.
   * **Pestaña 4: Consumos de Luz:**
     * `P7M.cargarConsumos(contrato_id)` $\rightarrow$ `GET /consumo/:contrato_id/` (EP#22).
     * `P7L.abrirModalRegistroConsumo()`: abre `D9` $\rightarrow$ `D9A.registrarConsumo()` $\rightarrow$ `POST /consumo/:contrato_id/registrar` (EP#21).
     * `P7N.verDetalleConsumo(consumo_id)`: abre `D10` $\rightarrow$ `D10A.cargarDetalle()` $\rightarrow$ `GET /consumo/:contrato_id/detalle/:id` (EP#23).
     * `P7O.abrirModalPagoConsumo(consumo)`: abre `D11` precargado con el monto $\rightarrow$ `D11A.registrarPago()` $\rightarrow$ `POST /consumo/:contrato_id/pagar/:id` (EP#24).
     * *Regla de negocio reactiva:* Al registrar o pagar consumo en `D9`/`D11`, se invoca `P7A.cargarContrato(id)` para recalcular la deuda total.

---

### Fase 4: Dashboard Ejecutivo (`P8` — Caso #25)
**Objetivo:** Construir la vista de aterrizaje gerencial con métricas y accesos rápidos.

1. **Lógica de la Pantalla `P8` (`src/app/features/dashboard/paginas/dashboard/`):**
   * `P8A.cargarDashboard()`: Obtiene contadores consolidados y estados generales.
   * `P8B.irAInquilinos()` $\rightarrow$ `router.navigate(['/inquilinos'])` (P1).
   * `P8C.irALocales()` $\rightarrow$ `router.navigate(['/locales'])` (P3).
   * `P8D.irAContratos()` $\rightarrow$ `router.navigate(['/contratos'])` (P5).
   * `P8E.irACrearContrato()` $\rightarrow$ `router.navigate(['/contratos/crear'])` (P6).
2. **Distribución Visual de la Interfaz:**
   * **Fila Superior:** Tarjetas métricas (KPIs): Total Locales (Libres vs Ocupados), Contratos Vigentes/Por Vencer, Total Inquilinos.
   * **Fila Intermedia:** Accesos de acción rápida (Crear Contrato, Nuevo Inquilino `D1`, Nuevo Local `D2`).
   * **Fila Inferior:** Tabla operativa de Contratos Prioritarios (contratos con cuotas vencidas o pendientes inmediatas) con botón directo a `P7`.

---

### Fase 5: Seguridad e Infraestructura Transversal (Caso #26)
**Objetivo:** Asegurar el acceso y las peticiones HTTP del sistema cuando el backend habilite autenticación.

1. **Pantalla de Inicio de Sesión `P0` (`features/auth/paginas/login/`):**
   * `P0A.iniciarSesion()`: Valida credenciales $\rightarrow$ llama a `AuthService.login(dto)` $\rightarrow$ al recibir token: guarda sesión y navega a `/dashboard` (`P8`).
2. **Servicio y Estado de Sesión (`core/auth/`):**
   * `auth.service.ts`: Métodos de login, logout y lectura de token en `localStorage`.
   * `auth.state.ts`: Signals globales `isAuthenticated` y `currentUser`.
3. **Interceptores HTTP (`core/interceptores/`):**
   * `auth.interceptor.ts`: Inyecta la cabecera `Authorization: Bearer <token>` en todas las peticiones salientes dirigidas a `environment.apiUrl`.
   * `error.interceptor.ts`: Captura errores de respuesta:
     * Si recibe `401 Unauthorized` $\rightarrow$ ejecuta limpieza de sesión en `AuthService` y redirige a `/login`.
     * Si recibe `403 Forbidden` o `500 Internal Error` $\rightarrow$ notifica al usuario con `MatSnackBar`.
4. **Guards de Protección de Rutas (`core/guards/`):**
   * `auth.guard.ts`: Impide el acceso a las rutas protegidas (Dashboard, Inquilinos, Locales, Contratos) si no existe token válido, redirigiendo a `/login`.
   * `no-auth.guard.ts`: Impide el acceso a `/login` si el usuario ya cuenta con sesión activa, redirigiendo a `/dashboard`.
5. **Cierre de Sesión en Layout (`layout/header/`):**
   * `L1A.cerrarSesion()`: Elimina token y estado $\rightarrow$ redirige a `/login` (`P0`).

---

## 4. Matriz Maestra de Trazabilidad: Casos F8 $\leftrightarrow$ Vistas F9 $\leftrightarrow$ Endpoints B7

| Caso F8 | Vista / Modal | Método F8 | Endpoint B7 (Método y Ruta) | DTO Entrada (B7) | Modelo Salida (B7) |
|---|---|---|---|---|---|
| **#1** | `D1` Modal Inquilino | `D1A.registrarInquilino()` | `POST /inquilinos/register` (EP#1) | `NuevoInquilinoDto` | `NuevoInquilinoResponse` |
| **#2** | `P1` Lista Inquilinos | `P1B.cargarInquilinos()` | `GET /inquilinos` (EP#2) | `ListarInquilinosDto` | `ListarInquilinosResponse` |
| **#3** | `P2` Detalle Inquilino | `P2A.cargarInquilino()` | `GET /inquilinos/:id` (EP#3) | `DetalleInquilinoDto` (`:id`) | `DetalleInquilinoResponse` |
| **#4** | `D1` Modal Inquilino | `D1C.actualizarInquilino()` | `PATCH /inquilinos/:id` (EP#4) | `ActualizarInquilinoDto` | `ActualizarInquilinoResponse` |
| **#5** | `D2` Modal Local | `D2A.registrarLocal()` | `POST /locales/register` (EP#5) | `NuevoLocalDto` | `NuevoLocalResponse` |
| **#6** | `P3` Lista Locales | `P3B.cargarLocales()` | `GET /locales` (EP#6) | `ListarLocalesDto` | `ListarLocalesResponse` |
| **#7** | `P4` Detalle Local | `P4A.cargarLocal()` | `GET /locales/:id` (EP#7) | `DetalleLocalDto` (`:id`) | `DetalleLocalResponse` |
| **#8** | `D2` Modal Local | `D2C.actualizarLocal()` | `PATCH /locales/:id` (EP#8) | `ActualizarLocalDto` | `ActualizarLocalResponse` |
| **#9** | `P6` Crear Contrato | `P6B.crearContrato()` | `POST /contratos` (EP#9) | `NuevoContratoDto` | `NuevoContratoResponse` |
| **#10** | `P5` Lista Contratos | `P5B.cargarContratos()` | `GET /contratos` (EP#10) | `ListarContratosDto` | `ListarContratosResponse` |
| **#11** | `P7` Detalle Contrato | `P7A.cargarContrato()` | `GET /contratos/:id` (EP#11) | `DetalleContratoDto` (`:id`) | `DetalleContratoResponse` |
| **#12** | `D3` Editar Contrato | `D3B.actualizarContrato()`| `PATCH /contratos/:id` (EP#12) | `ActualizarContratoDto` | `ActualizarContratoResponse` |
| **#13** | `D5` Confirmar Cierre | `D5A.confirmarCierre()` | `PATCH /contratos/:id/cerrar` (EP#13)| `CerrarContratoDto` (`:id`) | `CerrarContratoResponse` |
| **#14** | `D4` Renovar Contrato | `D4A.renovarContrato()` | `PATCH /contratos/:id/renovar` (EP#14)| `RenovarContratoDto` | `RenovarContratoResponse` |
| **#15** | `P7` (Pestaña Garantía)| `P7E.cargarGarantia()` | `GET /garantias/:contrato_id` (EP#15) | `DetalleGarantiaDto` | `DetalleGarantiaResponse` |
| **#16** | `P7` (Pestaña Garantía)| `P7F.cargarMovimientos()`| `GET /garantias/:contrato_id/movimientos` (EP#16) | `ListarMovimientosGarantiaDto` | `ListarMovimientosGarantiaResponse` |
| **#17** | `D6` Modal Garantía | `D6A.registrarMovimiento()`| `POST /garantias/:contrato_id/movimientos/registrar` (EP#17) | `NuevoMovimientoGarantiaDto` | `NuevoMovimientoGarantiaResponse` |
| **#18** | `P7` (Pestaña Cuotas) | `P7I.cargarCuotas()` | `GET /alquiler/:contrato_id/cuotas` (EP#18) | `ListarCuotasDto` | `ListarCuotasResponse` |
| **#19** | `D7` Detalle Pago Cuota| `D7A.cargarPago()` | `GET /alquiler/:contrato_id/cuotas/:id` (EP#19) | `DetalleCuotaDto` | `PagoAlquilerResponse` |
| **#20** | `D8` Pagar Cuota | `D8A.registrarPago()` | `POST /alquiler/:contrato_id/cuotas/:id/pagos` (EP#20) | `NuevoPagoAlquilerDto` | `NuevoPagoAlquilerResponse` |
| **#21** | `D9` Registrar Luz | `D9A.registrarConsumo()` | `POST /consumo/:contrato_id/registrar` (EP#21) | `NuevoConsumoDto` | `NuevoConsumoResponse` |
| **#22** | `P7` (Pestaña Consumos)| `P7M.cargarConsumos()` | `GET /consumo/:contrato_id/` (EP#22) | `ListarConsumosDto` | `ListarConsumosResponse` |
| **#23** | `D10` Detalle Consumo | `D10A.cargarDetalle()` | `GET /consumo/:contrato_id/detalle/:id` (EP#23) | `DetalleConsumoDto` | `DetalleConsumoResponse` |
| **#24** | `D11` Pagar Consumo | `D11A.registrarPago()` | `POST /consumo/:contrato_id/pagar/:id` (EP#24) | `NuevoPagoConsumoDto` | `NuevoPagoConsumoResponse` |
| **#25** | `P8` Dashboard | `P8A.cargarDashboard()` | Métricas de dashboard | — | Resumen consolidado |
| **#26** | `P0` Login / `Header` | `P0A` / `L1A.cerrarSesion()`| `POST /auth/login` | Credenciales de usuario | Token JWT |

---

## 5. Reglas de Calidad y Buenas Prácticas durante el Desarrollo

1. **Fidelidad Estricta a los Contratos B7:**
   * Prohibido renombrar propiedades de los DTOs en el frontend. Si B7 estipula `precio_mensual`, `lectura_inicial_luz` o `duracion_meses`, los controles del `FormGroup` y los modelos TypeScript deben nombrarse exactamente igual.
2. **Aislamiento Smart vs Dumb:**
   * Los componentes de página (`paginas/`) y modales (`dialogos/`) son **Smart**: inyectan servicios, orquestan signals y gestionan rutas.
   * Los componentes incrustados (`componentes/`) y compartidos (`shared/componentes/`) son **Dumb**: reciben datos exclusivamente mediante `@Input()` (o `input()`) y emiten acciones al padre mediante `@Output()` (o `output()`).
3. **Manejo Estricto de Errores e Inmutabilidad:**
   * No usar `any` en observables ni respuestas de servicios.
   * Utilizar signals inmutables: actualizar colecciones mediante métodos `.set()` o `.update(val => [...val])`.
   * En formularios, deshabilitar el botón de submit mientras `estado() === 'cargando'` para evitar dobles envíos.
4. **Commits Atómicos y Secuenciales:**
   * Realizar commits atómicos por paso completado de acuerdo al roadmap:
     * `feat(core): configurar app.config, api.config y componentes shared`
     * `feat(layout): implementar main-layout, header, sidebar y routing base`
     * `feat(inquilinos): crear modelos b7 y servicio http`
     * `feat(inquilinos): implementar tabla paginada p1 y modal d1`
     * `feat(inquilinos): implementar vista detalle p2 y conectar flujo completo`
