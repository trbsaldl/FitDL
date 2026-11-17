# PUNTAJE.md · Auditoría de FitDL

Fecha: 6 de noviembre de 2026 · Versión inicial: 3.27.0 (commit `52e7451`) · Versión final: 3.28.0 · Copia de seguridad previa a cualquier cambio: `/home/claude/backup/fitdl-original`. No se ha borrado ningún archivo; los únicos movimientos son 11 archivos de pruebas renombrados con `git mv`.

## 1. Inventario

El repositorio contiene **una sola app**: FitDL, una PWA de calorías, macros, Coach y gym (HTML + JS sin framework, Tailwind precompilado, service worker, datos en `localStorage`). Se ejecuta con `npm start` (puerto 8766) y se publica en GitHub Pages. Si tus otras apps están en otros repositorios, no entran en este puntaje.

## 2. Puntaje inicial frente a final

Puntaje general (media de las apps, aquí una sola): **73 → 83,5 / 100**. No se ha alcanzado el 90 % en todos los criterios; el detalle está abajo.

| Criterio | Máx. | Inicial | Final | % final | Meta 90 % (= mín.) |
|---|---|---|---|---|---|
| Funcionalidad y corrección | 20 | 16 | **18** | 90 % | 18 · alcanzada |
| Fiabilidad | 15 | 12 | **14** | 93 % | 13,5 · alcanzada |
| Seguridad | 15 | 10 | **11** | 73 % | 13,5 · **no alcanzada** |
| Mantenibilidad | 15 | 10 | **13** | 87 % | 13,5 · **no alcanzada** |
| Rendimiento | 10 | 6 | **6** | 60 % | 9 · **no alcanzada, no verificable** |
| Usabilidad y accesibilidad | 10 | 8 | **8** | 80 % | 9 · **no alcanzada** |
| Pruebas | 10 | 7 | **9** | 90 % | 9 · alcanzada |
| Documentación | 5 | 4 | **4,5** | 90 % | 4,5 · alcanzada |
| **Total** | **100** | **73** | **83,5** | | |

## 3. Evidencia de la nota final

**Funcionalidad (18).** `node --test`: 91 de 91 pruebas pasan. Cobertura de idioma 100 %. En Chromium (móvil 390 px y escritorio 1280 px), clic real en las 6 pestañas sin errores de consola ni peticiones caídas. La base de marcas (más de 4.000 alimentos en total) carga después del primer dibujado, y con el service worker activo la app abre **sin conexión**; ambas cosas comprobadas por `tests/humo.test.js`, y la prueba de conexión falla si se quita el service worker (comprobación negativa hecha). Corregido: 4.177 archivos apuntaban a la dirección antigua. **No verificable aquí:** escáner de códigos de barras, voz, cámara, PDF, pago PRO y que el sitio publicado responda en la nueva dirección.

**Fiabilidad (14).** Nuevas pruebas en navegador: la app abre sin errores cuando `localStorage` lanza excepciones (modo privado estricto o disco lleno) y abre sin conexión. Se mantienen las copias automáticas, la copia de rescate de perfiles y el registro local de errores de `js/core.js`. Resta: no he probado red lenta ni la actualización del service worker entre versiones.

**Seguridad (11).** Cambio: `script-src 'self'` en lugar de `'self' 'unsafe-inline'`, con `script-src-attr 'unsafe-inline'` solo para los `onclick`. Un `<script>` inyectado ya no se ejecuta; una prueba confirma que los `onclick` siguen funcionando y fallan si se bloquean. Sigue sin cambios: unos 300 manejadores en línea (64 en `index.html`, 199 `onclick` generados en `js/`), `style-src 'unsafe-inline'`, y PRO y la prueba de 7 días guardados en el dispositivo (los puede saltar quien sepa; lo dice `plans.js`). `security.txt` corregido a la dirección nueva. **No verificable aquí:** `npm audit`, osv-scanner, gitleaks, semgrep (sin red). Búsqueda manual de patrones de secretos en los cambios: nada.

**Mantenibilidad (13).** ESLint configurado (`eslint.config.js`, `npm run lint`) y en cero avisos tras eliminar código muerto real (`FNAME` en `calc.js`, variables sin uso en `diary.js`, `setupDay` en 3 pruebas, `ES` en `i18n-check.js`). Pruebas renombradas por tema (`idioma`, `coach-memoria`, `lector-codigos-barras`…). Marca «nutriDL» sustituida en comentarios, textos públicos y documentación. Resta: todo sigue en el ámbito global con `onclick` en línea, y `tools/marcas/` conserva scripts casi duplicados (`off_fetch.js` a `off_fetch9.js`) que no he tocado sin tu permiso.

**Rendimiento (6).** No he podido ejecutar Lighthouse aquí, así que no cambio la nota. Se mantiene la medición documentada del 28-10 (móvil publicado 84, LCP 4,0 s) con descuento. Subirla exige tu decisión sobre `font-display: optional` y medirlo con Lighthouse.

**Usabilidad y accesibilidad (8).** Medido y ahora comprobado en cada ejecución: 0 controles sin nombre accesible, un `h1`, `lang` definido y sin scroll horizontal en 390 px. Sin cambios en la interfaz. **No verificable:** contraste real y lectores de pantalla.

**Pruebas (9).** 91 pruebas (88 anteriores + 3 en navegador real). ESLint y Playwright se ejecutan en el flujo de GitHub (`.github/workflows/test.yml`; no he podido probar ese flujo desde aquí). Resta: no hay medición de cobertura.

**Documentación (4,5).** README con lint, prueba de navegador y la nota sobre las claves `nutridl_*`; `ESTADO.md`, `SEGURIDAD-Y-PUBLICACION.md`, `PLAY-STORE.md` y `LICENSE` con la dirección nueva; entrada 3.28.0 en `CHANGELOG.md`. Resta: la tabla de la sección 1 de `ESTADO.md` conserva cifras antiguas.

## 4. Por qué no se llega al 90 % en todo y qué haría falta

| Criterio | Qué falta | Por qué no lo hice o no puedo | Alternativa propuesta |
|---|---|---|---|
| Seguridad (11 → 13,5) | Sustituir ~300 `onclick` por escuchadores y quitar `script-src-attr 'unsafe-inline'`; validar PRO en servidor; auditorías de dependencias | Los `onclick` generados llevan argumentos dinámicos; reescribirlos sin pruebas de cada flujo arriesga romper la app. PRO en servidor necesita cuentas y backend. Las auditorías necesitan red | Hacerlo por pestañas, una por versión, con una prueba de clic por flujo; ejecutar `npm audit`, osv-scanner y gitleaks en tu portátil o con Claude Code |
| Mantenibilidad (13 → 13,5) | Consolidar `tools/marcas/off_fetch*.js` | Pediste no borrar sin avisar | Dime si los fusiono en un solo script con parámetro de versión |
| Rendimiento (6 → 9) | Bajar LCP y subir Lighthouse móvil | Sin Lighthouse no se puede medir | Medirlo tú o desde Claude Code; decidir sobre `font-display: optional` (+1 a +2 según tu propia medición) |
| Usabilidad (8 → 9) | Comprobar contraste y lectores de pantalla | No verificable aquí | Pasar axe o Lighthouse accesibilidad en tu equipo |

## 5. Cambios realizados

| # | Cambio | Archivos |
|---|---|---|
| 1 | Dirección única `trbsaldl.github.io/FitDL/`; páginas SEO regeneradas (`npm run seo`); marca visible «FitDL» | `tools/seo/paginas.js`, `sitemap.xml`, 4.163 `alimentos/*.html`, `terminos.html`, `terms.html`, `.well-known/security.txt`, `LICENSE`, `docs/*.md`, `.claude/product-marketing.md` |
| 2 | ESLint, scripts `lint` y `check`, código muerto eliminado | `eslint.config.js` (nuevo), `package.json`, `js/calc.js`, `js/diary.js`, `tools/build-icons.js`, `tools/i18n-check.js`, `tools/serve.js` |
| 3 | Pruebas en navegador (pestañas con clic, accesibilidad, almacenamiento bloqueado, carga de marcas, sin conexión) y pruebas renombradas por tema | `tests/humo.test.js` (nuevo), 11 archivos de `tests/` renombrados, `tests/coach-memoria`, `tests/momentos-de-hoy`, `tests/ejercicios-propios-y-alimentos-colombianos` (línea sin uso) |
| 4 | Integración continua con lint y navegador | `.github/workflows/test.yml` |
| 5 | CSP: `script-src 'self'` + `script-src-attr 'unsafe-inline'` | `index.html` (línea 16) |
| 6 | Marca «nutriDL» → «FitDL» en comentarios y textos públicos (se conservan `nutridl_*` y la sal PRO) | `js/*.js` (comentarios), `css/app.css`, `tools/tailwind.config.js`, `docs/*.md` |
| 7 | Versión 3.28.0, `sw.js` regenerado con `tools/build-sw.js`, README, ESTADO y CHANGELOG | `js/core.js`, `package.json`, `package-lock.json`, `sw.js`, `index.html` (marcas `?v=`), `README.md`, `docs/ESTADO.md`, `CHANGELOG.md` |

## 6. Qué queda pendiente

- Ejecutar Lighthouse, `npm audit`, osv-scanner, gitleaks y semgrep fuera de este entorno y anotar las cifras.
- Comprobar que la dirección nueva responde y que el flujo de GitHub pasa con ESLint y Playwright.
- `npm run build` no se pudo ejecutar completo (faltan dependencias sin red): se regeneró solo `sw.js`. Antes de publicar, ejecútalo en tu equipo.
- Decisiones tuyas: fusionar scripts de `tools/marcas/`, `font-display: optional`, y si seguimos con la retirada de los `onclick`.

---

# Auditoría del 17 de noviembre de 2026 (3.32.0 → 3.32.1)

Medido de verdad, no supuesto: Lighthouse sobre la web publicada (móvil y escritorio), gitleaks, npm audit, semgrep, 104 pruebas, ESLint, i18n y un recorrido por las 6 pestañas, el Coach (chat, menú, compra) y el menú de perfil a 375 px con un perfil con datos, midiendo nombres accesibles, etiquetas, tamaño de botones, contraste y desbordes. **No verificado:** osv-scanner (Windows lo bloquea en este PC) y lector de pantalla real.

| Apartado | Nota | Problemas | Qué cambiar | Prioridad | Potencial |
|---|---|---|---|---|---|
| Diseño visual | 8,5 | Paleta cálida coherente, buena jerarquía; desplegable de actividad corta el texto en móvil | Etiquetas de actividad más cortas | Baja | 9 |
| UX | 8 | Flujos diarios arreglados en 3.32; el menú siempre es «para hoy» aunque se cree de noche; «tinto» = vino o café según país | Menú «para mañana» por la noche | Media | 8,5 |
| UI | 8,5 | Botones coherentes; 2 botones < 24 px (arreglados) | — | Hecho | 9 |
| Navegación | 9 | 6 pestañas claras abajo en móvil, arriba en escritorio | — | — | 9 |
| Organización | 8 | «Mi plan» y la portada son largos | Plegar secciones avanzadas de Mi plan | Baja | 8,5 |
| Funcionalidades | 9 | Muy completa y gratis en lo básico; sin cardio ni agua | Agua y cardio (ya propuestos) | Media | 9,5 |
| Calidad del código | 7 | 76 líneas de más de 400 caracteres, 10 funciones de más de 60 líneas, `loadApp` copiado en 13 pruebas | Partir funciones grandes, ayudante común de pruebas | Media | 8 |
| Arquitectura | 6,5 | Scripts globales sin módulos; funciona, pero todo se ve con todo | Pasar poco a poco a módulos ES | Baja | 7,5 |
| Seguridad | 8 | CSP estricta sin código en línea; textos escapados; 0 secretos; 0 dependencias vulnerables (npm audit). PRO se comprueba solo en el móvil (riesgo conocido) | PRO en servidor si llega a vender | Media | 8,5 |
| Protección de datos | 9 | Todo en el dispositivo, sin cuentas ni servidores; si se borra el navegador se pierde lo no copiado | Recordar la copia de seguridad | Baja | 9 |
| Rendimiento | 8,5 | Móvil 90 (LCP 3,3 s por la letra de la portada), escritorio 100; fuga de memoria de acciones (arreglada) | `font-display: optional` (decisión tuya) | Media | 9,5 |
| Móvil | 9 | Sin desbordes a 375 px; botones de toque corregidos | — | Hecho | 9 |
| Accesibilidad | 9 | Lighthouse 100; 0 controles sin nombre; 0 problemas de contraste en la medición; lector de pantalla no probado | Prueba con TalkBack/VoiceOver | Baja | 9,5 |
| Escalabilidad | 7 | Sin servidor: escala en usuarios, pero los datos viven en `localStorage` (~5 MB) y la base de marcas pesa 513 KB | Avisar al acercarse al límite; cargar marcas por partes si crece | Media | 8 |
| Mantenibilidad | 7,5 | Buenas pruebas (104) y documentación; archivos grandes (`coach.js` 1.236 líneas) | Dividir `coach.js` por temas | Media | 8,5 |
| **Calidad general** | **8,2** | | | | **8,8** |

**Seguridad, separado como pide OWASP.** Confirmado: nada. Riesgos potenciales: códigos PRO validados solo en el dispositivo (alguien con conocimientos puede activarlos); datos sin cifrar en el navegador del propio usuario. No aplica (no hay servidor, base de datos, cuentas ni contraseñas): inyección SQL, CSRF, sesiones. Avisos de semgrep (28): todos en herramientas de desarrollo (`tools/`) o falsos positivos (`canonical` sin SRI, servidor local).
