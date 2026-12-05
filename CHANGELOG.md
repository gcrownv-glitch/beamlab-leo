# Changelog

Todas las modificaciones relevantes de BeamLab LEO.

## [2.4.0-beta.12] — 2026-12-05 (pre-release)

Laboratorio para el curso.

- **Prácticas del curso** en el panel Lab: reproducen las tablas de los Laboratorios 1, 2 y 3 de Comunicaciones Móviles y Satelitales (UCSP) con los mismos satélites y estaciones. Lab 1: ICESAT-2, BEIDOU 3M11, AMAZONAS 2 y VELA 6 (apogeo, perigeo, inclinación, velocidad, periodo y tipo de órbita). Lab 2: velocidad de INTEGRAL en seis puntos por vis-viva y por el propagador. Lab 3: distancia, elevación, azimut, inclinación del LNB y antena recomendada para Amazonas 5 y Galaxy 3C desde la UCSP y Gobernador Gregores. Cada práctica exporta su CSV y su ficha.
- **Órbitas HEO** (VELA 6, INTEGRAL) desde las prácticas, con un encuadre de cámara que muestra la elipse completa.
- **Etiqueta de autenticación y código de verificación**: código del estudiante en la sesión, la ficha y los CSV; el código cambia si el trabajo se copia o se edita, y se comprueba al cargar el JSON.
- **CSV más completo**: pérdida, pérdidas extra, G/T, T_SYS, Es/N0, C/I y C/(N+I) de cada tramo, distancia y elevación, para recalcular el presupuesto fuera del simulador.
- El nivel de lóbulo lateral se mide después del primer nulo del lóbulo principal (antes, con taper Hann, se leía la falda del lóbulo principal: −25,6 dB en lugar de −31,9 dB).
- Al pasar al modo celular o elegir una región, el satélite solo se reubica si la región queda por debajo de 20° de elevación (10° en GEO), y lo avisa; antes se reubicaba siempre en LEO y no se podían comparar modos en el mismo instante.
- 102 pruebas.

## [2.4.0-beta.11] — 2026-12-05 (pre-release)

Rendimiento.

- **Límite de FPS:** el plazo del siguiente cuadro avanza desde el plazo anterior y no desde el instante actual. Antes, con el tope en 120 en un monitor de 144 Hz se dibujaba uno de cada dos cuadros (72 FPS). Ahora salen ~120.
- **Modo puntual sin tirones:** las métricas del haz se refrescan cada 110 ms mientras solo se reapunta. La máscara de la huella evalúa solo el recuadro (u, v) que puede contenerla y da el mismo mapa. El patrón cuantizado (rejilla 97×97, cortes y directividades) se calcula en un Web Worker.
- En el modo puntual a 3440×1440 y sin límite de FPS, el peor cuadro baja de unos 50 ms a unos 22 ms y no queda ninguno por encima de 33 ms.
- 93 pruebas.

## [2.4.0-beta.10] — 2026-12-05 (pre-release)

Correcciones de la auditoría de la beta 9.

- **Enlace:** la tabla MODCOD usa los umbrales de Es/N0 de ETSI EN 302 307-1 (Tabla 13) y EN 302 307-2 (Tabla 20a), y se añade 8PSK 3/5. El MODCOD se elige con Es/N0 = C/N0 − 10·log10(Rs), con Rs = B/(1+α) y α = 0,05. La capacidad es Rs·η, unos 5 % menos que antes. Con la configuración por defecto la bajada da 64APSK 5/6, unos 470 Mbps por haz y +12,5 dB de margen.
- **Escenario C:** la potencia del haz de servicio NR-NTN es fija (25 W, 28,5 dBi) y ya no depende del deslizador de potencia del modelo genérico.
- **Escritorio:** los enlaces externos se abren con el plugin opener; las exportaciones viajan a Rust como bytes crudos y no como un arreglo JSON.
- **CI:** nuevo workflow `ci.yml` (lint, tipos, pruebas, build y `cargo check`); acciones fijadas por SHA; la web ya no se compila dos veces en `desktop.yml`.
- **Web:** CSP como `<meta>` en GitHub Pages; ESLint y Prettier; dependencias sin avisos de `npm audit` (vite 7.3.8, vitest 5.1.2, katex 0.19.1).
- **Ficha:** «Limita: subida/bajada» en lugar de uplink/downlink.
- **Descargas:** los HTML y ZIP portables de 2.3.1 a 2.3.4 vuelven a estar disponibles como adjuntos de sus releases.
- 88 pruebas.

## [2.4.0-beta.1 … beta.9] — 2026-11-24 a 2026-12-05 (pre-release)

- **beta.1:** corrección 3D, C/I celular, endurecimiento Tauri/XSS, síntesis en Web Worker, KaTeX, cámaras, paneles móviles y CI multiplataforma.
- **beta.2 a beta.7:** síntesis conformada fuera de nadir, catálogo Starlink y flota Amazonas, huella celular más realista, perfiles GEO y LEO de servicio, autoapuntado en ruta y textura terrestre 4K.
- **beta.8:** sección «Escenarios» LTE/5G desde Quilca (Amazonas 5, STARLINK-11200 D2C y 5G NR-NTN Rel-17).
- **beta.9:** el dock muestra el C/N propio del escenario, las muestras del laboratorio y el CSV guardan la telemetría del escenario, y SIB19 enseña el Doppler bruto y el residual.
- El detalle está en [docs/registro-cambios.md](docs/registro-cambios.md).

## [2.3.4] — 2026-11-17

- Quité “Disco visible completo” del modo celular. La cobertura celular queda siempre limitada a Perú, Sudamérica o Europa; para el disco completo está el modo Global.
- La versión visible en la cabecera permite confirmar qué build se está usando.
- 33 pruebas.

## [2.3.3] — 2026-11-17

- El mapa de ganancia de un haz puntual se recorta a su huella real, además de la región en celular y conformada. Evita que un lóbulo lejano parezca cobertura.
- 33 pruebas.

## [2.3.2] — 2026-11-17

- El cono de “Haces 3D” termina en el anillo de huella sobre la Tierra, no en un disco plano que se salía de la superficie. Era un defecto de dibujo, no del enlace.
- La cobertura celular muestra una nota según la región: con “Disco visible completo” se cubre toda la cara visible, no la cara oculta.
- La guía rápida del laboratorio queda dentro del panel Lab.
- 33 pruebas.

## [2.3.1] — 2026-11-16

Esta versión corrige problemas que aparecieron al probar la app fuera del navegador.

- El pinch del trackpad en Tauri ya no hace zoom de página: acerca la cámara.
- Tauri arranca con calidad media, 45 FPS y un pixel ratio menor. La primera vez migra la configuración anterior; después se puede subir la calidad a mano.
- La cobertura celular se recorta a la región y la conformada al círculo de diseño. Antes el color se extendía fuera de la huella.
- La ficha PNG/PDF toma la configuración actual y crea una muestra si no existe. Al terminar avisa la ruta y abre el archivo.
- En Tauri, PNG, PDF, CSV y JSON pasan por el diálogo nativo de guardado.
- La página de versiones separa instalador, portable, AppImage, .deb y .dmg, e indica cómo desinstalar cada uno.
- 33 pruebas.

## [2.3.0] — 2026-11-16

Añadí el laboratorio y el empaquetado de escritorio.

- Tauri 2 para Windows, Ubuntu (deb/AppImage) y macOS Apple Silicon (dmg), sin Chromium embebido.
- Ficha de laboratorio compuesta: escena, paneles y metadatos en PNG o PDF.
- Sesiones locales con título, curso, autor, notas y muestras de configuración.
- Exportación CSV y JSON, carga de sesión y respaldo.
- Panel de nueva versión no bloqueante: continuar, no avisar o ver versiones.
- Workflow de escritorio para Linux, macOS ARM y Windows.
- 30 pruebas; el empaquetado Tauri se valida en CI.

## [2.2.0] — 2026-11-15

- HTML autónomo de ~4,4 MB, sin servidor ni instalación, con texturas, CSS, JS y fuentes embebidas.
- Launcher `.exe` de ~48 KB que abre la versión elegida con Edge o Chrome en modo app.
- ZIP portable con app, launcher, selector de versiones y actualizador.
- Actualizador `Actualizar.cmd` por HTTPS con verificación SHA-256.
- Manifiesto `versions.json`, página `/versiones.html` y archivo histórico de versiones.
- Sin Google Play ni App Store; iOS queda cubierto por HTML/PWA.
- 30 pruebas de la app; el empaquetado se valida aparte.

## [2.1.0] — 2026-11-14

### Enlace bidireccional

- **Bajada:** satélite → VSAT, 12 GHz Ku (20 GHz K), potencia de satélite y G/T del terminal.
- **Subida:** VSAT → satélite, 14 GHz Ku (30 GHz K), potencia del terminal y G/T del satélite.
- Selector de dirección, potencia de terminal (1–20 W) y balance DL/UL.
- Capacidad de sistema limitada por `min(bajada, subida)` y aviso de qué lado limita.
- Frecuencias emparejadas y ganancia de apertura fija; modelo declarado sin duplexores.
- Guía, tour de 10 pasos, ayuda y PDF actualizados.
- **26 pruebas** (4 nuevas de enlace bidireccional).

## [2.0.0] — 2026-11-12

### Cuantización y patrones exactos

- Desfasadores digitales de 3–7 bits y VGA de 3–5 bits (o taper fijo).
- Errores residuales gaussianos de fase y amplitud, deterministas por semilla.
- Patrón exacto del haz activo calculado desde los pesos cuantizados.
- Corte exacto directo (481 puntos) para HPBW/SLL, sin artefactos de interpolación 2D.
- Modo **Tiempo real**: patrón 2D 65×65 y corte exacto a ~4 Hz.
- Modo **Análisis**: patrón 257×257 bajo demanda.
- Comparación ideal vs cuantizado, ΔG/ΔSLL, error de apuntamiento y tiempo de cálculo.
- Comparación visual en el corte del patrón.
- Cuantización aplicada también a la síntesis conformada, con cobertura/derrame recalculados.
- **26 pruebas** (4 nuevas de cuantización).

## [1.1.1] — 2026-11-12

- Créditos con nombre completo: **Jhorel Kennedy Cornejo Cruz · IET UCSP**.
- El nombre enlaza al perfil de GitHub <https://github.com/gcrownv-glitch>.
- Actualización de README, LICENSE, package.json, CITATION.cff y PDF.
- Nuevo informe de auditoría técnica y de producto en [`docs/auditoria.md`](docs/auditoria.md).
- Sin cambios de comportamiento en el motor.

## [1.1.0] — 2026-11-12

### Enlace

- Terminal de usuario realista por defecto: VSAT 0.6 m, 34 dBi, NF 1.5 dB.
- Presupuesto con atmósfera, margen de lluvia, temperatura de sistema y G/T.
- Selección de MODCOD DVB-S2X con umbral y estado de outage; se elimina el Shannon con 10 dB fijos.
- Capacidad por haz, por usuario y agregada del sistema; potencia RF total y espectro.
- Selector de terminal, ancho de canal, lluvia y usuarios por haz.
- Estado “sin enlace” cuando no hay haz activo.
- Medidor basado en margen al umbral, no en C/N₀ crudo.

### Geometría y cobertura

- Corrección del disco visible: 2.560 km de radio y 5.100 km de diámetro a 550 km.
- Base de antena con +X al este y +Z al nadir.
- Celdas hasta 2.500, fracción de cobertura y aviso de potencia RF.
- Selección de celda en modo celular y enlace de la celda elegida.
- Síntesis conformada muestreada sobre la superficie terrestre.
- Tiempo congelado en conformada para evitar que el haz se despegue de la zona.
- Reinicio de la síntesis al cambiar órbita, tiempo, frecuencia o geometría.

### Interfaz y documentación

- Créditos “Elaborado por Jhorel Cornejo” en la interfaz, el README y el PDF.
- Panel de enlace ampliado: C/N, MODCOD, margen, G/T, elevación, oblicua y sistema.
- README reescrito como documentación de proyecto.
- Guía, teoría, checklist y PDF actualizados con los números corregidos.
- 22 pruebas (antes 16).

## [1.0.0] — 2026-11-10

- Versión inicial: órbita LEO, arreglo en fase, cobertura global/puntual/celular/conformada, enlace, 3D y despliegue en GitHub Pages.
