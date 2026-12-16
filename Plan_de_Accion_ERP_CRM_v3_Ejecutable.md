# Plan de Acción Ejecutable — Multiwork 2.0 (v3, condensado)

**Fecha:** 28 Sep 2026
**Reemplaza:** la secuenciación de `Plan_de_Accion_ERP_CRM_v2.md` (Fases 0–14 + Tracks A/B/C + Prioridades P0–P4). El v2 se mantiene como catálogo de referencia de capacidades a largo plazo; este documento es el que se ejecuta.

---

## Estado real al 15 Dic 2026 (actualizado; la base original es del 2 Dic, verificada contra repo y specs)

Entre el 28 Sep y hoy el trabajo se fue a una **revalidación pantalla por pantalla de la migración** (specs `v2-NN-sr-*` en `mw-back/specs`, ~212 archivos, ~490 commits en mw-back), no a las Etapas de este plan. La numeración `v2-NN` quedó con dos series mezcladas: `tests/correcciones` (las de este plan) y `sr` (screen review).

| Etapa | Estado | Evidencia |
|---|---|---|
| **0 — Blindar** | **Mayormente hecha** | Tests nómina RRHH v2-01 a v2-09 (Implementado, incl. correcciones de bugs); tests facturación v2-10/v2-12; activos fijos v2-35; revalidaciones de Bancos, Contabilidad, Impuestos, Inventario, POS, Hospital; ensayo de despliegue en 6 bases (1 dic). |
| 0 — pendientes | **Abiertos** | (a) verificación en navegador de Bancos y Activos Fijos: **HECHA el 2026-12-15** (20 pantallas abren sin errores propios; buscadores, cargar e imprimir registros reales, Libro de Bancos con Excel y PDF en visor, Conciliación con totales y Resumido/Detallado/Excel, Pagos CxP, 6 reportes de Activos Fijos y 14 formularios con guardar vacío sin llamar al back; en `fc_dipharma` faltaba `06.02.004` del usuario 1 y se insertó; "Aplicar depreciación" rechaza con datos de prueba sin cuentas, por diseño); (b) política de backups RPO/RTO + restore test: **EJECUTADA** (marcado por el usuario el 2026-12-15; scripts en `mw-back/scripts/backup/`); (c) las 7 pantallas ocultas de RRHH: **decidido el 2026-12-15, se conservan ocultas** (campo: dailyReport, dailyPayroll, seventhDay; oficina: biweeklyPayroll, deductionBiweekly) y se reactivan por cliente; attendanceControl queda pendiente (reloj marcador) y vacationPayroll oculta (parte de la planilla quincenal administrativa). Las 7 con rutas desmontadas por seguridad (back y front); se vuelven a montar al reactivarlas. |
| **1 — Fundaciones** | **Implementada; falta el gate** | Hecho: RBAC con roles (ERP-CRM-13, `/admin/roles`, 7 roles base con `seedRoles.js`), historial de cambios de un registro (ERP-CRM-12), centros de costo A a E2 (ERP-CRM-14) y períodos de Caja revisados (2026-12-15: único hueco, el cierre del día del restaurante, corregido y probado). **Pendiente del gate:** asignar roles a usuarios reales y probarlos con 2 o más perfiles distintos, rol Hospital (no está entre los 7 base) y configurar centros de costo (`cc_control`, dimensiones y centros) en las 6 marcas. |
| **2 — SAR e-factura** | **Investigada, en vigilancia** (2 dic 2026) | ERP-CRM-01: ninguna de las 6 marcas recibió notificación del SAR; no hay calendario, especificación técnica, sandbox ni exigencia de software homologado. Sin código por ahora. Informe: `mw-back/specs/migration-review/erp_crm_sar_factura_electronica.md`. |
| **3 — ERP core** | Implementada con dobles/API; falta prueba con archivos reales | Estados de cuenta bancarios (ERP-CRM-20) y reglas y lotes (ERP-CRM-21), verificados por API en `fc_dipharma` y en pantalla; esperan las copias de Dipharma y el `.xls` real para la prueba completa. |
| **4 — CRM 360** | Implementada | Vista 360 (ERP-CRM-15), cobranza asistida (16), pipeline de ventas con recordatorios, aviso y ciclo de venta (17). |
| **5 — RRHH a `modules/`** | Migrada la parte que usa el front | Planillas, empleados, asistencia, vacaciones, permisos, incapacidades, planes de pago, reportes y catálogos con paridad exacta contra el legacy; pantallas ocultas conservadas y con rutas desmontadas. El front ya apunta a las rutas nuevas. |
| **6 — Aprobaciones / 7 — Integraciones** | Implementadas | Aprobaciones de compras (ERP-CRM-18) y adjuntos en Google Drive (ERP-CRM-19, verificada contra Drive real el 2026-12-04). Antes de usar Drive con una marca: publicar la app OAuth "En producción". |

**Gate de salida de la Etapa 0, Nivel A verificado en navegador (2026-12-15, confirmado por el usuario):** nómina, facturación, contabilidad, impuestos, inventario, caja, bancos y CxC/CxP fueron probados en pantalla por el usuario durante las revisiones, con mejoras visuales en el camino. Queda aparte la prueba de Estados de Cuenta bancarios (esperan las copias de Dipharma).

**Bugs de RRHH de la Etapa 0 (2026-12-15):** `biweeklys` corregido (`fnDisableDocument` apuntaba a `rrhh/catalogs/overtimes`; ahora a `rrhh/process/byweeklies`; la pantalla sigue oculta con su ruta desmontada). `defaultValues` era un placeholder sin back ni persistencia: se quitó su tarjeta y su ruta (queda 404) junto con la tarjeta de quincenas en Ajustes de RRHH; los archivos se conservan.

**Restore test del respaldo (2026-12-15, confirmado por el usuario):** la restauración de un backup de MySQL se probó y funciona correctamente. Con esto la política de backups cumple el gate de salida de la Etapa 0 (documentada y probada al menos una vez con restore real). El script de prueba (`mw-back/scripts/backup/`, con verificación de checksum, conteos y registro) y el instructivo (`instructivo-despliegue-backups.md`) quedan como procedimiento para repetirla periódicamente. No se anotaron aquí la base restaurada, el checksum ni los conteos de esa corrida.

**Despliegue de la base de datos (2026-12-15, confirmado por el usuario):** la migración de permisos, los campos nuevos, la eliminación de campos viejos (`company_id`, `int_id`...) y las tablas nuevas ya están ejecutadas en todas las bases, incluidas `fc_provasa` y `fc_hiperlimpieza` (confirmado por el usuario el 2026-12-15). Queda el despliegue del back y el front.

**Bloqueo transversal:** los specs `sr` están "Implementado (pendiente de aprobación)" y **ningún cambio de la migración v2 está en producción**. El orden de scripts está en `mw-back/specs/despliegue-produccion-orden-de-scripts.md`. Desplegar es el cuello de botella real antes de abrir etapas nuevas.

**Próximo paso recomendado (15 dic):** (1) cerrar el gate de la Etapa 1: asignar roles a usuarios reales y probar con 2 o más perfiles, crear el rol Hospital y configurar centros de costo en las 6 marcas; (2) desplegar back y front (la base de datos ya está migrada); (3) prueba completa de Estados de Cuenta con los archivos de Dipharma; (4) SAR sigue en vigilancia (ERP-CRM-01).

---

## 0. Decisiones de alcance (respuestas del 28 Sep 2026)

| # | Decisión | Respuesta |
|---|---|---|
| 1 | Modelo comercial/técnico | Instalaciones separadas por marca (actual). **Sin SaaS multi-tenant.** |
| 2 | Producción | Vertical secundario, no core. Sin inversión en MRP/demand planning. |
| 3 | Hotel | En pausa. No se toca hasta nueva decisión. |
| 4 | Hospital | Vertical propio, con roadmap y prioridades independientes del ERP core. |
| 5 | Facturación electrónica SAR | **Prioridad inmediata.** |
| 6 | Configuración sin código | Mínimo. No se invierte en plataforma de extensibilidad. |
| 7 | Consolidación de grupo | No se necesita. Instalaciones independientes entre sí. |
| 8 | Motor de aprobaciones/workflow | Prioridad media. No es bloqueante hoy. |
| 9 | Almacenamiento documental | Google Drive / servicio de terceros (no DMS propio). |
| 10 | Backups / RPO-RTO | No existe hoy. Se define desde cero. |
| 11 | WhatsApp Business API | Deseable, no urgente. |
| 12 | Centros de costo / proyectos | Se necesitan en **todas las marcas**. |
| 13 | Bancos a integrar primero | Ficohsa, BAC, Atlántida. |
| 14 | Pasarela de pagos | Ninguna empresa la usa hoy. **Fuera de alcance.** |
| 15 | Roles estándar | RBAC con roles base + activación granular de funcionalidades por usuario específico (formalizar lo que ya existe vía `adminModules`/`adminUserModules`, no rediseñar desde cero). |
| 16 | Procesos con doble aprobación | Aún no identificados. No construir motor de aprobación multinivel complejo todavía. |

---

## 1. Por qué una sola secuencia (y no Fases + Tracks + Prioridades)

El v2 tenía tres esquemas de orden de ejecución sin mapeo entre sí (Fases 0–14, Tracks A/B/C, Prioridades P0–P4). Este documento define **una sola lista de etapas**, cada una con entregable y compuerta de salida (gate) explícitos. No se avanza a la etapa N+1 sin cerrar el gate de la etapa N, salvo excepción justificada por escrito.

---

## 2. Etapa 0 — Blindar lo que ya existe (nueva; no estaba en el v2 como etapa explícita)

**Por qué esta etapa es primero:** según `ANALISIS_FUNCIONALIDADES.md`, varios módulos declarados "completos" y clasificados como Nivel A (nunca romper) nunca se verificaron en navegador real ni tienen tests automatizados: Banks, Fixed Assets, y todo RRHH (motor de nómina real y sustancial, 0 archivos en `modules/`, sin tests). Construir CRM, compliance fiscal y automatización encima de eso sin verificarlo primero es el riesgo más alto del plan.

**Entregables:**
- Verificación en navegador real de Banks (11 pantallas de Proceso + Reportes) y Fixed Assets (Register/Depreciation/Assign/Reports).
- Fix de los 2 bugs puntuales ya identificados en RRHH: `defaultValues` (placeholder sin persistencia) y `biweeklys` (`fnDisableDocument` apunta al endpoint equivocado).
- Tests unitarios/integración para el motor de nómina de RRHH (`calculatePayments`, `calculateDetailIncomes`, `calculateDeductions`, `calculateDetailPayroll`), facturación (CAI/kardex/CxC), contabilidad (fórmula CxC/CxP) e impuestos — hoy la cobertura de tests son solo helpers puros (`DateHelper`, `Utils`, `core`, `locales`).
- Definir y documentar política de backups: RPO/RTO, retención, backup off-site, cifrado, calendario de restore test. No existe nada de esto hoy — es deuda real, no un "nice to have" de la sección 15.2 del v2.
- Decisión pendiente sobre las 7 pantallas ocultas de RRHH (dailyReport, dailyPayroll, seventhDay, attendanceControl, vacationPayroll, biweeklyPayroll, deductionBiweekly): reactivar en menú o retirar del código.

**Gate de salida:** Nivel A completo (nómina, facturación, contabilidad, impuestos, inventario, caja, bancos, CxC/CxP) verificado en browser + con tests que cubran el cálculo crítico, y política de backup documentada y probada al menos una vez (restore test real).
   - Prueba en navegador (15 dic 2026, `cmi_clinic`, back y front aparte en 2101/3101): rol **Hospital** creado (11 accesos: `13.xx` + POS `01.02.010`) y probado con dos usuarios de prueba (`zz.hospital@prueba.com` y `zz.contador@prueba.com`, clave `Prueba2026*`, solo permisos del rol). Hospital carga sus pantallas con los datos existentes (14 especialidades, 18 especialistas, 66 hospitalizaciones, citas) y crea un dato nuevo (201); Contador queda bloqueado en Hospital (401) y ve Contabilidad. Hallazgo: combos de otros módulos (`inventory/settings/stores?type=1`, `admin/documents`, `inventory/process/providers`) exigen el privilegio de su pantalla y dan 401 al rol Hospital/POS; decidir si se abren como listas (`getSL`) o se suman al rol.

---

## 3. Etapa 1 — Fundaciones transversales mínimas (recorte del Fase 0 del v2)

Se toma del v2 solo lo que las decisiones de alcance justifican ahora; se deja fuera MDM completo, workflow engine complejo y numeración avanzada (contingencia, reimpresiones) hasta que haya un caso de uso real.

**Entregables:**
- **RBAC formalizado** (decisión #15): UI y backend para definir roles con funcionalidades base + activación granular por usuario específico, sobre las tablas ya existentes (`adminUsers`, `adminModules`, `adminUserModules`, `adminCompanyModules`). No es un rediseño — es exponer y ordenar lo que ya está.
- **Centros de costo y proyectos activados para todas las marcas** (decisión #12): esto era "diferido a fin de migración" en el análisis funcional; con el core financiero ya cerrado, es el momento.
- Auditoría empresarial básica: timeline de entidad, antes/después, usuario, documento relacionado — sobre lo que ya existe en `audit_log`, sin sobre-construir.
- Periodos y cierres: extender el control existente (contable/fiscal) a inventario y caja donde falte. Validación de período abierto/cerrado sigue **fuera de alcance** (ya era una decisión explícita previa, confirmada en memoria del proyecto).

**Gate de salida:** roles configurables end-to-end probados con al menos 2 usuarios reales de distinto perfil; centros de costo operativos en Accounting para las 6 marcas. **Verificado el 15 dic 2026 en `fc_dipharma`:** (a) roles: los 7 roles base creados; rol "Facturación / cajero" asignado y revertido en un usuario de caja y rol "Contador" en otro de contabilidad: los accesos del rol se copian, los ajustes manuales se conservan y ganan, y el middleware permite lo del rol y rechaza lo que no (401 sin acceso, 403 inactivo); quitar el rol deja al usuario como estaba. (b) centros de costo: dimensiones y centros de prueba asignados retroactivamente a ~55 mil líneas de resultados de 2025-2026 (con ~10 % sin centro a propósito); el Estado de Resultado por Centro cuadra al centavo con el Estado de Resultado normal y cada columna con el reporte filtrado por ese centro, y el control de partidas sin centro coincide con SQL. **Los centros de costo se dan por cerrados en el sistema: activarlos (`cc_control`) en cada marca depende del contador de la marca, no del desarrollo.**

---

## 4. Etapa 2 — Facturación electrónica SAR (prioridad inmediata, decisión #5)

Esta etapa se adelanta respecto al v2 (que la trataba como un ítem más de compliance en la Fase 12) porque la respuesta de negocio fue "prioridad inmediata".

**Entregables:**
- Integración real con SAR: generación, firma/validación y envío de documentos fiscales electrónicos.
- Adaptar el ciclo de vida documental existente (CAI, numeración) al nuevo requisito electrónico sin duplicar lógica entre el documento físico/actual y el electrónico.
- Revisar en esta misma etapa el estado de **Guía de Remisión fiscal** (memoria del proyecto: no existe como documento fiscal real en ningún lugar del sistema) — ya que "la migración completa" es prácticamente el estado actual, este es el momento de decidir si entra aquí o se descarta.

**Gate de salida:** al menos un documento fiscal electrónico real (o en sandbox de SAR si aún no hay ambiente productivo) generado, firmado y validado end-to-end, con trazabilidad completa.

**Estado (2 dic 2026): investigada, en vigilancia, sin código.** ERP-CRM-01 (`mw-back/specs/migration-review/erp_crm_sar_factura_electronica.md`) concluyó que:
- La obligación de facturar en línea solo nace por notificación individual del SAR (Art. 57 reformado por Acuerdo 609-2017) y ninguna de las 6 marcas la ha recibido.
- No hay calendario, especificación técnica, sandbox ni producción para emitir, ni exigencia de software homologado, así que el gate de salida no es alcanzable hoy.
- Lo vigente (solicitud de rango por autoimpresor, que el contador hace en la Oficina Virtual) ya está cubierto en legacy y v2.
- **Guía de Remisión: descartada por ahora** (cierra la decisión pendiente de esta etapa).
- Los specs ERP-CRM-02 a 11 están listados pero condicionados a un disparador (notificación a una marca, calendario o especificación publicada, sandbox u homologación); no se redactan antes.
- Vigilancia: buzón de la Oficina Virtual por RTN, comunicados del SAR y La Gaceta. Pendientes de personas: abrir el Comunicado SAR-32-2026 (30 nov 2026) y que cada contador confirme la categoría de contribuyente.

---

## 5. Etapa 3 — Cerrar el ERP financiero core

Retoma trabajo específico que ya estaba en pausa según memoria del proyecto, ahora que sus bloqueantes (Contabilidad, Bancos) están resueltos.

**Entregables:**
- Compras (Inventory): retomar Admin / Condiciones de Pago / Distribución de Anticipos — estaban diferidos exactamente porque necesitaban Contabilidad y Bancos, que ya están cerrados.
- Tesorería: conciliación bancaria real con **Ficohsa, BAC, Atlántida** (decisión #13) — sin generalizar a un framework de "cualquier banco" todavía, solo estos tres.
- Multi-moneda: confirmado en el análisis como gap de sistema completo, no de una pantalla — evaluar aquí si algún proceso de esta etapa lo requiere de forma bloqueante; si no, se deja para más adelante.

**Gate de salida:** conciliación bancaria funcionando con los 3 bancos reales, ciclo de compras completo sin pasos manuales pendientes.

---

## 6. Etapa 4 — CRM 360 básico (recorte fuerte del v2)

Del catálogo amplio de CRM del v2 (Fase 2 completa: leads, CPQ, contratos, portales, marketing con WhatsApp/journeys) se toma solo lo que tiene valor inmediato sin las piezas que las decisiones descartaron.

**Entregables:**
- Vista 360 de cliente (quick win ya identificado en el v2, sección 27).
- Pipeline de ventas básico (etapas, probabilidad, forecast simple).
- Cobranza asistida sobre CxC ya existente (alertas de vencimiento, no un motor de reglas completo).

**Explícitamente fuera de esta etapa:**
- CPQ/pricing avanzado, portales de cliente/proveedor, marketing/journeys — no hay caso de uso identificado (no hay pasarela de pagos, no hay canal WhatsApp activo todavía).

**Gate de salida:** un ciclo CRM→factura completo (oportunidad → cotización → factura → cobro) trazable de punta a punta para al menos un cliente real.

---

## 7. Etapa 5 — RRHH: migración arquitectónica a `modules/`

Se hace **después** de la Etapa 0 (que ya le dio tests) precisamente para migrar con red de seguridad. RRHH es el dominio grande más grande en patrón legacy puro (63 controllers, ~100 rutas, 0 archivos en `modules/`).

**Entregables:**
- Migrar el motor de nómina (`rrhhProcessWeeklyPayrolls.js` y las 4 funciones de `controller/functions/`) a `modules/hr/payroll/` con Service/DTO, corriendo en paralelo con el legacy hasta validar resultados idénticos (paralelo legacy/nuevo, como ya se hizo en otros módulos).
- Corregir los typos de rutas conocidos (`adminitionDocumentTypes`, `faulTypes`/`faulClassifications`, `/rrhh/proccess/attendanceControl`, etc.) como parte de la migración, no antes (cambiarlos sueltos rompería frontend/backend que hoy coinciden en el error).

**Gate de salida:** nómina corriendo en `modules/` con resultados idénticos al legacy en al menos un ciclo de planilla real, sin regresión en las 26 pantallas activas + 7 ocultas.

---

## 8. Etapa 6 — Aprobaciones básicas (no motor BPM completo)

Dado que el workflow engine es "prioridad media" (#8) y los procesos con doble aprobación "aún no están identificados" (#16), se descarta expresamente el Rule Engine declarativo con versionado/simulación del v2 (sección 11.3) por sobre-ingeniería frente a la necesidad real actual.

**Entregables:**
- Mecanismo simple y reutilizable de aprobación (trigger + condición + aprobador + estado), aplicable a compras y otros documentos según se identifiquen casos reales durante esta etapa.
- No se construye escalamiento, delegación, ni simulación de reglas todavía.

**Gate de salida:** al menos un proceso real usando aprobación configurable (probablemente compras, dado que ya tiene ciclo completo desde la Etapa 3).

---

## 9. Etapa 7 — Integraciones puntuales (recorte del v2, sección 12)

Se descarta el framework genérico de integraciones/webhooks/marketplace del v2 y se hace solo lo que las decisiones de negocio justifican:

- **Documentos:** integración con Google Drive para adjuntos (decisión #9) — no un DMS propio con versionado/metadata/expiración/firma como planteaba el v2 (3.7).
- **WhatsApp Business API:** baja prioridad, oportunista — se aprovecha que `whatsapp-web.js` ya es dependencia del backend, pero no se prioriza sprint dedicado.
- **Pasarela de pagos, e-commerce, biométricos, marketplaces:** fuera de alcance (decisión #14 y sin caso de uso para el resto).

---

## 10. Fuera de alcance explícito (para no reabrir la discusión)

Estos ítems del v2 quedan descartados o pospuestos sin fecha, por decisión de negocio ya tomada:

- **SaaS multi-tenant runtime** (v2 Fase 13) — se mantiene el modelo de instalaciones separadas.
- **MRP / demand planning / manufacturing profundo** (v2 Fase 4, secciones 7.3–7.6) — Producción sigue como vertical secundario.
- **Hotel** (v2 sección 10.4) — en pausa.
- **Plataforma de extensibilidad / no-code / marketplace interno / developer platform / SDK** (v2 Fase 14 completa) — nivel mínimo, no se construye.
- **Consolidación de grupo** (v2 sección 6.1) — no aplica, instalaciones independientes.
- **CPQ, portales de cliente/proveedor, marketing/journeys** (v2 Fase 2, secciones 5.4–5.9) — sin caso de uso hoy.
- **Copilot/IA empresarial y predicción** (v2 Fase 11) — pospuesto explícitamente hasta cerrar Etapas 0–3 (datos, auditoría y permisos confiables primero es un principio del propio v2, sección 14 intro, que aquí se respeta literalmente).
- **Motor de reglas declarativo con versionado/simulación** (v2 sección 11.3) — reemplazado por el mecanismo simple de la Etapa 6.
- **Multiempresa/grupo, ABAC granular por sucursal/centro de costo/vendedor** (v2 sección 3.2) — el RBAC de la Etapa 1 cubre la necesidad real identificada (#15); ABAC queda para si aparece un caso de uso concreto.

---

## 11. Definition of Done por nivel de criticidad

El v2 exigía el mismo checklist de 21 puntos a cualquier funcionalidad, lo cual contradice su propia matriz de criticidad (sección 25). Aquí se ata el checklist al nivel:

### Nivel A — nómina, facturación, contabilidad, impuestos, inventario, caja, bancos, CxC/CxP
Checklist completo: backend en `modules/`, DTO, validación backend, permisos, auditoría, máquina de estados, eventos, manejo de errores, transacción DB, idempotencia, integración contable/inventario/impuestos según aplique, test unitario, test integración, **test E2E obligatorio**, verificación con datos reales, migración de DB, rollback documentado.

### Nivel B — CRM, compras, RRHH (una vez migrado), activos, tickets
Backend en `modules/`, DTO, validación, permisos, auditoría, manejo de errores, test unitario o integración (al menos uno de los dos), verificación con datos reales. **Sin exigir test E2E** salvo que el proceso toque dinero o inventario directamente.

### Nivel C — dashboards, reportes auxiliares, configuraciones, Producción, Hotel, Hospital (mientras sea vertical con roadmap propio)
Backend en `modules/`, permisos. Sin exigir integración contable/tributaria, sin exigir test E2E, sin exigir máquina de estados salvo que el dominio ya la tenga.

---

## 12. Riesgos específicos de este alcance recortado

| Riesgo | Mitigación |
|---|---|
| Etapa 0 se alarga y bloquea todo lo demás | Tiene alcance acotado (2 módulos + RRHH + backups), no es un rediseño; time-box explícito si se estanca |
| SAR (Etapa 2) depende de documentación/API externa fuera de control del equipo | Empezar con ambiente sandbox de SAR en paralelo a cerrar Etapa 0, no esperar a que Etapa 0 cierre 100% |
| RBAC "granular por usuario" (decisión #15) se vuelve tan complejo como ABAC completo si no se acota | Definir desde el inicio qué significa "funcionalidad" como unidad de permiso (ya existe el concepto vía `adminModulesDetail`) y no inventar una segunda capa de granularidad |
| Descartar CPQ/portales/marketing dejando gaps si el negocio cambia de idea | Quedan documentados en v2 como catálogo de referencia, no se pierde el trabajo de diseño si se retoman |
| Migración de RRHH (Etapa 5) sin paralelo real por falta de ambiente de prueba con datos reales de planilla | Usar el mismo patrón ya validado en otros módulos (paralelo legacy/nuevo con snapshot comparativo), no saltarlo por presión de tiempo |

---

## 13. Próximos pasos inmediatos

1. Empezar Etapa 0 en paralelo: (a) verificación browser de Banks/Fixed Assets, (b) fix de los 2 bugs de RRHH, (c) primer test unitario del motor de nómina.
2. ~~Averiguar si SAR tiene ambiente sandbox disponible~~ (hecho, ERP-CRM-01: no existe; Etapa 2 en vigilancia).
3. Definir la política de backups (RPO/RTO) como documento corto, no como proyecto — es una decisión, no una construcción larga.
