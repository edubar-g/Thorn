---
name: "PersonalBank"
description: "Minimalismo financiero monocromático en blancos, grises hielo y negro tinta (sin azul cobalto) para personalbank-app (Web, PWA y Android Capacitor)."
---

# PersonalBank — Guía de Diseño (`design.md`)

Documento vivo con las reglas visuales, de layout, interacción y arquitectura UI que sigue `personalbank-app` (Web + PWA + Android Capacitor). Puedes editar cualquier sección y pedir que se apliquen los cambios.

---

## 1. Principios de diseño

1. **Minimalismo financiero monocromático**: lienzo limpio en gris hielo (`slate-50`), tarjetas en blanco puro (`white`) con bordes finos (`slate-200`) y acento principal exclusivamente en negro tinta (`slate-900`), inspirado en Trade Republic y Revolut, sin azul cobalto ni textos explicativos redundantes.
2. **Densidad útil sin desperdiciar pantalla**: ancho completo en escritorio (sin contenedores estrechos centrados) y aprovechamiento horizontal en móvil.
3. **Listas limpias por separadores**: en movimientos, últimos gastos, gastos recurrentes y plazos se usan filas limpias sobre tarjeta blanca con separadores `divide-y`, evitando cajas grises anidadas.
4. **Números siempre alineados**: todos los importes, porcentajes y fechas numéricas usan `tabular-nums`.
5. **Cero lógica de negocio en el frontend**: datos, cálculos de presupuestos, saldo restante, metas, plazos y cuotas de sincronización vienen del backend Spring Boot; el frontend solo guarda preferencias de presentación local (orden visual de tarjetas en `localStorage`, filtro rápido ingreso/gasto).
6. **Scroll limpio**: las barras de scroll están ocultas en todos los navegadores y en el WebView de Android manteniendo el desplazamiento normal.

---

## 2. Sistema visual (Tokens)

### Paleta de colores (Tailwind CSS v4)

| Rol | Clase Tailwind | Hex aprox. | Uso |
| --- | --- | --- | --- |
| Fondo base | `bg-slate-50` | `#f8fafc` | Fondo global de la app, login y áreas internas |
| Superficie principal (Card) | `bg-white` | `#ffffff` | Tarjetas contenedoras (KPIs, Presupuestos, Gráficos, Listados) |
| Superficie secundaria (Inner / Pills) | `bg-slate-100` | `#f1f5f9` | Fondos de iconos, pestaña activa en barra flotante, barras de progreso |
| Degradado sutil de cuentas / metas | `.account-card-sheen` | `#ffffff → #f1f5f9` | Tarjetas de bancos en Resumen y Cuentas, y tarjetas de Metas |
| Superficie flotante (Cristal esmerilado) | `bg-white/90` + `backdrop-blur-md` | `#ffffff` (90%) | Barra de navegación flotante, pill de mes y burbujas superiores en móvil |
| Borde estándar | `border-slate-200` | `#e2e8f0` | Contorno fino de tarjetas, grupos, separadores y hojas modales |
| Texto primario | `text-slate-900` / `text-slate-800` | `#0f172a` / `#1e293b` | Títulos, importes principales, nombres de cuentas y pestaña activa |
| Texto secundario | `text-slate-600` | `#475569` | Etiquetas de KPI, fechas, estados, IBAN enmascarado |
| Texto terciario | `text-slate-500` | `#64748b` | Metadatos menores e iconos de edición discretos |
| Acento principal / Primario fintech | `slate-900` / `slate-800` | `#0f172a` / `#1e293b` | Botones primarios, controles activos, progreso de plazos y énfasis neutro |
| Ingresos / Positivo | `emerald-700` / `emerald-600` | `#047857` / `#059669` | Ingresos, saldo positivo, arco saludable, cuota de syncs disponible |
| Gastos / Alerta crítica / Excedido | `rose-700` / `rose-600` | `#be123c` / `#e11d48` | Gastos, saldo negativo, presupuesto ≥ 100 %, cuota 0/4 |
| Advertencia | `amber-500` / `amber-700` | `#f59e0b` / `#b45309` | Presupuesto 80–99 %, Saldo restante ≤ 20 %, última sync disponible (`1/4`), consentimiento próximo a caducar |
| Neutro informativo | `sky-600` / `sky-700` | `#0284c7` / `#0369a1` | Reservado para estados informativos neutros |

```yaml
colors:
  background: "#f8fafc"
  on-background: "#0f172a"
  surface: "#ffffff"
  on-surface: "#0f172a"
  surface-secondary: "#f1f5f9"
  surface-elevated: "#e2e8f0"
  border: "#e2e8f0"
  border-editable: "#0f172a"
  text-primary: "#0f172a"
  text-light: "#1e293b"
  text-secondary: "#475569"
  text-tertiary: "#64748b"
  primary: "#0f172a"
  on-primary: "#ffffff"
  primary-light: "#1e293b"
  accent: "#0f172a"
  on-accent: "#ffffff"
  success: "#047857"
  on-success: "#ffffff"
  danger: "#be123c"
  on-danger: "#ffffff"
  danger-light: "#be123c"
  warning: "#f59e0b"
  on-warning: "#0f172a"
  warning-light: "#b45309"
  info: "#0284c7"
  on-info: "#131313"
  info-light: "#0369a1"
```

### Tipografía

- **Fuente**: `Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
- **Títulos de sección en Dashboard**: `text-base font-semibold text-slate-900` (en paneles laterales / móvil compacto: `text-sm font-semibold`).
- **Títulos de página (`Movimientos`, `Cuentas`)**: `text-2xl font-bold tracking-tight text-slate-900`.
- **Importes KPI**: `text-[10.5px] sm:text-xl font-bold tracking-tighter sm:tracking-tight tabular-nums`.
- **Cifras secundarias**: `text-xs` / `text-sm font-semibold tabular-nums`.

```yaml
typography:
  page-title:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.025em
  section-title:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  section-title-compact:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  kpi-value:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.025em
    fontFeature: "tnum"
  kpi-value-mobile:
    fontFamily: "Inter"
    fontSize: 10.5px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: -0.05em
    fontFeature: "tnum"
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  figure-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
    fontFeature: "tnum"
  label-xs:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
    fontFeature: "tnum"
  meta-xs:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

### Radios, bordes y sombras

- **Tarjetas exteriores (`Card`)**: `rounded-2xl border border-slate-200 bg-white`.
- **Mini-tarjetas interiores y botones**: `rounded-xl` (o `rounded-2xl` en `BudgetCard`).
- **Pills / badges**: `rounded-full` (estados de movimiento, cuota de syncs).
- **Modales**: renderizados siempre con `createPortal(..., document.body)`, fondo `bg-slate-900/40 backdrop-blur-sm`, contenedor `rounded-2xl border border-slate-200 bg-white shadow-xl`.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  lg: 8px
  xl: 12px
  2xl: 16px
  full: 9999px
```

### Iconografía y activos

- **Iconos UI**: `lucide-react` (trazo fino consistente, `h-3.5 w-3.5` a `h-5 w-5`).
- **Logos oficiales de bancos** (`public/banks/*.png`, empaquetados offline en web y APK):
  - `revolut.png` (Revolut)
  - `unicaja.png` (Unicaja)
  - Renderizados mediante `BankLogo` sobre caja blanca redondeada (`bg-white p-0.5 rounded-lg / rounded-xl border border-slate-200`) con fallback automático a flecha de gasto/ingreso para bancos sin `.png`.

---

## 3. Navegación y estructura del shell (`AppLayout`)

- **Escritorio (`>= md` / 768px)**:
  - Sidebar fija a la izquierda (`w-64`), fondo `bg-white`, borde derecho `border-slate-200`.
  - Cabecera con logo `PersonalBank`, 3 rutas principales (**Resumen**, **Movimientos**, **Cuentas**) y pie con usuario activo + botón cerrar sesión.
  - Área de contenido principal sin límite estrecho de ancho (`w-full px-3.5 sm:px-5 lg:px-6 py-4 sm:py-5`).
- **Móvil (`< md`)**:
  - **Sin cabecera fija de título** en Resumen (en Movimientos y Cuentas se usa cabecera limpia con título de página).
  - **Efecto de difuminado progresivo superior en 3 bandas** (`.blur-band-1/2/3`, sin `mask-image` para compatibilidad total en Android WebView): difumina progresivamente el contenido que pasa por detrás de la zona superior (`18px` → `9px` → `3.5px`).
  - **Dos burbujas flotantes arriba a la derecha** (`.frosted-bubble`, `36×36 px` en cristal esmerilado blanco `bg-white/86 backdrop-blur-md border border-slate-200 shadow-sm`, iconos en `text-slate-900`):
    1. **3 barras (Actividad diaria)**: abre a pantalla completa (`CornerExpandOverlay`) mostrando métricas no redundantes (**Media diaria**, **Día pico**, **Ritmo diario del mes**, **Principales gastos** y **Por categoría**).
    2. **Diana (Metas y recurrentes)**: abre a pantalla completa (`CornerExpandOverlay`) conteniendo **Metas**, **Gastos recurrentes** y **Plazos**, con hojas inferiores de creación dedicadas.
  - **Barra de navegación flotante estilo cristal esmerilado** (`.frosted-bar`): cápsula `240×56 px` en blanco translúcido (`bg-white/90 backdrop-blur-md border border-slate-200 shadow-lg`), texto e iconos inactivos en `text-slate-600`, pestaña activa marcada con píldora neutra y negro tinta (`bg-slate-100 text-slate-900`, sin azul cobalto).
  - Contenido principal con padding superior e inferior seguro para no solaparse con los controles flotantes.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 20px
  xl: 24px
  2xl: 32px
```

---

## 4. Diseño por pantalla

### 4.1 Login (`/login`)
- **Estilo**: limpio e inspirado en Trade Republic (`min-h-screen bg-slate-50`, `max-w-md mx-auto`).
- **Primer acceso**: formulario clásico de usuario + contraseña/PIN.
- **Accesos posteriores** (usuario recordado en el dispositivo):
  - Teclado numérico en pantalla (PIN) con indicadores de puntos en el centro.
  - Desbloqueo automático por **huella / biometría nativa** en Android (`@capgo/capacitor-native-biometric`) con botón manual de huella y enlace para cambiar a contraseña/usuario.
  - En Android nativo el token vive en `sessionStorage` para solicitar PIN/huella al reabrir la app.

### 4.2 Resumen (`/`)

#### Cabecera
- Sin título ni subtítulo explicativo.
- **Móvil**: pill flotante centrada arriba en la misma fila que las dos burbujas superiores derechas con acabado de cristal esmerilado blanco (`.frosted-bubble`, formato `‹ MM/AA ›`, p. ej. `12/26`, texto `text-slate-900`, sin punto azul cobalto).
- **Escritorio**: selector de mes completo (`Diciembre de 2026` + botón `Actual` si cambias de mes) junto a las burbujas alineado arriba a la derecha.
- **Sin botón de sincronizar** en Resumen (tanto en escritorio como en móvil).
- **Pull-to-refresh (móvil)**: deslizar hacia abajo recarga los datos desde el backend Spring Boot (instantáneo, sin consumir cuota Open Banking).

#### Layout y orden de bloques
- **Escritorio (`xl`: 3 columnas `260px | minmax(0,1fr) | 260px`)**:
  - **Columna izquierda (`sticky top-5`)**: **Metas**.
  - **Columna central**:
    1. **Hero Saldo restante** con arco de estado minimalista + **3 KPIs** en fila (`Ingresos`, `Gastos`, `Balance`).
    2. **Cuentas** (encapsuladas en `Card` sin título, tarjetas con `.account-card-sheen`, sin IBAN, clicables a sus movimientos, reordenables).
    3. **Presupuestos** (encapsulados en `Card` sin título, anillo de progreso, tarjeta punteada `+ Nuevo presupuesto` al final, reordenables).
    4. **Últimos gastos** (encapsulados en `Card` sin título, últimos **3** gastos del mes en filas limpias separadas por `divide-y`, selector de categoría ligero inline y enlace `Ver todos` al pie).
  - **Columna derecha (`sticky top-5`)**: **Gastos recurrentes** y **Plazos** (con total equivalente mensual).
- **Móvil (`< xl`: 1 columna)**:
  1. **Hero Saldo restante**: cifra abierta centrada (`text-4xl font-bold tabular-nums`) enmarcada por un arco semicircular minimalista de estado (saludable en verde, ≤ 20 % en ámbar, excedido en carmesí; sin marcador de día actual) y halo ambiental sutil; editable al pulsar.
  2. **3 KPIs**: `Ingresos`, `Gastos` y `Balance` en una fila horizontal (`grid-cols-3`).
  3. **Cuentas**: encapsuladas en `Card` sin título, hasta 3 columnas con `.account-card-sheen`, nombres con salto de línea sin puntos suspensivos y sin IBAN.
  4. **Presupuestos**: encapsulados en `Card` sin título en rejilla de 2 columnas (`grid-cols-2`) con anillo de progreso y tarjeta punteada `+ Nuevo presupuesto` a todo lo ancho.
  5. **Últimos gastos**: lista limpia de 3 movimientos separados por `divide-y` (sin cajas grises anidadas), con icono/logo de banco, fecha, categoría inline y enlace `Ver todos`.

### 4.3 Movimientos (`/transactions`)
- Cabecera limpia solo con `Movimientos` + contador de resultados (sin subtítulo explicativo).
- **Buscador + filtros colapsables**: barra de búsqueda pill (`Buscar`) con icono de filtros (`ListFilter`) a la derecha (badge contador en negro tinta `bg-slate-900 text-white` si hay filtros activos). Los filtros avanzados (dirección y cuenta) permanecen ocultos hasta pulsar el icono.
- **Listado agrupado por día**: cada día muestra cabecera fuera de la tarjeta con la fecha (`15 dic`, `14 dic`, ...) a la izquierda y el balance neto del día a la derecha, seguido de una `Card` blanca con filas limpias separadas por `divide-y` (sin cajas grises anidadas), logo/icono del banco, concepto, cuenta, selector de categoría ligero inline (**solo en gastos**, nunca en ingresos, abriendo hoja inferior al pulsar) e importe.
- **Modal de detalle**: muestra importe, tipo (`DBIT`/`CRDT`), cuenta, estado, fechas, saldo tras operación, referencia y concepto bancario completo.
- Paginación progresiva (*Cargar más movimientos*) mediante `continuationKey`.

### 4.4 Cuentas (`/accounts`)
- **Cabecera**: título `Cuentas` a la izquierda y dos píldoras a la derecha: botón global **Sincronizar** (único para todos los bancos) y botón primario **+ Conectar** en negro tinta.
- **Hero Patrimonio total**: cifra abierta y centrada (`text-4xl font-bold tabular-nums`) directamente sobre el lienzo con halo ambiental sutil y generoso aire vertical, acompañada debajo por el resumen global (`3 cuentas conectadas · 3/4 syncs hoy · Reinicio 21h 15m`).
- **Lista de cuentas apiladas a todo lo ancho**: una tarjeta por cuenta con `.account-card-sheen`, avatar de banco, nombre editable inline (`pencil`), IBAN enmascarado, acceso directo a movimientos (`chevron-right` arriba a la derecha), saldo principal (`tabular-nums`) y línea discreta `Disponible · Hasta <fecha>` (sin contadores de sincronización ni botones repetidos por cuenta).

### 4.5 Burbujas superiores y hojas de creación (Móvil)
- **Actividad diaria** (burbuja 3 barras): cabecera con selector de mes `‹ MM/AA ›` y botón circular `✕`; reemplaza métricas redundantes por **Media diaria** (con comparativa vs mes anterior), **Día pico**, gráfico **Ritmo diario del mes**, **Principales gastos** (Top 3) y **Por categoría**.
- **Metas y recurrentes** (burbuja Diana): cabecera limpia con `✕` y tres bloques ordenados:
  1. **Metas**: tarjetas con `.account-card-sheen`, icono Lucide, cuenta vinculada opcional, anillo de progreso y botón `+ Nueva meta`.
  2. **Gastos recurrentes**: lista `divide-y` sobre tarjeta blanca con total mensual en cabecera y botón `+ Nuevo gasto recurrente`.
  3. **Plazos**: lista `divide-y` sobre tarjeta blanca con total mensual en cabecera, cuota actual (`Cuota X de Y`), importe restante, barra de progreso en negro tinta y botón `+ Nuevo plazo`.
- **Hojas inferiores de creación** (`rounded-t-3xl`, fondo atenuado detrás, tirador superior, selector de 6 iconos Lucide, fila numérica doble y CTA en negro tinta):
  - **Nueva meta**: icono, nombre, objetivo, ahorrado inicial, cuenta vinculada (opcional) y fecha objetivo (opcional).
  - **Nuevo gasto recurrente**: formulario compacto con icono, concepto, importe y día de cobro (sin frecuencia ni cuenta de cargo).
  - **Nuevo plazo**: icono, concepto, importe total, nº de cuotas, cuotas pagadas, día de cobro y resumen en vivo de **Cuota mensual estimada**.

---

## 5. Patrones de interacción

- **Reordenación de tarjetas (drag & drop)** en **Cuentas**, **Presupuestos**, **Metas** y **Gastos recurrentes**:
  - Implementado con `@dnd-kit/core` + `@dnd-kit/sortable`.
  - **Escritorio**: arrastrar `> 6 px` con ratón.
  - **Móvil**: pulsación larga (`220 ms`, tolerancia `6 px`) para no interferir con scroll ni *pull-to-refresh*.
  - Feedback visual al arrastrar: `scale-[1.02]`, `opacity-85`, `ring-2 ring-slate-900/20`, `shadow-xl`.
  - Persistencia local en `localStorage` (`personalbank:order:<sección>`).
- **Edición rápida**:
  - `Saldo restante`, `Presupuestos`, `Metas`, `Gastos recurrentes` y `Plazos` se editan pulsando directamente la tarjeta (modal / hoja inferior).
  - Nombre de cuenta (`displayName`) se edita inline en `/accounts` (`Enter` guarda, `Esc` cancela).
- **Estados de carga y error**:
  - Skeletons (`SkeletonRows`), estados vacíos (`EmptyState`) y banners de error (`ErrorBanner`) mostrando el mensaje legible extraído del `ProblemDetail` (RFC 9457) del backend.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  drag-lift:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

---

## 6. Breakpoints de referencia

| Breakpoint | Ancho | Uso principal |
| --- | --- | --- |
| base | `< 640px` | Móvil: Hero abierto de Saldo restante / Patrimonio total, 3 KPIs en fila, Cuentas máx. 3/fila en Resumen (apiladas en Cuentas), Presupuestos en 2 cols, listas limpias con `divide-y` y barra flotante |
| `sm` | `>= 640px` | Etiquetas completas, padding amplio, selector de mes completo |
| `md` | `>= 768px` | Transición de barra flotante móvil a sidebar fija izquierda + listado agrupado por día en Movimientos |
| `lg` | `>= 1024px` | KPIs en fila amplia, Cuentas conectadas en 2 cols |
| `xl` | `>= 1280px` | Layout de 3 columnas en Resumen (`Metas` \| centro \| `Gastos recurrentes` y `Plazos`) |
| `2xl` | `>= 1536px` | Presupuestos hasta 6 columnas |

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
