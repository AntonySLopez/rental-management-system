# Bitácora de Conceptos Nuevos, Patrones y Buenas Prácticas

Este documento registra los conceptos modernos de Angular, patrones arquitectónicos y buenas prácticas adoptados en el proyecto. Servirá como guía de estudio y referencia continua durante la implementación. Cada vez que apliquemos uno de estos puntos en el código, se hará referencia explícita a esta bitácora.

---

## Índice de Conceptos
1. [Patrón de 4 Estados de Vista Reactiva (Signals)](#1-patrón-de-4-estados-de-vista-reactiva-signals)
2. [Centralización de Rutas HTTP (`api.config.ts`)](#2-centralización-de-rutas-http-apiconfigts)
3. [Carga Asíncrona de Animaciones (`provideAnimationsAsync`)](#3-carga-asíncrona-de-animaciones-provideanimationsasync)
4. [Vinculación Directa de Parámetros de Ruta (`withComponentInputBinding`)](#4-vinculación-directa-de-parámetros-de-ruta-withcomponentinputbinding)
5. [Manejo de Peticiones Concurrentes y Condición de Carrera (`switchMap` vs Signals)](#5-manejo-de-peticiones-concurrentes-y-condición-de-carrera-switchmap-vs-signals)
6. [Buenas Prácticas de Data Binding: ¿Pasar un ID o el Objeto Completo?](#6-buenas-prácticas-de-data-binding-pasar-un-id-o-el-objeto-completo)
7. [El Rol de `app.config.ts` y los Servicios Singleton (Root Injector)](#7-el-rol-de-appconfigts-y-los-servicios-singleton-root-injector)
8. [Criterio y Arquitectura: Smart Components vs Dumb Components](#8-criterio-y-arquitectura-smart-components-vs-dumb-components)
9. [Diferencia Conceptual: ¿Qué es "Standalone" vs "Singleton"?](#9-diferencia-conceptual-qué-es-standalone-vs-singleton)
10. [Tipado en TypeScript: `Array<T>` vs `T[]` y Tipos en Línea (*Inline Types*)](#10-tipado-en-typescript-arrayt-vs-t-y-tipos-en-línea-inline-types)
11. [Entradas y Salidas Modernas: `input()` y `output()` en lugar de decoradores clásicos](#11-entradas-y-salidas-modernas-input-y-output-en-lugar-de-decoradores-clásicos)
12. [Proyección de Contenido (`<ng-content>`)](#12-proyección-de-contenido-ng-content)
13. [Patrón *Layout Shell*, `<router-outlet>` Anidado y `routerLink`](#13-patrón-layout-shell-router-outlet-anidado-y-routerlink)
14. [*Lazy Loading* de Rutas (`loadChildren` y `loadComponent`)](#14-lazy-loading-de-rutas-loadchildren-y-loadcomponent)

---

### 1. Patrón de 4 Estados de Vista Reactiva (Signals)
* **Problema que resuelve:** Antiguamente se usaban múltiples booleanos (`isLoading`, `hasError`, `isEmpty`). Esto provocaba estados inconsistentes (ejemplo: spinner visible al mismo tiempo que el mensaje de error).
* **Solución moderna:** Un único `signal<'cargando' | 'con-datos' | 'vacio' | 'error'>('cargando')`.
* **Beneficio:** 
  * La interfaz es determinista (un único estado posible a la vez).
  * El template HTML usa un `@switch (estado())` limpio, eliminando condiciones complejas en directivas.
* **Dónde se aplica:** En los componentes de página (*Smart Components*) que consultan datos al backend (ej. `inquilinos-lista.component.ts`).

---

### 2. Centralización de Rutas HTTP (`api.config.ts`)
* **Problema que resuelve:** Endpoints escritos como texto quemado (*magic strings*) dispersos en decenas de servicios (`/inquilinos`, `/locales/:id`). Si el backend cambia un endpoint, hay que buscar y reemplazar en múltiples archivos con riesgo de error.
* **Solución moderna:** Un objeto constante que agrupa y tipa todas las rutas y constructores de URLs de la API.
* **Beneficio:**
  * Un único punto de verdad para toda la comunicación con el backend.
  * Autocompletado y tipado estricto en el editor.
  * Desacopla la lógica de red de las rutas físicas del backend.
* **Dónde se aplica:** `src/app/core/config/api.config.ts` consumido por todos los servicios de `features/`.

---

### 3. Carga Asíncrona de Animaciones (`provideAnimationsAsync`)
* **Problema que resuelve:** `provideAnimations()` clásico empaqueta el motor completo de animaciones en el `main.js` inicial, aumentando el peso de descarga inicial de la web.
* **Solución moderna:** `provideAnimationsAsync()` difiere la carga del módulo de animaciones hasta que un componente que las requiera (como un modal o un menú desplegable de Material) se renderice en pantalla.
* **Beneficio:**
  * Menor tamaño de descarga inicial (Initial Bundle Size).
  * Carga inicial de la aplicación más rápida (Mejora métricas de Core Web Vitals).
* **Dónde se aplica:** En `src/app/app.config.ts`.

---

### 4. Vinculación Directa de Parámetros de Ruta (`withComponentInputBinding`)
* **Problema que resuelve:** La lectura tradicional de parámetros de ruta (`/inquilinos/:id`) o query params (`?pagina=1`) requería inyectar `ActivatedRoute`, suscribirse a `paramMap.subscribe(...)`, guardar la suscripción y destruirla manualmente en `ngOnDestroy` para evitar fugas de memoria (*memory leaks*).
* **Solución moderna:** El enrutador inyecta los parámetros de la URL directamente en los `input()` del componente.
* **Beneficio:**
  * **Cero Boilerplate:** Se elimina toda la gestión de suscripciones y desuscripciones.
  * **Reutilización y Pruebas Unitarias:** El componente no depende del servicio de rutas; puede usarse como componente hijo pasándole un `[id]="..."` o probarse en tests unitarios sin simular (*mockear*) el Router.
  * **Reactividad Nativa:** Se integra de forma natural con los Signals modernos de Angular (`readonly id = input.required<string>();`).
* **Dónde se aplica:** En `src/app/app.config.ts` dentro de `provideRouter(routes, withComponentInputBinding())`.

---

### 5. Manejo de Peticiones Concurrentes y Condición de Carrera (`switchMap` vs Signals)
* **Problema que resuelve:** Cuando el usuario hace clic rápido en 3 filtros consecutivos (Petición A, B y C), la petición A podría tardar 2 segundos y la C tardar 300ms. Si A responde al final, sobreescribe los datos más recientes de C (Condición de Carrera / *Race Condition*).
* **Solución moderna:**
  * En RxJS: `switchMap` cancela automáticamente la petición anterior si entra una nueva.
  * En Angular Signals moderno: Se combinan `effect()` o recursos reactivos (`httpResource` / `rxResource`) que descartan respuestas desactualizadas de forma automática.
* **Beneficio:** Los datos mostrados en pantalla siempre corresponden exactamente a la última acción solicitada por el usuario.
* **Dónde se aplica:** En los servicios y controladores de búsqueda/filtrado y paginación.

---

### 6. Buenas Prácticas de Data Binding: ¿Pasar un ID o el Objeto Completo?
* **El dilema:** Al conectar un componente padre con un hijo mediante Property Binding `[propiedad]="valor"`, surge la duda: ¿debo pasar solo el identificador primario (`[id]="item.id"`) o todo el objeto (`[inquilino]="item"`)?
* **Regla de oro de arquitectura (Componentes Inteligentes vs Tontos):**
  1. **Componente Presentacional o "Tonto" (*Dumb Component*):**
     * **Qué recibe:** El objeto completo ya listo para pintar (`[inquilino]="item"` o `[datos]="lista"`).
     * **Por qué:** No hace llamadas HTTP. Solo recibe datos, los renderiza y emite eventos (`@Output()` / `output()`). Ejemplo: `tabla-paginada.component.ts`.
  2. **Componente de Pantalla o "Inteligente" (*Smart Component*):**
     * **Qué recibe:** Solo el identificador mínimo necesario (`[id]="item.id"` o mediante la URL `:id`).
     * **Por qué:** Si pasas un objeto completo desde una lista a una pantalla de detalle, ese objeto podría estar desactualizado, incompleto o mutilado (las listas suelen traer menos columnas que la ficha completa). Al recibir solo el `id`, el componente de detalle consulta al backend los datos frescos y completos con garantía de integridad.
* **Beneficio:** 
  * Desacoplamiento total: el componente no depende del formato de datos del padre.
  * Información siempre fresca e íntegra desde la base de datos.
* **Dónde se aplica:** Páginas de detalle (como `InquilinosDetalleComponent`) vs componentes reutilizables de UI (como `TablaPaginadaComponent`).

---

### 7. El Rol de `app.config.ts` y los Servicios Singleton (Root Injector)
* **¿Qué es `app.config.ts`?:** En las versiones antiguas de Angular con módulos, existía el `AppModule` con su sección `providers: [...]`. Con la llegada de los componentes independientes (*Standalone Components*), Angular eliminó los módulos y creó `app.config.ts`.
* **¿Es aquí donde se ejecutan los Singletons?:** **Sí, exactamente.**  
  `app.config.ts` representa el **Inyector Raíz (*Root Injector*)** de toda la aplicación. Cualquier servicio, interceptor o configuración declarada en su arreglo `providers: []` existe como una **instancia única compartida** (Singleton) para toda la vida útil de la aplicación web (ej. `HttpClient`, `Router`, sesión del usuario, etc.).
* **Beneficio:**
  * Centraliza en un único archivo ligero todas las dependencias globales.
  * Elimina la necesidad de crear y mantener archivos de módulos pesados (`app.module.ts`).
* **Dónde se aplica:** `src/app/app.config.ts`.

---

### 8. Criterio y Arquitectura: Smart Components vs Dumb Components
* **¿Qué es un Smart Component (Componente Inteligente o Contenedor)?:**
  * **Responsabilidades:**
    * Conoce el enrutador y la URL (`route`, `router`).
    * Inyecta servicios de negocio (`InquilinosService`, `AuthService`).
    * Maneja el estado global/local (`signal<'cargando' | 'con-datos' | ...>`).
    * Hace llamadas HTTP o reacciona a eventos de guardado.
  * **Cuándo crearlo:** Cada vez que representas una **Página o Pantalla completa** (las `P#` de F8 como `InquilinosListaComponent`) o un **Modal con lógica de negocio directa** (los `D#` como `FormularioInquilinoDialog`).
* **¿Qué es un Dumb Component (Componente Tonto o Presentacional)?:**
  * **Responsabilidades:**
    * **No inyecta servicios de negocio** ni hace peticiones HTTP.
    * Su mundo se limita a sus `@Input() / input()` (lo que le dan para mostrar) y sus `@Output() / output()` (los eventos de clic o cambio que emite hacia arriba).
    * Es 100% reutilizable en cualquier pantalla.
  * **Cuándo crearlo:** Componentes visuales genéricos como `tabla-paginada`, `cargando-spinner`, `estado-vacio`, o tarjetas de resumen reutilizables.
* **Beneficio:** Separación limpia de responsabilidades. Si cambia la API, solo tocas los Smart Components o sus servicios; tus componentes visuales (Dumb) no se rompen ni se enteran.

---

### 9. Diferencia Conceptual: ¿Qué es "Standalone" vs "Singleton"?
* **Singleton (Patrón de Instancia):**  
  Se refiere a **cuántas copias de un objeto existen en memoria**. Un servicio Singleton existe una sola vez para toda la aplicación (como `HttpClient` o un servicio de sesión).
* **Standalone (Independencia de Módulos):**  
  Se refiere a **cómo se compilan y cargan los componentes en Angular**.
  * *Enfoque antiguo (NgModule):* Cada componente estaba obligado a pertenecer a un archivo `*.module.ts` (`declarations: [...]`).
  * *Enfoque moderno (Standalone):* Un componente es **autosuficiente**. No necesita ningún archivo de módulo. Si necesita un botón o un formulario, lo importa directamente en su propio decorador (`imports: [ReactiveFormsModule, MatButtonModule]`).
* **Relación:** En una arquitectura Standalone, ya no existe `AppModule` para declarar Singletons; por eso se usa el archivo `app.config.ts` como punto de inyección raíz.

---

### 10. Tipado en TypeScript: `Array<T>` vs `T[]` y Tipos en Línea (*Inline Types*)
* **`Array<T>` vs `T[]`:** Son dos formas 100% idénticas de escribir listas en TypeScript. `string[]` es la forma corta y habitual; `Array<string>` es la forma genérica explícita.
* **Tipos de Objeto en Línea (*Inline Types*):** Escribir `errors?: { path: string[]; message: string }[]` directamente dentro de una interfaz sin crear un `interface SubError` aparte. Se usa por comodidad en tipos pequeños de un solo uso.
* **Dónde se aplica:** En `src/app/shared/modelos/api-error.model.ts`.

---

### 11. Entradas y Salidas Modernas: `input()` y `output()` en lugar de decoradores clásicos
* **Antes:** Se usaban decoradores pesados: `@Input() titulo: string = '';` y `@Output() clickBoton = new EventEmitter<void>();`.
* **Ahora:** Angular introdujo funciones reactivas nativas:
  * `readonly titulo = input<string>('Valor por defecto');` (devuelve un Signal de solo lectura).
  * `readonly id = input.required<string>();` (falla en compilación si el padre no lo pasa).
  * `readonly accion = output<void>();` (reemplaza a `EventEmitter`, más ligero y sin suscripciones RxJS innecesarias).
* **Beneficio:** Menos código, mejor tipado, reactividad inmediata con Signals.
* **Dónde se aplica:** En todos los componentes Dumb de `src/app/shared/componentes/` (`cargando-spinner`, `estado-vacio`, `tabla-paginada`).

---

### 12. Proyección de Contenido (`<ng-content>`)
* **Qué es:** Es el equivalente en Angular a los "slots" o a poner contenido dentro de las etiquetas de un componente (como el `children` de React).
* **Cómo funciona en `tabla-paginada`:**
  * El componente `app-tabla-paginada` pone `<ng-content select="table"></ng-content>` y abajo el paginador `<mat-paginator>`.
  * La página que lo usa escribe:
    ```html
    <app-tabla-paginada [total]="total()" (cambioPagina)="cambiar($event)">
      <table mat-table ...>
        <!-- columnas de la tabla -->
      </table>
    </app-tabla-paginada>
    ```
* **Beneficio:** El contenedor se encarga del diseño, scroll horizontal y paginación; la página decide qué columnas pintar en la tabla sin duplicar la lógica del paginador.
* **Dónde se aplica:** `src/app/shared/componentes/tabla-paginada/tabla-paginada.component.ts`.

---

### 13. Patrón *Layout Shell*, `<router-outlet>` Anidado y `routerLink`
* **Problema que resuelve:** Repetir el menú lateral y la cabecera en cada pantalla de la aplicación obliga a duplicar código y hace que el menú parpadee o se destruya al navegar. Además, pantallas como `/login` no deben mostrar el menú interno.
* **Solución moderna:**
  * **Layout Shell (`MainLayoutComponent`):** Un componente contenedor que ensambla las piezas fijas (`app-sidebar`, `app-header`, `app-breadcrumbs`) y deja un `<router-outlet>` interno para las páginas hijas.
  * **`<router-outlet>` (2 niveles):** El `<router-outlet>` raíz en `app.html` alterna entre `/login` (pantalla limpia) y `MainLayoutComponent`; el `<router-outlet>` interno de `MainLayoutComponent` cambia solo el contenido central sin recargar el marco.
  * **`routerLink` / `routerLinkActive`:** Directivas en enlaces del `sidebar` o `breadcrumbs` para navegar por SPA (sin recargar la página) y resaltar la ruta activa automáticamente.
* **Dónde se aplica:** `src/app/layout/main-layout/main-layout.component.ts`, `sidebar/`, `header/`, `breadcrumbs/` y `src/app/app.routes.ts`.

---

### 14. *Lazy Loading* de Rutas (`loadChildren` y `loadComponent`)
* **Problema que resuelve:** Si `app.routes.ts` importa directamente todos los componentes de todos los módulos, el navegador descarga toda la aplicación en la primera carga aunque el usuario solo entre al Login o al Dashboard.
* **Solución moderna:** Cargar módulos bajo demanda con funciones flecha e `import(...)` dinámico:
  * `loadChildren`: carga un archivo `[feature].routes.ts` completo cuando el usuario entra al prefijo de esa feature (ej. `/inquilinos`).
  * `loadComponent`: carga un único componente independiente bajo demanda (ej. `/login`).
* **Beneficio:** Reduce el tamaño del bundle inicial (*Initial Bundle Size*) y acelera el arranque de la aplicación.
* **Dónde se aplica:** `src/app/app.routes.ts`.



