# Registro Técnico de Cambios y Auditoría Ejecutada — BeamLab LEO

Documento de trazabilidad diseñado para que cualquier persona o agente de IA pueda retomar el proyecto sabiendo exactamente **qué se cambió, por qué se cambió, cuándo se aplicó (marcas de tiempo ISO-8601), qué invariantes deben preservarse y qué queda pendiente**.

## Metadatos del estado actual

| Campo | Valor |
|---|---|
| **Repositorio** | `beamlab-leo` |
| **Commit base auditado** | `25ce657` (`main`, v2.3.4) |
| **Versión declarada en manifiestos** | `2.4.0-beta.12` *(prácticas de los Laboratorios 1–3 del curso en el panel Lab, órbitas HEO, etiqueta de autenticación con código de verificación, CSV ampliado y correcciones de SLL y del reposicionamiento al cambiar de modo; la versión estable `2.3.4` se conserva intacta en `stable/v2.3.4-orig` y `checkpoint-tramo-2`)* |
| **Puntos de recuperación estables** | `stable/v2.3.4-orig` (`25ce657`, v2.3.4 original) · `stable/v2.3.4-tramo2` y tag `checkpoint-tramo-2` (`62d3b68`, Tramos 0–2) · tag/Release `v2.3.4` intacto en GitHub |
| **Rama activa** | `main` / `beta` / `rel/tramo-6-devops-beta` (`2.4.0-beta.12`) |
| **Última actualización** | `2026-12-05T18:00:00-05:00` (`2026-12-05T23:00:00Z`) |
| **Estado de verificación** | `bump-version.mjs --check` + `tsc --noEmit` + `vite build` + `build-portable.mjs` + verificación visual en Chromium (`1280×720`) en verde · `vitest run`: **19 archivos / 102 pruebas aprobadas** · `eslint .` sin errores |

---

## Cronología de commits

| Tramo | Commit | Marca de tiempo (Local `-05:00` / UTC) | Rama | Descripción |
|---|---|---|---|---|
| **Tramo 0** | `91455ff` | `2026-11-24T17:19:32-05:00` (`22:19:32Z`) | `fix/tramo-1-beamforming-3d` | Activar `noUnusedLocals` y `noUnusedParameters` en TypeScript y eliminar código muerto |
| **Tramo 1** | `3648784` | `2026-11-24T17:22:28-05:00` (`22:22:28Z`) | `fix/tramo-1-beamforming-3d` | Eliminar rayos X en cara trasera, deslizamiento de huellas, haces fantasma y bugs de los 4 modos |
| **Tramo 1** | `d084261` | `2026-11-24T17:22:29-05:00` (`22:22:29Z`) | `fix/tramo-1-beamforming-3d` | Agregar pruebas unitarias de regresión 3D, snapshots y coloreado hexagonal |
| **Tramo 2** | `94b9d13` | `2026-11-24T17:54:00-05:00` (`22:54:00Z`) | `fix/tramo-2-rf-physics` | Rigor físico RF/enlace: directividad con *scan loss*, VGA en dB, receptor satelital 290 K, pérdidas atmosféricas, capacidad celular y órbita excéntrica |
| **Tramo 2** | `803adc3` | `2026-11-24T17:54:37-05:00` (`22:54:37Z`) | `fix/tramo-2-rf-physics` | Crear registro técnico de cambios con marcas de tiempo |
| **Tramo 2** | `28599b1` | `2026-11-24T17:58:49-05:00` (`22:58:49Z`) | `fix/tramo-2-rf-physics` | Agregar conmutador de modelo C/I co-canal celular y SINR `C/(N+I)` manteniendo Cap. clúster y Cap. agregada separadas |
| **Tramo 2** | `62d3b68` | `2026-11-24T17:59:27-05:00` (`22:59:27Z`) | `fix/tramo-2-rf-physics` | Documentar conmutador C/I y preferencias de trabajo local/versionado *(punto estable `checkpoint-tramo-2`)* |
| **Tramo 3** | `791afdf` | `2026-11-24T18:09:11-05:00` (`23:09:11Z`) | `sec/tramo-3-tauri-xss` | Hardening de seguridad: `save_export` en Rust, permisos Tauri mínimos, CSP web/desktop, DOM sin `innerHTML`, validador `LabStore`, CSV injection y `Actualizar.ps1` *fail-closed* |
| **Tramo 3** | `6342a30` | `2026-11-24T18:09:53-05:00` (`23:09:53Z`) | `sec/tramo-3-tauri-xss` | Registrar checkpoint estable `checkpoint-tramo-2`, política beta y Tramo 3 |
| **Tramo 4** | `b795140` | `2026-11-24T18:28:21-05:00` (`23:28:21Z`) | `perf/tramo-4-worker-render` | Factorizar `patternFromWeights`, mover síntesis conformada a Web Worker, omitir `gainMap` oculto, quitar `preserveDrawingBuffer` y completar `SceneView.dispose()` |
| **Tramo 4** | `1808e62` | `2026-11-24T18:29:00-05:00` (`23:29:00Z`) | `perf/tramo-4-worker-render` | Actualizar registro técnico con Tramo 4 |
| **Tramo 5** | `0eba8b9` | `2026-11-24T19:13:10-05:00` (`00:13:10Z`) | `ux/tramo-5-mobile-lab` | Renderizar KaTeX inline, diferenciar 3 modos de cámara, cierre global con `Escape`, `#btn-shot` PNG real, trazabilidad de `LabSample` y *drawers* móviles (`≤ 760 px`) |
| **Tramo 5** | `a774846` | `2026-11-24T19:14:14-05:00` (`00:14:14Z`) | `ux/tramo-5-mobile-lab` | Actualizar registro técnico con Tramo 5 |
| **Tramo 6** | `f6ac5d7` | `2026-11-24T19:32:18-05:00` (`00:32:18Z`) | `rel/tramo-6-devops-beta` (`beta`) | Aligerar `docs/portable/`, script `bump-version.mjs`, soporte SemVer/beta en lanzador y updater, hardening CI y bump a `2.4.0-beta.1` |
| **Tramo 6** | `6dbc374` | `2026-11-24T19:33:37-05:00` (`00:33:37Z`) | `rel/tramo-6-devops-beta` (`v2.4.0-beta.1`) | Actualizar registro técnico con Tramo 6 y respaldo local |
| **Fix Conformada** | `f9ad6f6` | `2026-11-24T19:58:18-05:00` (`00:58:18Z`) | `rel/tramo-6-devops-beta` | Cerrar brecha `(u, v)` en campo lejano para radios 60–80 km, normalizar contra pico radiado real, respaldo síncrono de Web Worker y aviso 32×32 |
| **Web Beta 2** | `816b091` | `2026-11-24T20:01:44-05:00` (`01:01:44Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Desplegar `2.4.0-beta.2` en GitHub Pages preservando `stable/v2.3.4-orig` (`25ce657`) |
| **Fix Off-Nadir / Beta 3** | `bda3ade` | `2026-11-26T01:55:33-05:00` (`06:55:33Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Exclusión geodésica en campo lejano, coordenadas `[-half, +half]` en `peakRadiatedPower()`, visibilidad real por `elevationAngle()` y bump a `2.4.0-beta.3` para web |
| **Catálogo Starlink/Amazonas** | `355780c` | `2026-11-26T02:17:31-05:00` (`07:17:31Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Añadir Starlink V1.0–V3 (`1007`, `2150`, `3005`, `5241`, `30001`, `31005`, `V2-SIM`, `40001`, `40012`) + flota GEO Amazonas (`2`, `3`, `5`, `Nexus`) y soporte 3D/enlace GEO (`2.4.0-beta.4`) |
| **Huella Celular / Beta 5** | `8dbd169` | `2026-11-26T02:51:54-05:00` (`07:51:54Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Mapa celular 512×512 acotado espacialmente, envolvente RF individual (`lobeFade`) + feather geodésico suave en frontera, shader translúcido, corrección `.btn.mobile-only` en escritorio y deploy web `2.4.0-beta.5` |
| **GEO Amazonas & Ciudades / Beta 6** | `03f7d26` | `2026-11-26T03:37:00-05:00` (`08:37:00Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Perfiles realistas Amazonas 2/3/5/Nexus, regiones Américas/LatAm/Atlántico, zoom dinámico `(u,v)` en `GainMap`, puntual/celular/conformada circular y poligonal en GEO, ranura GEO libre y selector de 13 ciudades del Perú (`2.4.0-beta.6`) |
| **Perfiles Reales, Ruta LEO & Tierra 4K / Beta 7** | `a5ece3d` | `2026-11-26T08:52:00-05:00` (`13:52:00Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Perfiles reales de servicio (`#strict-service` + modo laboratorio), autoapuntado dinámico LEO en ruta con 50 ciudades (`WORLD_CITIES`), cono operativo `≥ 25°`, roles DTH/HTS Amazonas y textura NASA Blue Marble 4K (`2.4.0-beta.7`) |
| **Sección Escenarios LTE/5G (Informe Quilca) / Beta 8** | `af82d1d` | `2026-11-26T10:19:00-05:00` (`15:19:00Z`) | `rel/tramo-6-devops-beta` (`main`, `beta`) | Nueva sección dedicada **Escenarios** (`#scenarios-drawer`) con Escenario A (Amazonas 5 Backhaul GEO Ku/Ka), Escenario B (STARLINK-11200 [DTC] NORAD 60310), Escenario C (5G NR-NTN Rel-17 n255/n256 + doble enlace + SIB19), observador Quilca y diagramas de ruta extremo a extremo (`2.4.0-beta.8`) |
| **Coherencia de escenarios, dock y laboratorio / Beta 9** | `dd7bcad` | `2026-12-05T01:50:00-05:00` (`06:50:00Z`) | `main` | El dock antepone el C/N propio del escenario al modelo genérico; las muestras, el CSV (17 columnas `sc_*`) y la ficha guardan la telemetría del escenario; SIB19 muestra Doppler bruto y residual con aviso en el pico del pase (`2.4.0-beta.9`) |
| **Correcciones de la auditoría / Beta 10** | `fcf92e0` | `2026-12-05T02:15:00-05:00` (`07:15:00Z`) | `main` | MODCOD con umbrales ETSI en Es/N0 y capacidad Rs·η (α = 0,05); escenario C con potencia propia; opener y cuerpo binario en Tauri; `ci.yml`, acciones por SHA y `Cargo.lock`; CSP en Pages; ESLint/Prettier; portables 2.3.1–2.3.4 adjuntos a sus releases (`2.4.0-beta.10`) |
| **Rendimiento: límite de FPS y modo puntual / Beta 11** | `678641d` | `2026-12-05T15:00:00-05:00` (`20:00:00Z`) | `main` | El tope de 120 FPS entrega ~120 en monitores de 144 Hz (antes 72); métricas del haz cada 110 ms, máscara de huella acotada en (u, v) y patrón cuantizado en Web Worker (`2.4.0-beta.11`) |
| **Laboratorio para el curso / Beta 12** | *(cabeza de rama)* | `2026-12-05T18:00:00-05:00` (`23:00:00Z`) | `main` | Prácticas de los Laboratorios 1–3 en el panel Lab con CSV y ficha propios; órbitas HEO con encuadre de la elipse; etiqueta de autenticación y código de verificación en sesión, fichas y CSV; CSV con los términos intermedios del presupuesto; SLL medido tras el primer nulo; el satélite solo se reubica si la región queda bajo 20° de elevación (`2.4.0-beta.12`) |

---

## Detalle técnico por tramo

### Tramo 0 — Saneamiento de línea base y tipado estricto

- **Commit:** `91455ff` (`2026-11-24T17:19:32-05:00`)
- **Por qué:** El compilador TypeScript permitía variables, campos privados e importaciones sin usar, ocultando restos de refactorizaciones previas.
- **Qué se hizo:**
  - Se activaron `"noUnusedLocals": true` y `"noUnusedParameters": true` en `tsconfig.json`.
  - Se eliminaron 8 elementos muertos detectados por `tsc --noEmit`:
    - `lambda` en `computeBasePattern` (`src/core/array.ts`)
    - `w` en `beamsVisibleLattice` (`src/core/coverage.ts`)
    - `r` en `propagate` (`src/core/orbit.ts`)
    - `z` en `elementsOverPoint` (`src/core/presets.ts`)
    - `hornMetrics` en `Engine` (`src/engine.ts`)
    - `LinkDirection` importado sin uso (`src/main.ts`)
    - `tooltip` y `lastRegionKey` sin uso inicial (`src/scene.ts`; `lastRegionKey` fue reintroducido con uso real en Tramo 1)
- **Verificación:** `npm ci`, `npm run build` y `npm test` (**9 archivos / 33 pruebas**).

---

### Tramo 1 — Corrección crítica de visualización 3D, snapshots y los 4 modos

- **Commits:** `3648784` (`2026-11-24T17:22:28-05:00`) y `d084261` (`2026-11-24T17:22:29-05:00`)

#### 1. Efecto "Rayos X" en la cara trasera del globo (los 4 modos)
- **Causa raíz:** En el *fragment shader* de la Tierra (`src/scene.ts`), todo punto de la esfera terrestre tiene $w = \mathbf{d} \cdot \texttt{uAntZ} \ge \cos(67^\circ) > 0$. Un mismo rayo $\mathbf{d}$ intersecta la cara visible y vuelve a salir por la cara oculta con idénticos $(u, v, w)$, proyectando el patrón de ganancia atravesando el planeta.
- **Corrección:** En `SceneView.buildEarth` (`src/scene.ts`), se añadió el chequeo de elevación positiva $\sin\varepsilon = \mathbf{N} \cdot (-\mathbf{d}_{\text{live}}) > 0$ con `smoothstep(0.0, 0.025, sinElev)` multiplicando `t` y `core`. En modo con snapshot fijo a Tierra también se valida `sinElevSnap` en espacio local `vLocal`.

#### 2. Deslizamiento de huellas al moverse el satélite (`60×` / `300×`) y parpadeo de cuantización
- **Causa raíz:** `uSat`/`uAntX/Y/Z` se actualizan a 60–120 FPS, mientras `beams` (110–150 ms), `quantPattern` (220–900 ms, sin marcar `gainDirty = true`) y `gainMap` (160–850 ms) corrían desacoplados. A `300×` la huella patinaba hasta ~1.940 km fuera de Perú/Lima antes de saltar de regreso.
- **Corrección:**
  - Se añadió `GainMapSnapshot` (`{ satEcef, frame, groundFixed }`) en `src/core/array.ts` y `GainMap.snapshot`.
  - `Engine` (`src/engine.ts`) almacena los snapshots de cálculo (`lastBeamSat`/`lastBeamFrame`, `quantSatEcef`/`quantFrame`, `synthSatEcef`/`synthFrame`), reduce `spotInterval` a `16 ms`, marca `gainDirty = true` y `quantUpdated = true` al recalcular `quantPattern`, y adjunta el snapshot exacto a cada `gainMap`.
  - El shader de `src/scene.ts` usa los uniforms `uGainSat`, `uGainAntX/Y/Z` y `vLocal` (espacio ECEF local) cuando `uUseGainSnap > 0.5`, manteniendo el corte de horizonte en tiempo real con `uSat`.

#### 3. Haz fantasma en el nadir cuando `beams.length === 0`
- **Causa raíz:** `Engine.compute` hacía fallback a `[ZERO_BEAM]` y `maskGainMap` dejaba `inside = true` cuando `active === null`.
- **Corrección:** En `src/engine.ts`, si `(beams.length === 0 && s.mode !== 'global') || (s.mode === 'shaped' && !synthActive)`, se asigna `EMPTY_GAIN` (`max = 0`, alfa 0) inmediatamente.

#### 4. Correcciones específicas por modo y etiquetas 3D
- **`spot` (`src/engine.ts`):** `maskGainMap` ahora obtiene el centro real del haz mediante `beamGroundPoint` cuando `spotFixed = false` (antes recortaba contra `spotTarget` borrando el haz al moverse el satélite) y limpia `map.max = 0` si ningún píxel sobrevive a la máscara.
- **`cellular` (`src/core/regions.ts`, `src/core/coverage.ts`, `src/engine.ts`, `src/scene.ts`):**
  - Se corrigió el paso vertical entre filas de `buildGroundCells` a $\sqrt{3}/2$ del paso horizontal en longitud corregida por $\cos(\text{lat}_{\text{med}})$ con desplazamiento `odd-r` (`(row & 1) * 0.5`).
  - Se implementó `cellColor(row, col, reuse)` en coordenadas axiales $(q, r) = (\text{col} - \lfloor\text{row}/2\rfloor, \text{row})$ sin colisiones entre vecinos para `reuse = 3, 4, 7`.
  - `coverageFraction` pasó a usar `res.visibleCells` en lugar de `this.cells.length`.
  - `SceneView.updateRegion` ahora dibuja el polígono de la región (`regionLine`) también en modo `cellular`.
- **`global` (`src/engine.ts`, `src/scene.ts`):** Se reemplazó `GLOBAL_HPBW = 134` por `globalHpbwDeg(altKm)` dependiente de la altitud, se acotó el semiángulo de `footprintRing` a `horizonOffNadir * 0.998` y se ocultó el disco plano tangente `activeDisc` cuando `mode === 'global'` o semiángulo `> 10°`.
- **`shaped` (`src/main.ts`, `src/ui.ts`, `src/scene.ts`):** Se distingue visualmente el estado *"Pendiente de sintetizar"* (`EMPTY_GAIN`, anillo ámbar tenue, sin cono falso) del estado *"Sintetizado"* (anillo verde, cono conformado real de 48 vértices sobre el círculo objetivo), y `setMode('shaped')` / `synthesize()` no ejecutan `snapToRegion` si el centro ya es visible dentro de `58°` de nadir.
- **Etiqueta 3D (`src/scene.ts`):** `updateLabels()` calcula `up = world.clone().normalize()` (en ECI, coherente con `cam - world`) y deriva `lat`/`lon` con `ecefToGeodetic` cuando `activeBeam.target` no existe.
- **Pruebas y verificación visual:** Se creó `tests/beamforming.test.ts` (**38/38 pruebas** en verde) y se verificó en navegador (`http://localhost:5173`) rotación 180° a cara trasera en los 4 modos, movimiento `60×`/`300×` y 0 errores de consola/WebGL.

---

### Tramo 2 — Rigor físico y matemático de RF y enlace

- **Commits:** `94b9d13` (`2026-11-24T17:54:00-05:00`) y `28599b1` (`2026-11-24T17:58:49-05:00`)

#### 1. Directividad exacta (`gridDirectivity`) y normalización sobre disco visible
- **Causa raíz:** `gridDirectivity(grid, q)` asumía pico unitario en el numerador sin multiplicar por $\cos^{2q}\theta_0$, reportando directividad cuantizada mayor que la ideal al escanear (p. ej. `26,9 dBi` vs `26,2 dBi` en el ejemplo por defecto sobre Lima). Además, `patternFromWeights` normalizaba sobre `[-2.2, 2.2]²` incluyendo la región no radiante $u^2+v^2 > 1$.
- **Corrección (`src/core/array.ts`, `src/engine.ts`):**
  - `patternFromWeights` normaliza exclusivamente por el máximo dentro del disco visible $u^2+v^2 \le 1$.
  - `gridDirectivity` calcula $\text{peak} = \max_{u^2+v^2 \le 1}(|AF(u,v)|^2 \cos^{2q}\theta)$ tanto sobre la malla esférica de integración como sobre los nodos visibles de `grid.power`.
  - En `Engine`, el modo cuantizado `realtime` pasó de `65×65` (`half = 1.35`) a `97×97` (`129×129` para `32×32`, `half = 1.05`) para evitar submuestrear el lóbulo principal.

#### 2. Orden de cuantización/residuales y VGA logarítmico en dB
- **Causa raíz:** `quantizedBeamWeights` y `quantizedComplexWeights` aplicaban primero los errores RMS continuos y luego cuantizaban, haciendo que la fase final quedara exactamente en la rejilla discreta sin reflejar jitter residual. Además, `quantizeAmplitude` cuantizaba en voltaje lineal en vez de pasos en dB como mostraba la UI.
- **Corrección (`src/core/quantization.ts`, `index.html`):**
  - Se exportó `ampStepDb(bits) = 32 / 2^bits` y se reescribió `quantizeAmplitude` en atenuación logarítmica en dB respecto al máximo.
  - Se invirtió el orden en `quantizedBeamWeights` y `quantizedComplexWeights`: **1.º** cuantización digital `(aq, pq)` sobre `(a0, p0)` y **2.º** perturbación residual continua `(ampRmsDb, phaseRmsDeg)`.
  - Se alinearon las etiquetas de `#quant-amp` y `#quant-mode` en `index.html` (`3 bits · 4 dB`, `4 bits · 2 dB`, `5 bits · 1 dB`, `6 bits · 0.5 dB`).

#### 3. Presupuesto de enlace coherente, subida satelital y capacidad celular
- **Causas raíz:** `marginDb` no descontaba `implementationMarginDb` (podía mostrar `"sin enlace"` con margen positivo); la subida usaba `T_ant = 50 K` y la figura de ruido del terminal terrestre; la pérdida atmosférica era `0.25 dB` fija sin depender de elevación ni frecuencia; y en modo celular solo se mostraba capacidad de un clúster.
- **Corrección (`src/core/link.ts`, `src/state.ts`, `src/engine.ts`, `src/ui.ts`, `index.html`):**
  - `marginDb` ahora se evalúa respecto a `effectiveCnDb = cnDb - implementationMarginDb`, garantizando `outage === true` si y solo si `marginDb < 0`.
  - Se exportaron `GROUND_ANTENNA_TEMP_K = 50`, `SAT_ANTENNA_TEMP_K = 290` y `SAT_NOISE_FIGURE_DB = 2.5`; la subida en `Engine` usa `290 K` y `2.5 dB` NF ($T_{\text{sys}} \approx 515{,}7\text{ K}$) de forma independiente al terminal terrestre.
  - Se añadió `atmosphericLossDb(freqGHz, elevationDeg)` con tabla cenital ITU-R P.676 aproximada escalada por $1/\sin(\max(5^\circ, \varepsilon))$.
  - En `SystemInfo` y la tarjeta *Sistema* (`index.html`, `src/ui.ts`) se diferencia **Cap. clúster** ($K \cdot C_{\text{haz}}$) y **Cap. agregada** (`aggregateCapacityMbps` $= N_{\text{vis}} \cdot C_{\text{haz}}$, cota ideal sin C/I co-canal).

#### 4. Órbita excéntrica y estabilidad numérica
- **Corrección (`src/core/presets.ts`, `src/core/orbit.ts`):**
  - `elementsOverPoint` convierte la anomalía verdadera $\nu = u$ a anomalía excéntrica $E$ y anomalía media $M_0 = E - e\sin E$ para $e > 0$.
  - `ecefToGeodetic` acota `r.z / rho` en `[-1, 1]` antes de `Math.asin`.

#### 5. Conmutador de interferencia co-canal C/I y SINR `C/(N+I)` (`28599b1`)
- **Motivación:** El usuario solicitó mantener **Cap. clúster** y **Cap. agregada** visibles por separado, añadiendo además un botón para alternar entre cota ideal sin interferencia y un modelo con **C/I co-canal**.
- **Corrección (`src/core/coverage.ts`, `src/core/link.ts`, `src/state.ts`, `src/engine.ts`, `index.html`, `src/ui.ts`, `src/main.ts`):**
  - Se implementó `coChannelCiDb(grid, beams, active)` sumando la interferencia de todos los haces visibles del mismo color (`b.id !== active.id && b.color === active.color`) evaluados en $(u_{\text{activo}} - u_b, v_{\text{activo}} - v_b)$ sobre `baseGrid`.
  - `linkBudget` acepta `coChannelCiDb` opcional, calcula `sinrDb` $= -10\log_{10}(10^{-C/N/10} + 10^{-C/I/10})$ y selecciona MODCOD y `marginDb` sobre `sinrDb - implementationMarginDb`.
  - Se añadió `SimState.cellularCi` (`false` por defecto), `Engine.setCellularCi()`, y el selector `#cell-ci-mode` (*Sin C/I (cota)* / *Con C/I co-canal*) en el bloque celular. Cuando está activo, la tarjeta de enlace cambia la etiqueta `C/N` a `C/(N+I)`, muestra el `C/I` en el balance y en `#cell-info`, y recalcula tanto **Cap. clúster** como **Cap. agregada**.
- **Documentación y pruebas:** Se actualizó `docs/teoria.md` (§2.4, §2.7, §3.3, §5.1–§5.3, §6), se ajustó `tests/quantization.test.ts` y se creó `tests/physics.test.ts` (**11 archivos / 48 pruebas aprobadas**).

---

### Tramo 3 — Hardening de seguridad (Tauri + Web + Portable + CSV)

- **Commit:** `791afdf` (`2026-11-24T18:09:11-05:00`)

#### 1. Escritura arbitraria y apertura de rutas en Tauri
- **Causa raíz:** `save_binary(path, data)` aceptaba cualquier ruta desde JavaScript; combinado con el permiso `opener:allow-open-path`, un XSS en frontend podía escribir y ejecutar archivos en disco.
- **Corrección (`src-tauri/src/lib.rs`, `src-tauri/capabilities/default.json`, `src/save.ts`):**
  - Se reemplazó `save_binary` por `save_export(app, filename, data, open_after)` en Rust: abre el diálogo nativo desde Rust (`blocking_save_file`), restringe extensiones a lista blanca (`png`, `pdf`, `csv`, `json`), sanea el nombre (`sanitize_filename`), limita tamaño a 50 MB y solo abre (`open_path`) el mismo archivo `.png`/`.pdf` recién guardado.
  - Se eliminaron `"dialog:default"` y `"opener:allow-open-path"` de `capabilities/default.json`.

#### 2. CSP de producción/desarrollo y cabeceras HTTP
- **Corrección (`src-tauri/tauri.conf.json`, `netlify.toml`, `vercel.json`):**
  - En Tauri se separó `csp` de producción (sin `127.0.0.1:5173`, añadiendo `object-src 'none'; base-uri 'self'; frame-ancestors 'none'`) de `devCsp` (solo desarrollo).
  - En `netlify.toml` y `vercel.json` se añadieron `Content-Security-Policy`, `X-Frame-Options: DENY` y `Permissions-Policy`.

#### 3. Eliminación de `innerHTML`, validación estricta de sesiones y CSV injection
- **Corrección (`src/ui.ts`, `public/versiones.html`, `public/versiones.js`, `src/core/lab.ts`, `src/lab-store.ts`):**
  - Se eliminó todo `innerHTML` en `src/` (`renderLab`, `renderReuse`, `showTour`) y `public/versiones.html` (moviendo su script a `public/versiones.js` con nodos DOM seguros, `safeUrl()` y soporte de ordenamiento semver con `beta`).
  - Se implementó `validateLabSession` en `src/core/lab.ts`, aplicado en `LabStore.load()` e `importJson()` (límite 5 MB, rechazo de claves extrañas y tipos inválidos).
  - `csvCell` en `src/core/lab.ts` antepone `'` a cadenas que inicien con `=`, `+`, `-` o `@` (con espacios/tabs previos opcionales) manteniendo intactos los valores numéricos negativos.

#### 4. Actualizador portable *fail-closed*
- **Corrección (`portable/Actualizar.ps1`):** Se exige regex semver/beta, URL HTTPS limitada a `gcrownv-glitch.github.io/beamlab-leo/` o `github.com/gcrownv-glitch/beamlab-leo/releases/download/`, destino contenido dentro de `$root` y **SHA-256 obligatorio de 64 hex** (*fail-closed*).
- **Pruebas (`tests/security.test.ts`):** 5 nuevas pruebas verificando CSV injection, `validateLabSession`, ausencia total de `innerHTML`, endurecimiento de Rust/Tauri/CSP y reglas de `Actualizar.ps1` (**12 archivos / 53 pruebas aprobadas**).

---

### Tramo 4 — Rendimiento y arquitectura asíncrona (Web Worker + Three.js)

- **Commit:** `b795140` (`2026-11-24T18:28:21-05:00`)

#### 1. Factorización de `patternFromWeights` y trigonometría 1D en síntesis
- **Causa raíz:** `patternFromWeights` evaluaba $O(\text{size}^2 \cdot n^2)$ operaciones y `size²·n` llamadas trigonométricas dentro del bucle 2D, y `synthesizeCoverage` evaluaba `n²` pares `cos/sin` por muestra.
- **Corrección (`src/core/array.ts`, `src/core/synthesis.ts`):**
  - `patternFromWeights` se factorizó en dos pasos 1D ($O(\text{size}\cdot n^2 + \text{size}^2\cdot n)$), reduciendo drásticamente llamadas trigonométricas (p. ej. ~128× menos en `257×257` con `16×16`) y manteniendo idéntica la normalización sobre el disco visible $u^2+v^2 \le 1$.
  - `synthesizeCoverage` precalcula bases 1D `(cx, sx)` y `(cy, sy)` por muestra.

#### 2. Web Worker para síntesis conformada sin bloquear el hilo principal
- **Corrección (`src/core/synthesis.ts`, `src/workers/synth.worker.ts`, `src/engine.ts`, `src/main.ts`, `src-tauri/tauri.conf.json`):**
  - Se extrajo `runShapedSynthesisJob()` en `src/core/synthesis.ts` y se dividió `Engine` en `prepareShapedSynthesis()` + `applyShapedSynthesis()` (manteniendo `synthesizeShaped()` síncrono para tests/fallback).
  - `src/workers/synth.worker.ts` (empaquetado inline por Vite con `?worker&inline` para compatibilidad portable) ejecuta la síntesis con transferencia de `ArrayBuffer`s sin copiar ni congelar la UI a 60 FPS; `App.synthesize()` descarta respuestas obsoletas por `synthReqId`.
  - Se añadió `worker-src 'self' blob:;` a `csp` y `devCsp` en `src-tauri/tauri.conf.json`.

#### 3. Omisión de `gainMap` oculto, eliminación de `preserveDrawingBuffer` y `dispose()` completo
- **Corrección (`src/engine.ts`, `src/scene.ts`):**
  - `Engine.compute()` omite `computeGainMap` y `maskGainMap` mientras `state.showGain === false`, y fuerza recálculo inmediato en el tick en que vuelve a activarse.
  - Se eliminó `preserveDrawingBuffer: true` de `WebGLRenderer` (las capturas renderizan explícitamente vía `captureCanvas()`), se preasignaron vectores/matrices reutilizables en `SceneView` para evitar presión de GC por frame, y `SceneView.dispose()` remueve todos los listeners DOM, libera `controls`, geometrías, materiales, texturas, composer/bloom y etiquetas DOM.
- **Pruebas (`tests/performance.test.ts`):** 4 nuevas pruebas validando exactitud `< 1e-5` de `patternFromWeights`, omisión de `computeGainMap` con `showGain = false`, equivalencia del pipeline asíncrono y limpieza en `SceneView` (**13 archivos / 57 pruebas aprobadas**).

---

### Tramo 5 — UX, Laboratorio, Móvil y Accesibilidad

- **Commit:** `0eba8b9` (`2026-11-24T19:13:10-05:00` / `2026-11-25T00:13:10Z`)

#### 1. KaTeX inline y sincronización física en el modal de Teoría
- **Causa raíz:** `UI.renderMath()` solo procesaba `.math[data-tex]` en modo bloque, dejando texto LaTeX crudo (`\(2^b\)`, `\(2^a\)`, `e^{jk(...)}`) visible en `#t-quant` y `#t-synth`, y las cifras de `#t-quant`/`#t-taper` seguían con los valores anteriores al Tramo 2 (`65×65`, `0,5 dB`).
- **Corrección (`index.html`, `src/ui.ts`, `src/styles.css`):**
  - Se extendió `UI.renderMath()` para renderizar `.math-inline[data-tex]` con `displayMode: false`.
  - Se reemplazaron las expresiones crudas por `.math-inline`, se actualizó la ecuación de directividad `D` incluyendo $P_e(\theta)$ y se sincronizó el texto de cuantización (`97×97`, `129×129` en `32×32`, paso de `2 dB` y aplicación posterior de residuales RMS).

#### 2. Tres modos de cámara realmente distintos (`earth`, `sat`, `follow`)
- **Causa raíz:** `SceneView.updateCamera()` trataba `'sat'` y `'follow'` de forma idéntica (ambos trasladaban cámara y pivote con `delta`).
- **Corrección (`src/scene.ts`):**
  - `'earth'`: órbita libre centrada en el origen terrestre (reencuadrando si se venía de zoom cercano al satélite).
  - `'sat'`: cámara embarcada detrás/sobre el satélite mirando hacia nadir y el subpunto/huella con horizonte alineado a la radial local (`controls.enabled = false`, vectores *scratch* sin alocaciones por frame).
  - `'follow'`: seguimiento libre que traslada el pivote sobre el satélite permitiendo rotar y hacer zoom a su alrededor.

#### 3. Modales (`Escape`/backdrop) y captura rápida real en `#btn-shot`
- **Corrección (`index.html`, `src/ui.ts`, `src/main.ts`):**
  - `#btn-shot` ejecuta `exportScene()` con notificación real (`Captura rápida PNG`), eliminando el handler muerto `screenshot`.
  - `#lab` y `#update` cierran al hacer clic en el fondo (*backdrop*), y `Escape` en `UI.onKey()` cierra `#help`, `#lab`, `#update` y `#tour` incluso cuando el foco está dentro de un `<input>`, `<select>` o `<textarea>`.

#### 4. Trazabilidad completa de muestras en Laboratorio
- **Corrección (`src/core/lab.ts`, `src/lab-sheet.ts`):**
  - `buildSample()` incluye `simTime` (resolución de 1 s), `region`, `reuse`, `cellularCi`, `spotFixed`, `shapedRadiusKm` y todos los parámetros del balance de enlace en `configHash`.
  - Se extrajo `buildLabSheetData(state, d, sample)` usada por `buildLabSheet()` para leer íntegramente órbita, arreglo, patrón exacto, enlace, sistema y haz conformado desde la muestra `sample` guardada (usando el estado vivo solo como respaldo cuando `sample === null`).

#### 5. *Drawers* responsivos en móvil (`≤ 760 px`)
- **Corrección (`index.html`, `src/styles.css`, `src/ui.ts`):**
  - Se reemplazó `.panel, .panel-tab { display: none; }` en `@media (max-width: 760px)` por paneles tipo *drawer* superpuestos (`z-index: 45`), botones de barra superior `#btn-mobile-orbit` / `#btn-mobile-antenna`, topbar compacta sin solapamiento del crédito y modales `#help`/`#lab` apilados en 1 columna.
  - En pantallas `≤ 760 px`, ambos paneles inician contraídos y abrir uno colapsa automáticamente el opuesto.
- **Pruebas y verificación (`tests/ux.test.ts`):** 4 nuevas pruebas automatizadas (**14 archivos / 61 pruebas aprobadas**), `npm run build` en verde y verificación visual en navegador (`1280×800` y `390×844`) con 0 errores de consola/WebGL.

---

### Tramo 6 — DevOps, aligeramiento del repositorio y lanzamiento Beta `v2.4.0-beta.1`

- **Commit:** `f6ac5d7` (`2026-11-24T19:32:18-05:00` / `2026-11-25T00:32:18Z`)

#### 1. Sincronización única de versiones (`scripts/bump-version.mjs`)
- **Corrección (`scripts/bump-version.mjs`, `package.json`, `src-tauri/Cargo.toml`, `src-tauri/tauri.conf.json`, `CITATION.cff`):**
  - Se creó `scripts/bump-version.mjs` con modos `--check` y `<version>` (soporte SemVer completo con sufijos `-beta.*`), sincronizando los 4 manifiestos (+ `Cargo.lock` si existe) y actualizando `date-released` en `CITATION.cff`.
  - Se agregaron los scripts `version:check` y `version:bump` en `package.json` y se sincronizó el proyecto a **`2.4.0-beta.1`**.

#### 2. Empaquetado portable limpio, lanzador C# compatible con beta y soporte SemVer en cliente
- **Corrección (`scripts/build-portable.mjs`, `scripts/build-launcher.ps1`, `portable/BeamLabLEO.cs`, `src/update.ts`, `public/versiones.js`, `public/versiones.html`):**
  - `build-portable.mjs` limpia `release/portable/` antes de construir, elimina la copia de HTML pesados a `docs/portable/`, soporta orden SemVer con prereleases (`2.4.0 > 2.4.0-beta.2 > 2.4.0-beta.1 > 2.3.4`), distingue `latest` (última estable `2.3.4`) y `latestBeta` (`2.4.0-beta.1`) en `docs/portable/versions.json`, y apunta las descargas de HTML/ZIP/instaladores a GitHub Releases.
  - `build-launcher.ps1` silencia `Write-Progress` en `Compress-Archive` para ejecuciones no interactivas en CI/consola y deja el ZIP en `release/` (fuera de git).
  - `portable/BeamLabLEO.cs` prioriza el archivo `BeamLabLEO-*.html` de versión SemVer más alta (incluyendo `-beta.*`) y usa `index.html` solo como respaldo (compatible con C# 5 / .NET Framework 4.0 `csc.exe`).
  - `src/update.ts` implementa `compare()` SemVer 2.0.0 completo y evalúa `latestBeta` únicamente cuando la instancia instalada ya está en canal beta; `public/versiones.js`/`.html` muestran insignias diferenciadas `beta` / `estable`.

#### 3. Aligeramiento del repositorio y CI/CD multiplataforma
- **Corrección (`.gitignore`, `docs/portable/`, `.github/workflows/desktop.yml`, `.github/workflows/deploy.yml`):**
  - Se excluyeron `docs/portable/*.html` y `docs/portable/*.zip` en `.gitignore` y se removieron los binarios portables históricos del índice git (`git rm --sparse`), manteniendo únicamente el manifiesto ligero `docs/portable/versions.json`.
  - `desktop.yml` añade el job previo `verify` (`bump-version.mjs --check`, `npm test`, `npm run build`), genera el paquete portable HTML + `BeamLabLEO.exe` + ZIP junto con `beamlab-leo.exe` y el instalador NSIS en Windows, compila `.dmg` (macOS Apple Silicon) y `.AppImage` + `.deb` (Linux Ubuntu), y publica etiquetas `-beta.*` como **Pre-release** (`prerelease: true`, `make_latest: false`).
  - `deploy.yml` exige `bump-version.mjs --check` y `npm test`, tomando los artefactos portables generados en `release/` durante el build.
- **Pruebas y verificación (`tests/release.test.ts`):** 5 nuevas pruebas verificando orden SemVer con beta, sincronía exacta de los 4 manifiestos, `BeamLabLEO.cs`, workflows `desktop.yml`/`deploy.yml` y estructura de `docs/portable/versions.json` (**15 archivos / 66 pruebas aprobadas**), además de `npm run build:portable` ejecutado con éxito en local.

#### 4. Corrección de síntesis conformada y despliegue web `2.4.0-beta.2` (`f9ad6f6`)
- **Causa raíz detectada tras `v2.4.0-beta.1`:** En modo **Conformada**, `prepareShapedSynthesis()` mezclaba el muestreo cercano y lejano en un único `thin(outside, 500)` y dejaba una franja sin muestrear en `(u, v)` para radios de `60–80 km`, permitiendo lóbulos espurios y cobertura `0 %`; adicionalmente, `measureSynthesis()` comparaba contra el pico sin factor de elemento (`cos^{2q}θ`) rechazando haces anchos (`350–400 km`), y `worker.onerror` no degradaba a cálculo síncrono en entornos sin Worker `Blob`/`data:`.
- **Corrección (`src/engine.ts`, `src/core/synthesis.ts`, `src/main.ts`, `src/ui.ts`, `tests/shaped.test.ts`):** Muestreo separado en guarda cercano (`300`) + campo lejano (`400`, `farMinR = maxInUv + 0.03`), normalización contra `peakRadiatedPower()`, respaldo síncrono en `App.synthesize()` y aviso claro cuando `n > 20` (`32×32`).
- **Despliegue web previo:** Se respaldó `25ce657` en `stable/v2.3.4-orig`, se actualizó a `2.4.0-beta.2` y se desplegó primero en `main` (GitHub Pages) para validación web antes de etiquetar los instaladores desktop/portables.

#### 5. Síntesis conformada en cualquier zona fuera de nadir dentro de la huella (`2.4.0-beta.3`)
- **Causa raíz detectada tras probar `beta.2` en web:**
  1. `peakRadiatedPower()` en `src/core/synthesis.ts` iteraba `u, v ∈ [-1, 1]` usando `grid.power[iv*n + iu]`, pero `patternFromWeights` usa `half = 2.2`, por lo que leía potencia de `[-2.2, +2.2]` comprimida sobre `[-1, 1]`.
  2. La exclusión de `farOutside` usaba un círculo en `(u, v)` centrado en `center`, pero un círculo sobre la Tierra proyecta una elipse comprimida al escanear a `45°–60°`: los puntos de la elipse quedaban sin suprimir en `farOutside`, permitiendo lóbulos espurios fuera de la zona y cobertura `0 %` en zonas fuera de nadir (incluso a `48°` dentro de la huella).
  3. `main.ts` y `engine.ts` evaluaban visibilidad con `ang.w` aproximado en lugar de `elevationAngle(sat.rEcef, lat, lon)`.
- **Corrección (`src/core/synthesis.ts`, `src/engine.ts`, `src/main.ts`, `tests/shaped.test.ts`):**
  - `peakRadiatedPower()` indexa la grilla con `[-grid.half, +grid.half]`.
  - `prepareShapedSynthesis()` proyecta cada muestra `(u, v)` a geodésica con `beamGroundPoint()`, excluye únicamente puntos dentro del radio geodésico `(radiusKm + edgeKm) / R_EARTH`, y penaliza también direcciones sobre el cielo más allá del horizonte (`gp === null`).
  - `elevationAngle()` verifica visibilidad real sobre el horizonte tanto al posicionar/sintetizar en `main.ts` como en `engine.ts`.
  - Pruebas añadidas en `tests/shaped.test.ts` verificando convergencia (`coverage >= 75 %`) desde `0°` hasta `~59.5°` de nadir en todos los cuadrantes (`60–350 km`) y rechazo de cara oculta (**15 archivos / 68 pruebas aprobadas**).

#### 6. Catálogo de satélites Starlink (V1.0–V3) y flota GEO Amazonas (`2.4.0-beta.4`)
- **Cambios (`src/core/presets.ts`, `index.html`, `src/ui.ts`, `src/main.ts`, `src/scene.ts`, `src/core/regions.ts`, `tests/presets.test.ts`):**
  - Se añadieron las 5 generaciones Starlink (`STARLINK-1007` NORAD 44713, `STARLINK-2150` 47751, `STARLINK-3005` 49131, `STARLINK-5241` 55623, `STARLINK-30001` 55693, `STARLINK-31005` 58695 DTC, `STARLINK-V2-SIM-01 / 02`, `STARLINK-40001` V3 y `STARLINK-40012` V3 VLEO 350 km) y la flota GEO de Hispasat (**Amazonas 2** 72°O NORAD 35942, **Amazonas 3** 61°O 39078, **Amazonas 5** 61°O 42934 y **Amazonas Nexus** 61°O 55508) agrupadas en `<optgroup>` en `#orbit-preset`.
  - Se amplió `#altitude` hasta `36 000 km`, `fmtPeriod()` formatea períodos largos en horas (`23.93 h` en GEO), `orbitForPreset()` posiciona ranuras GEO en el ecuador (`geoLonDeg`), `SceneView` escala la cámara (`maxDistance = 140`) y el modelo satelital a distancia orbital GEO, y `buildGroundCells()` aporta celda centroide cuando el tamaño del haz supera al polígono regional.
  - Pruebas añadidas en `tests/presets.test.ts` (**16 archivos / 72 pruebas aprobadas**).

#### 7. Realismo visual y físico de la huella en modo Celular + fix `.btn.mobile-only` (`2.4.0-beta.5`)
- **Causa raíz detectada en captura del usuario (`STARLINK-3005`, `16×16`, Perú):**
  1. `maskGainMap()` aplicaba un recorte binario al polígono político de la región, cortando la huella en seco a lo largo de la frontera.
  2. Con `430` haces (`> 400`), el `GainMap` bajaba a `192×192` (~3 téxeles por celda), generando pixelado y franjas moiré agravadas por mezcla aditiva saturada y el filtro lineal entre colores vecinos en el shader.
  3. Sin acotamiento fuera de frontera, los haces rasantes (`15°–25°` elevación en el norte de Perú) se alargaban radialmente (`1/sin(elev)`) formando púas de 250–350 km.
  4. Adicionalmente, `.btn { display: inline-flex }` en `src/styles.css` sobrescribía `.mobile-only { display: none }`, haciendo visibles los botones móviles `Órbita` y `Antena` en escritorio.
- **Solución aplicada (`src/core/array.ts`, `src/core/regions.ts`, `src/engine.ts`, `src/scene.ts`, `src/styles.css`, `index.html`, `tests/beamforming.test.ts`, `tests/ux.test.ts`):**
  - `computeGainMap(..., 'max')` ahora evalúa espacialmente por bounding box de cada haz, permitiendo subir el mapa celular a **`512×512`** (`384` si `> 900` haces), añade envolvente suave por lóbulo (`lobeFade`) alrededor de `-3..-5.8 dB` y atenúa suavemente el handoff entre celdas (`seam`).
  - `distanceToPolygonKm()` y el *feather* geodésico en `maskGainMap()` sustituyen el recorte binario por un desbordamiento RF cúbico suave (`40–110 km` fuera de la frontera según HPBW), preservando íntegros los haces únicos amplios (`beamCount <= 4` como Amazonas GEO o disco visible).
  - Shader celular (`uCellular`) en `src/scene.ts` usa mezcla translúcida equilibrada (preservando el relieve debajo), atenuación rasante cerca del limbo (`cellHorizon`), sin contorno `fract()` ruidoso en mallas densas, y anillos `-3 dB` sutiles cuando `beams.length <= 60`.
  - Corregido `.btn.mobile-only, .mobile-only` en `src/styles.css` y verificadas visualmente las vistas `16×16`, `8×8` y `Amazonas 3` en Chromium `1280×720` (**16 archivos / 74 pruebas aprobadas**).

#### 8. Perfiles realistas Amazonas GEO, cobertura Américas/Atlántico, síntesis regional y ciudades del Perú (`2.4.0-beta.6`)
- **Problemas corregidos en satélites geoestacionarios (`35 786 km`, disco terrestre `±8.7°`, `sin θ ≤ 0.151`):**
  1. `GainMap` cubría todo `[-1, 1]²`, dedicando menos del `2 %` de sus téxeles al planeta en GEO y rompiendo la nitidez en `puntual`, `celular` y `conformada`.
  2. `snapToRegion()` usaba `elementsOverPoint` con inclinación `0.05°`, desplazando erróneamente el satélite GEO `90°`, y `prepareShapedSynthesis()` intentaba muestrear `±6500 km` con paso fino fijo.
  3. Faltaban regiones reales públicas de Hispasat Amazonas (`latam`, `americas`, `atlantic`), selector de longitud GEO libre y selector de ciudades peruanas para apuntado/síntesis.
- **Solución implementada (`src/core/regions.ts`, `src/core/presets.ts`, `src/core/array.ts`, `src/scene.ts`, `src/state.ts`, `src/engine.ts`, `src/main.ts`, `src/ui.ts`, `index.html`, `tests/presets.test.ts`, `tests/shaped.test.ts`):**
  - Se añadieron `latam`, `americas`, `atlantic` (`REGIONS`), `distanceToPolygonKm()`, `PERU_CITIES` (13 ciudades principales del Perú) y perfiles de carga útil realistas por defecto para **Amazonas 2** (`72°O` Ku Américas), **Amazonas 3** (`61°O` Ka HTS LatAm), **Amazonas 5** (`61°O` ~34+ haces Ka HTS `2.90 λ` sobre Latinoamérica) y **Amazonas Nexus** (`61°O` Ku HTS + DTP Américas/Atlántico/Groenlandia), con restauración automática de parámetros LEO al volver a satélites LEO.
  - Se añadió zoom dinámico `uvHalf` en `computeGainMap()` + uniform `uGainHalf` en `SceneView`, mayor resolución angular en `computeBasePattern`, `patternFromWeights` (`half = 0.36` si `q >= 15`) e integración `NTH = 360`, además de síntesis conformada **circular** adaptada a GEO y **poligonal** sobre regiones reales (`#shape-region`) y longitud GEO ajustable (`#geo-controls` + `geoOrbitAtLongitude()`).
  - Verificado con **16 archivos / 77 pruebas** en verde e inspección visual en Chromium `1280×720` (`Amazonas 5`, `Amazonas Nexus`, `Arequipa`, síntesis `LatAm` y `Cusco`).

#### 9. Perfiles reales de servicio, autoapuntado dinámico LEO en ruta y textura terrestre 4K (`2.4.0-beta.7`)
- **Problemas corregidos:**
  1. Todos los satélites iniciaban en modo `cellular` o dejaban habilitados modos ajenos a su carga útil real (p. ej., `cellular` en **Amazonas 2** de TV DTH/FSS o `TV / Global` en **Starlink** LEO).
  2. Al seleccionar presets Starlink, la simulación permanecía estática o con malla hasta el horizonte (`0°`) sin seguir continuamente ciudades/países a lo largo de su órbita real.
  3. La textura diurna `public/assets/earth_day.jpg` en `2048×1024` perdía definición al acercar el globo en región peruana o asiática.
- **Solución implementada (`src/core/presets.ts`, `src/core/regions.ts`, `src/core/coverage.ts`, `src/engine.ts`, `src/main.ts`, `src/ui.ts`, `src/scene.ts`, `src/state.ts`, `index.html`, `public/assets/earth_day.jpg`):**
  - **Perfiles de carga útil reales (`allowedModes`, `modeLabels`, `serviceSummary`, `#strict-service`):**
    - **Amazonas 2 (`72°O`):** TV DTH/FSS Ku y C únicamente (`['shaped', 'spot', 'global']`, sin `Multihaz HTS/celular`), sintetizando automáticamente Américas en `130 W` y `25 MHz` (margen `+0.3 dB`).
    - **Amazonas 3 (`61°O`):** arranca en `TV / Conf.` (`110 W`, `25 MHz`) sobre Latinoamérica con opción `Multihaz HTS` Ka desbloqueada.
    - **Amazonas 5 (`61°O`)** y **Amazonas Nexus (`61°O`):** arrancan en `Multihaz HTS` (`100 MHz`) sobre Latinoamérica (`Ka 20 GHz`) y corredor Américas/Atlántico (`Ku 12 GHz`), respectivamente.
    - **Starlink V1.0 / V1.5 / V2 Mini / V3:** restringidos por defecto a `['cellular', 'spot']` (`Multihaz LEO`, sin DTH/Global), con **STARLINK-31005** operando Direct-to-Cell móvil en **banda S (`2.2 GHz`, `25 W`)** etiquetado como `Celular DTC`. Conmutador **Solo servicios reales** (`#strict-service`) permite desbloquear los 4 modos en modo laboratorio cuando el usuario quiera experimentar.
  - **Seguimiento dinámico continuo en ruta Starlink (`region: 'visible'`, `#spot-auto`, `WORLD_CITIES`, `nearestVisibleCity()`):** todos los Starlink operativos inician reproduciendo su órbita real inclinada (`53.0°`, `53.2°`, `97.3°`, `43.0°`) con huella activa continua en todo el recorrido (`≥ 25°` de elevación operativa en `beamsVisibleLattice()`) e identificando dinámicamente la ciudad servida (`WORLD_CITIES`, 50 ciudades globales).
  - **Textura terrestre 4K (`4096×2048`):** reemplazada `public/assets/earth_day.jpg` (`820 567` bytes) a partir de NASA Blue Marble Next Generation, más *anisotropy* hasta `16×`, *mipmaps* trilineales y mayor contraste relieve/costa en `src/scene.ts`.
  - Verificado con **16 archivos / 79 pruebas** en verde e inspección visual en Chromium `1280×720` (`Amazonas 2`, `STARLINK-3005`, `STARLINK-31005` y modo laboratorio desbloqueado).

#### 10. Sección dedicada «Escenarios» LTE y 5G del informe técnico (`2.4.0-beta.8`)
- **Alcance e integración modular sin alterar el simulador base (`src/core/orbit.ts`, `src/core/link.ts`, `src/core/regions.ts`, `src/core/scenarios.ts`, `src/core/presets.ts`, `src/state.ts`, `src/engine.ts`, `src/scene.ts`, `src/ui.ts`, `src/main.ts`, `index.html`, `src/styles.css`, `tests/scenarios.test.ts`):**
  - El arranque por defecto (`defaultState().scenarioId = null`) permanece intacto; el botón **`Escenarios`** (`#btn-scenarios`, tecla `E`) despliega el panel lateral `#scenarios-drawer` (colapsando `#panel-orbit` sin solapar `#dock`) y el botón **`Salir`** restaura por completo el modo libre.
  - **Observador por defecto:** **Quilca, Arequipa (`16.7° S, 72.4° O`)**, agregado también a `PERU_CITIES`, `WORLD_CITIES` y selectores de ciudades, con selector rápido a `Lima (MTC)`, `Arequipa` y `Cusco`.
  - **Cálculo orbital y de enlace ampliado:** `observerLookAngles()` (azimut, elevación, $\rho$, retardo $\tau = \rho/c$), `radialDoppler()` (diferencia centrada $\Delta t = 2\text{ s}$, Ec. 24), `computePassWindows()` (ventanas `0°/10°/20°/30°`), `elementsForPassPeak()` y utilidades de reflector parabólico (`reflectorGainDbi()`, `reflectorHpbwDeg()`, `fsplDb()`).
  - **Escenario A — Amazonas 5 (Backhaul GEO, Hispasat, NORAD 42934):** `61° O`, `r_s = 42 164 km`; desde Quilca reproduce `A = 35.06°`, `E = 66.40°`, `ρ = 36 241.92 km`, `τ = 120.89 ms`, reflector `D = 3 m` (`48.94 dBi`, `θ₃dB ≈ 0.58°`), `FSPL = 205.22 dB`, `P_R = -112.28 dBW` (`C/N = 19.00 dB`, `C/N₀ = 94.56 dBHz` en `12 GHz / 36 MHz`) y conmutación a **34 haces puntuales en Ka (`20 GHz`)**.
  - **Escenario B — STARLINK-11200 [DTC] (LTE Directo, NORAD 60310, `2024-133K`):** órbita LEO `362.83 km`, `53.1602°`, paso máximo `37.16°` sobre Quilca (`ρ_min = 574.91 km`, ventana `≥10° ≈ 5.57 min`), selector **`Ref. 2 GHz` (`180 kHz`)** / **`PCS G` (`1910–1915 / 1990–1995 MHz`)**, Doppler `±42.26 kHz` a `±2.5 min`, modo de haz móvil vs celda fija con indicador de *handover* y trazado del recorrido **Entel–Starlink (Quilca → Lima)**.
  - **Escenario C — Modelo 5G NR-NTN Transparente (3GPP Release 17, TS 38.300):** selector **`n255` (L)** / **`n256` (S)**, doble enlace 3D simultáneo (**enlace de servicio `NR-Uu`** hacia Quilca + **enlace de alimentación `Ka 28 GHz`** hacia Pasarela NTN Lima) con retardo acumulado $\tau_{\text{total}}$, e indicador interactivo **SIB19** (precompensación de efemérides y avance temporal).
  - **Diagrama visual de ruta y marcadores 3D:** pines y enlaces 3D en `SceneView` (`observerPin`, `gatewayPin`, `serviceLinkLine`, `feederLinkLine`) + tarjeta de bloques extremo a extremo señalando tramos radio espaciales y ubicación de la estación base (`tierra` vs `órbita` vs `repetidor transparente`).
  - Verificado con **17 archivos / 83 pruebas** en verde e inspección visual en Chromium `1280×720`.

#### 11. Coherencia entre escenarios, dock y laboratorio (`2.4.0-beta.9`)
- **Origen:** observaciones del informe técnico del curso (Comunicaciones Móviles y Satelitales, 2026-2) al documentar la beta 8.
- **Dock vs. panel de escenarios (`src/ui.ts`, `src/core/scenarios.ts`, `src/styles.css`):** con un escenario activo, la línea de balance del dock antepone `ESC. X: C/N … · C/N₀ …` (presupuesto propio del escenario) y marca el resto como `genérico`; el badge del presupuesto dice `Modelo genérico`. El tooltip da el resumen completo (`scenarioLinkSummary()`: tramo, PIRE, G/T, C/N₀, C/N y ancho de banda). `ScenarioTelemetry` incorpora `bandwidthHz` y `linkLabel`.
- **Laboratorio (`src/core/lab.ts`, `src/lab-sheet.ts`):** `LabSample.scenario` guarda escenario, variante, observador, tramo, elevación, azimut, ρ, τ, FSPL, Doppler (residual y bruto), PIRE, G/T, C/N₀, C/N, ancho de banda y estado SIB19. El CSV agrega 17 columnas (`scenario_id` … `sc_sib19`) antes de `notes`; la ficha PNG/PDF incluye el bloque «Escenario» y rotula el enlace del dock como modelo genérico. El `configHash` incluye el escenario. Las sesiones anteriores (sin `scenario`) se siguen cargando y los ids desconocidos se rechazan.
- **SIB19 (`src/core/scenarios.ts`):** `sib19Status()` muestra siempre Doppler bruto → residual (factor `SIB19_RESIDUAL_FACTOR = 0.002`); con SIB19 apagado indica cuánto quedaría con la precompensación. Si |f_D| < 1 kHz (pico del pase) avisa que conviene usar −2,5 min o +2,5 min. La celda Doppler muestra `residual (bruto …)`.
- Verificado con **17 archivos / 86 pruebas** en verde, `tsc --noEmit`, `vite build` e inspección en Edge headless `1600×900` (escenarios A y C, muestra + CSV + ficha PNG).

#### 12. Correcciones de la auditoría técnica (`2.4.0-beta.10`)
- **Origen:** auditoría completa de la `2.4.0-beta.9` (15 hallazgos; resumen y estado en `docs/auditoria.md`).
- **Enlace (`src/core/link.ts`):** `MODCODS` usa `minEsN0Db` de ETSI EN 302 307-1 V1.4.1 Tabla 13 y EN 302 307-2 V1.1.1 Tabla 20a (64APSK 5/6 = 16,55 dB) y añade 8PSK 3/5. Se calcula `Es/N0 = C/N0 − 10·log10(Rs)` con `Rs = B/(1+α)` y `DEFAULT_ROLLOFF = 0.05`; la capacidad es `Rs·η`. `LinkResult` expone `esN0Db`, `symbolRateMsps` y `rolloff`; la capacidad del dock muestra Es/N0 y Rs en el tooltip.
- **Escenario C (`src/core/scenarios.ts`):** `NTN_SERVICE_TX_POWER_W = 25` y `NTN_SERVICE_TX_GAIN_DBI = 28.5`; el C/N ya no cambia con el deslizador genérico.
- **Tauri (`src/save.ts`, `src-tauri/src/lib.rs`):** `save_export` recibe `tauri::ipc::Request` con cuerpo binario y el nombre en cabecera (`encodeURIComponent`); `installExternalLinkHandler()` abre los `target="_blank"` con `openUrl`. Se quitó `@tauri-apps/plugin-dialog` del frontend.
- **CI (`.github/workflows/*`):** nuevo `ci.yml` (lint, tipos, pruebas, build y `cargo check`); acciones fijadas por SHA; `desktop.yml` ya no compila la web dos veces (`tauri.ci.conf.json` en Windows); `deploy.yml` inserta la CSP con `scripts/inject-csp.mjs`.
- **Calidad:** `eslint.config.js` y `.prettierrc.json`; `npm audit` sin avisos (vite 7.3.8, vitest 5.1.2, katex 0.19.1, dompurify 3.5.1).
- **Ficha:** «Limita: subida/bajada».
- **Releases:** HTML y ZIP portables de 2.3.1–2.3.4 recuperados del historial y adjuntos a sus releases; `versions.json` apunta a esas URL.
- No se reescribe el historial de git (hallazgo 14).
- Verificado con **17 archivos / 88 pruebas** en verde, `eslint .`, `tsc --noEmit`, `vite build` con CSP e inspección en Edge headless.

#### 13. Rendimiento: límite de FPS y modo puntual (`2.4.0-beta.11`)
- **Origen:** con el tope en 120 FPS, la versión portable y la web daban unos 72 FPS en un monitor de 144 Hz con una Radeon RX 9070 XT.
- **Limitador (`src/frame-pacing.ts`, `src/main.ts`):** `nextFrameDeadline()` avanza el plazo desde el anterior (`plazo + 1000/tope`) con 2 ms de tolerancia y sin ráfagas de recuperación. Antes se usaba `t + intervalo`: a 144 Hz (6,94 ms) con tope 120 (8,33 ms) se saltaba uno de cada dos cuadros. Error presente desde la 2.3.
- **Métricas del haz (`src/engine.ts`):** con el autoapuntado de la beta 7 los haces se reapuntan cada 16 ms. `computeMetrics` ya no corre en cada reapunte, sino cada `METRICS_INTERVAL_MS = 110` ms, salvo cambio explícito de configuración o de haz activo.
- **Máscara de huella:** `circleUvBox()` calcula el recuadro (u, v) del círculo de la máscara (72 puntos del borde) y anula sin trigonometría los píxeles de fuera. Si la huella pasa el horizonte del satélite, el recuadro incluye el tramo del horizonte que cae dentro de ella; solo si no se puede acotar se recorre el mapa completo.
- **Cuantización (`src/core/quant-job.ts`, `src/workers/quant.worker.ts`):** patrón cuantizado e ideal (97×97 o 129×129), cortes de 481 puntos y directividades en un Web Worker. El primer cálculo y los cambios explícitos siguen siendo síncronos; sin worker (pruebas, webviews restrictivos) todo corre en el hilo principal.
- **Medición (Edge, Radeon RX 9070 XT, 3440×1440, modo puntual, 15–20 s sin límite):** cuadros de más de 33 ms: 27 → 0; peor cuadro: 50 → 22,5 ms. Con tope 120 en el monitor de 144 Hz: 64 → 119 FPS.
- Verificado con **18 archivos / 93 pruebas** (limitador a 144/165/240 Hz, máscara idéntica píxel a píxel con y sin recuadro en siete instantes del pase, incluido el cruce del horizonte, cálculo cuantizado asíncrono), `eslint .`, `tsc --noEmit` y `vite build`.

#### 14. Laboratorio para el curso (`2.4.0-beta.12`)
- **Origen:** informe técnico del curso Comunicaciones Móviles y Satelitales (UCSP, 2026-2): el modo laboratorio debía complementar los Laboratorios 1, 2 y 3 del docente sin cambiar su forma de trabajo.
- **Prácticas (`src/core/course-labs.ts`, `src/ui.ts`, `index.html`):** `COURSE_SATELLITES` con apogeo, perigeo e inclinación de stuff in space; `lab1RowFromOrbit()` (tipo de órbita con `classifyOrbit()`), `lab2Table()` (vis-viva y velocidad del propagador en el radio pedido con `speedAtRadius()`) y `lab3Row()` (geometría con `observerLookAngles()`, inclinación del LNB, antena recomendada para una portadora de −120 dBW con η = 0,65 y 0,5 dB de tolerancia, C/N en 36 MHz con la T_SYS del terminal). Cada práctica exporta CSV (`practiceToCsv()`) y ficha (`buildPracticeSheet()`).
- **Autenticación (`src/core/lab.ts`, `src/lab-store.ts`):** `LabSession.studentCode`, `practices` y `verification`; `sessionVerificationCode()` resume autor, código, sesión, muestras y filas; `importJson()` devuelve `ok`, `modified` o `unsigned`. Las sesiones anteriores se siguen cargando.
- **CSV de muestras:** 19 columnas nuevas (`dl_fspl` … `link_elev_deg`, `author`, `student_code`, `verification_code`); 91 en total.
- **Escena (`src/scene.ts`):** `fitOrbit()` encuadra la elipse completa de las órbitas HEO usando el vector excentricidad.
- **Correcciones encontradas al verificar con Python:** `computeMetrics()` busca el lóbulo lateral después del primer nulo (Hann 16×16 al nadir: −31,95 dB, igual que el cálculo independiente); `setMode('cellular')` y `setRegion()` solo reubican el satélite si el centro de la región queda bajo 20° de elevación (10° en GEO) y lo avisan.
- Verificado con **19 archivos / 102 pruebas**, `eslint .`, `tsc --noEmit`, `vite build` e inspección en Edge (prácticas, HEO, fichas, CSV y recarga del JSON con edición detectada).

---

## Constancia de respaldos, aligeramiento y artefactos en local

Para trazabilidad y recuperación inmediata ante cualquier eventualidad:
1. **Repositorio local (`C:\Users\Jhorel Cornejo\.gemini\antigravity\scratch\beamlab-leo`):**
   - **Versión estable original intacta:** rama `stable/v2.3.4-orig` en commit `25ce657` (`v2.3.4`), preservada en local y en GitHub junto con el tag/Release `v2.3.4`.
   - **Versión estable verificada (Tramos 0–2) intacta:** rama `stable/v2.3.4-tramo2` y tag `checkpoint-tramo-2` en commit `62d3b68`.
   - **Ramas por tramo preservadas localmente:** `fix/tramo-1-beamforming-3d` (`d084261`), `fix/tramo-2-rf-physics` (`62d3b68`), `sec/tramo-3-tauri-xss` (`6342a30`), `perf/tramo-4-worker-render` (`1808e62`), `ux/tramo-5-mobile-lab` (`a774846`) y `rel/tramo-6-devops-beta` / `beta` (`f6ac5d7` + commit de documentación).
   - **Historial previo de `docs/portable/`:** al aligerar la rama `beta` (`git rm --sparse` de los `.html` y `.zip` en `docs/portable/`), los commits históricos en `main` (`25ce657`) y `stable/v2.3.4-tramo2` (`62d3b68`) siguen conservando las referencias originales en local y en GitHub Releases (`v2.3.1`–`v2.3.4`).
2. **Artefactos portables compilados localmente (carpeta `release/`, excluida de git por `.gitignore`):**
   - `release/portable/BeamLabLEO-2.4.0-beta.1.html` (4,38 MB, SHA-256 registrado en `docs/portable/versions.json`).
   - `release/portable/BeamLabLEO.exe` (lanzador .NET Framework compilado localmente).
   - `release/BeamLabLEO-2.4.0-beta.1-portable.zip` (2,37 MB, paquete portable completo).

---

## Invariantes que cualquier cambio futuro debe respetar

1. **Oclusión terrestre en dos capas coherentes:** La visibilidad de superficie se evalúa con $\mathbf{N} \cdot (\mathbf{S} - \mathbf{P}) > 0$ tanto en `src/core/orbit.ts` (`elevationAngle`, `raySphere`) como en el *fragment shader* de `src/scene.ts`. Nunca usar máscaras CPU para tapar errores de proyección del shader.
2. **Snapshots inmutables en `GainMap`:** Todo `GainMap` fijo a Tierra debe portar `snapshot` con el `(satEcef, frame)` usado al generarlo para que la escena pueda interpolar a 60–120 FPS sin deslizamiento de huellas.
3. **Ausencia de haz = `EMPTY_GAIN`:** Con `beams.length === 0` (salvo `global`) o `shaped` sin sintetizar, `gainMap` debe ser `EMPTY_GAIN` (`max = 0`).
4. **Invariantes RF:** `quantize*` aplica cuantización discreta antes de residuales continuos; `gridDirectivity` incluye $\cos^{2q}\theta$ en numerador y denominador sobre el disco visible; `marginDb < 0` equivale exactamente a `outage === true`.
5. **Invariantes de seguridad:** Cero `innerHTML` en `src/` y `public/versiones.*`; Tauri usa `save_export` con diálogo en Rust y sin `opener:allow-open-path`; `LabStore` pasa siempre por `validateLabSession`; `Actualizar.ps1` aborta sin SHA-256 válido.
6. **Invariantes de rendimiento:** `patternFromWeights` se mantiene factorizado en 2 pasos 1D; `Engine.compute()` no ejecuta `computeGainMap` con `showGain === false`; `SceneView` no activa `preserveDrawingBuffer` y `dispose()` libera listeners, controles y recursos WebGL.
7. **Invariantes de UX y Laboratorio:** Toda expresión matemática en `index.html` usa `.math[data-tex]` o `.math-inline[data-tex]`; `buildLabSheetData` prioriza siempre los datos del `sample` histórico sobre el estado vivo; en `≤ 760 px` los paneles laterales permanecen accesibles como *drawers* mutuamente excluyentes.
8. **Invariantes de versionado y CI:** Los 4 manifiestos (`package.json`, `Cargo.toml`, `tauri.conf.json`, `CITATION.cff`) deben coincidir siempre (`node scripts/bump-version.mjs --check`); `docs/portable/` solo versiona `versions.json`; las etiquetas `-beta.*` deben publicarse como pre-release sin sobreescribir el release estable `v2.3.4`.

---

## Hoja de ruta ejecutada

| Tramo | Alcance resumido | Estado |
|---|---|---|
| **Tramo 0–2** | Tipado estricto, eliminación de código muerto, corrección 3D (`spot`, `cellular`, `global`, `shaped`), rigor RF/enlace y modelo C/I co-canal | Completado (`62d3b68`) |
| **Tramo 3** | Seguridad: diálogo nativo en Rust (`save_export`), CSP producción vs `devCsp`, eliminar `innerHTML` en `ui.ts` y `versiones.html`, SHA-256 *fail-closed* en `Actualizar.ps1`, neutralizar CSV injection | Completado (`791afdf`) |
| **Tramo 4** | Rendimiento: quitar `preserveDrawingBuffer`, saltar `computeGainMap` si `!showGain`, precomputar `cx/sx` en `patternFromWeights`, Web Worker para `synthesizeCoverage`, `SceneView.dispose()` completo | Completado (`b795140`) |
| **Tramo 5** | UX, Laboratorio y Móvil: KaTeX inline en `index.html`, diferenciar cámaras `Tierra`/`Satélite`/`Seguir`, cierre global con `Escape`, `#btn-shot` PNG real, `configHash` completo y `buildLabSheetData`, *drawers* móviles (`≤ 760 px`) | Completado (`0eba8b9`) |
| **Tramo 6** | DevOps/CI y Releases: `bump-version.mjs`, corrección de `build-launcher.ps1` y `BeamLabLEO.cs`, aligeramiento de `docs/portable/`, validación en `desktop.yml`/`deploy.yml`, publicación **beta** `v2.4.0-beta.1` | Completado (`f6ac5d7`) |

### Decisiones y preferencias aplicadas
- **Capacidad celular (Tramo 2):** Mostrar **Cap. clúster** y **Cap. agregada** por separado + conmutador para activar/desactivar el modelo de **C/I co-canal** (`28599b1`).
- **Estrategia de ramas y versiones:** Conservar `2.3.4` estable en `main` (`25ce657`) y `checkpoint-tramo-2` (`62d3b68`), y publicar la versión unificada como pre-release **`v2.4.0-beta.1`**.
- **Política de `docs/portable/` (Tramo 6):** Se aligeró la rama retirando los binarios `.html` y `.zip` hacia GitHub Releases, conservando `docs/portable/versions.json` en git y dejando constancia de los artefactos y puntos de recuperación en local.
