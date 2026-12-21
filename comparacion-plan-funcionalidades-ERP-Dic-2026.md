# Comparación contra Multiwork 2.0 y plan de acción — funcionalidades ERP

> Fecha: 2026-12-08
> Base: `investigacion-funcionalidades-ERP Dic-2026.md` (códigos N-01…N-16 y B-01…B-24)
> Revisado contra: `mw-back/modules`, `mw-back/specs` (229 archivos), `mw-back/database`, commits recientes y `Plan_de_Accion_ERP_CRM_v3_Ejecutable.md`.
> Método: lectura del código y de las specs, sin ejecutar nada ni tocar bases. Lo que dice "verificar" no se pudo confirmar solo leyendo.

## Resumen

- **Núcleo (N):** 13 de 16 completos, 3 parciales (inventario sin reorden, multimoneda, integraciones/API). El núcleo no es el problema.
- **Brechas (B):** 1 resuelta casi completa (cobranza), 16 parciales, 5 sin existir y 2 fuera de alcance por decisión ya tomada (consolidación y producción).
- **Lo más valioso que falta:** importación de extractos bancarios con reglas, diferidos/provisiones automáticos, préstamos de la empresa, conciliación de cuentas de balance, checklist de cierre, flujo de caja completo, comisiones, facturación recurrente.
- **Ventaja:** ya existen casi todas las piezas reutilizables: aprobaciones (`apr_rules`/`apr_requests`/`apr_steps`), adjuntos genéricos en Drive, historial de cambios, guards de período, centros de costo por línea de partida, scheduler de resúmenes por correo, plantilla HTML de correos y `whatsapp-web.js` ya instalado.
- **Condición previa (no cambia):** según el Plan v3, nada de la migración v2 está en producción. Desplegar sigue siendo el cuello de botella; este plan se ejecuta después o en paralelo, sin abrir más frentes sin desplegar.

---

## 1. Matriz de comparación — Núcleo

| Código | Funcionalidad | Estado | Dónde está | Brecha concreta | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| N-01 | Contabilidad general | Completo | `accounting/accounts`, `journalEntries`, `diaryBook`, `ledger`, `trialBalance`, `accountingClosures`, `entryBalancing`, `lockedAccounts`, `recurringItems` | Datos: ninguna de las bases puede cerrar hoy (cuentas de utilidad inexistentes, mayor descuadrado; spec v2-131). Es limpieza de datos, no código. | S (datos) |
| N-02 | Centros de costo / dimensiones | Completo (por desplegar) | ERP-CRM-14: `cont_centcost`, `cont_centcostdeta`, `cont_pda_cc`, bandera `cc_control`, Estado de Resultado por centro | Definir dimensiones contables por marca y desplegar (Gate 2 de la Etapa 1). | S |
| N-03 | Facturación fiscal (CAI/SAR) | Completo | Documentos fiscales con CAI en facturación, boletas, POS; ERP-CRM-01 | Factura electrónica SAR: en vigilancia, sin especificación oficial. | — |
| N-04 | Cuentas por cobrar | Completo | `accountsReceivable`, `cxcPayments`, `cxcReports`, `otherReceivableReports`, saldo a fecha de corte | — | — |
| N-05 | Cuentas por pagar | Completo | `accountsPayable`, `cxpPayments`, `cxpReports`, `advances`, `tax/withholdingReceipts` | Three-way match parcial: la compra exige OC aprobada (ERP-CRM-18), sin cruce automático de cantidades recibidas. | M |
| N-06 | Bancos y tesorería básica | Completo | 22 submódulos en `banks/` (cheques, depósitos, transferencias, notas D/C, caja chica, calendario, conciliación) | Conciliación manual (ver B-03). | — |
| N-07 | Compras | Completo | `requisitions`, `purchaseOrders`, `purchases`, `otherPurchases`, `refunds`, `creditNotes`, `purchaseGas`, `ticketPurchase`, prorrateo en `PurchaseApplyInventoryService` | Admin / Condiciones de pago / Distribución de anticipos diferidos (Etapa 3 del Plan v3). | M |
| N-08 | Ventas / POS | Completo | `quotes`, `purchaseOrders` de clientes, `invoices`, `pointSales`, `pipeline`, `customer360`, descuentos | — | — |
| N-09 | Inventario | Parcial | `stocks`, kardex por triggers, `transfers`, `adjustments`, `costAdjustment`, `conversionFactors`, lote y vencimiento en compras | Sin stock mínimo, punto de reorden ni conteos cíclicos (ver B-20). | S–M |
| N-10 | Activos fijos | Completo | `fixedAssets/` (registro, asignación, depreciación, aplicar, reportes) | — | — |
| N-11 | Planilla / nómina | Completo (arquitectura legacy) | Modelos y rutas `rrhh*`, ISR, impuesto vecinal, décimo, vacaciones, beneficios, red de tests v2-01 a v2-09 | Migrar a `modules/` (Etapa 5 del Plan v3). | L |
| N-12 | Estados financieros | Completo | `balanceGeneral`, `incomeStatementReport`, `incomeStatementByCenter`, `trialBalance`, `cashFlow`, libros | — | — |
| N-13 | Multimoneda | Parcial | Catálogo de monedas (v2-161), moneda por cuenta y cuenta bancaria, diferencial solo en depósitos de clientes | Sin tipo de cambio por fecha, sin revaluación de saldos al cierre ni diferencial cambiario general. El Plan v3 ya lo identifica como brecha de todo el sistema. | L |
| N-14 | Roles y permisos | Completo | ERP-CRM-13 (RBAC + ajustes por usuario), privilegios por pantalla y acción | — | — |
| N-15 | Bitácora de auditoría | Completo | `sys_logs` por triggers en 69 tablas + visor `admin/entityAudit` (ERP-CRM-12), `moduleAudit` | El DELETE guarda `id_user = 0`; `inv_bodprod` genera el 95 % del volumen. | S |
| N-16 | Importación / integraciones | Parcial | `exceljs`, `xlsx`, adaptadores de correo, Drive y PDF | Sin API pública documentada ni webhooks; sin integración bancaria (Ficohsa, BAC, Atlántida). | M–L |

---

## 2. Matriz de comparación — Brechas

Estados: **Completo** · **Parcial** · **No existe** · **Fuera de alcance** (por decisión del Plan v3).

| Código | Funcionalidad | Estado | Lo que ya existe | Brecha concreta | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| B-01 | Checklist de cierre | Parcial | Apertura y cierre de módulos por mes (v2-130), cierres contables (v2-131), guards de período en todos los módulos | No hay tareas de cierre con responsable, revisor, vencimiento ni tablero de avance. Tampoco bitácora de quién abrió o cerró un módulo. | M |
| B-02 | Conciliación de cuentas de balance | No existe | Saldos a fecha de corte y libro mayor | Pantalla por cuenta: saldo del mayor vs soporte, partidas abiertas, adjuntos, preparador y revisor. | M |
| B-03 | Conciliación bancaria inteligente | Parcial | Conciliación fiel al legacy con marcado manual, reportes Resumido y Detallado, Excel (v2-18, v2-33) | Importar extractos de Ficohsa, BAC y Atlántida y sugerir coincidencias por reglas. Ya es entregable de la Etapa 3 del Plan v3. | L |
| B-04 | Provisiones, devengos y diferidos | Parcial | Partidas recurrentes como plantilla que se carga a mano (v2-121), ajuste mensual de WIP de proyectos | Módulo de diferidos (seguros, alquileres, licencias) con asiento mensual automático; provisiones con reversión automática; publicación programada de recurrentes. | M |
| B-05 | Prorrateo de gastos | Parcial | Centro de costo en cada línea de partida (ERP-CRM-14) | Reglas de distribución por base (porcentaje, empleados, ventas) que generen la partida. | M |
| B-06 | Consolidación / intercompañía | Fuera de alcance | Traslados y depósitos entre afiliadas (sin uso) | Decisión #7: instalaciones independientes. | — |
| B-07 | Presupuesto colaborativo | Parcial | Estructura de presupuesto de 12 meses por línea con cuentas (v2-120); presupuesto por rubro congelable en proyectos | **La estructura no tiene año**: se compara contra cualquier año. Faltan versiones, captura por área, aprobación y presupuesto por centro de costo. Ninguna base tiene un presupuesto real. | M |
| B-08 | Presupuesto vs real con justificación | Parcial | Presupuesto Ejecutado (v2-138); alertas de presupuesto de proyectos por campana y correo | Justificación obligatoria por umbral y alerta al responsable en el presupuesto general. | S–M |
| B-09 | Proyección de flujo de caja | Parcial (avanzado) | Flujo de efectivo a 8 semanas con antigüedad y saldo proyectado desde bancos + CxC − CxP (v2-128) | Faltan nómina, recurrentes, préstamos y retenciones de proyectos; fecha esperada de cobro según el historial de cada cliente; ajustes manuales; proyectado vs real. | M |
| B-10 | Escenarios / rolling forecast | No existe | — | Depende de B-07 y B-09. Dejarlo para después. | L |
| B-11 | Reportes flexibles y KPIs | Parcial | Estructura configurable del Estado de Resultado, decenas de reportes con PDF/Excel, dashboards por módulo | Sin diseñador de reportes libre ni envío programado por correo (el scheduler de resúmenes del pipeline se puede reutilizar). | M–L |
| B-12 | Rentabilidad real | Parcial | Estado de Resultado por centro, ventas por producto, vendedor y cliente, utilidad estimada de proyectos (WIP) | Margen por capas (bruto → contribución → neto) por cliente y producto, con comisiones, fletes y devoluciones. | M |
| B-13 | Comisiones de vendedores | Parcial (mínimo) | Porcentaje de comisión (0–100) en la ficha del usuario vendedor | Sin motor de reglas, sin cálculo sobre lo cobrado, sin estado de cuenta del vendedor ni paso a planilla. | M |
| B-14 | Facturación recurrente / contratos | No existe | Contratos y estimaciones solo en proyectos externos | Contratos con plan, frecuencia y vigencia; facturación masiva programada con el generador fiscal existente. | M |
| B-15 | Gestión de cobranza | Completo (casi) | Cola priorizada, bitácora, promesas de pago con evaluación automática, Vista 360 (ERP-CRM-15/16) | Envío real de recordatorios por correo o WhatsApp (dependencia ya instalada) y KPI de días de cobro (DSO). | S |
| B-16 | Simulación y gobierno de precios | Parcial | Distribución de precios por % de ganancia con y sin ISV (v2-09), aplicar precios desde compras (v2-27), catálogo de descuentos | Simulador de impacto en margen antes de publicar, historial de precios y aprobación de descuentos fuera de política (reutilizando `apr_rules`). | M |
| B-17 | Flujos de aprobación | Parcial | Aprobación por monto y nivel para OC, combustible y boletas (ERP-CRM-18); órdenes de cambio de proyectos con privilegio | Extender el mismo mecanismo a solicitudes de cheque, pagos, gastos y descuentos. Delegación por ausencia. | S por documento |
| B-18 | Gastos, viáticos, caja chica | Parcial | Caja chica con fondos, recibos y liquidación; solicitudes de cheque; anticipos a proveedores | Anticipos y viáticos de empleados con liquidación contra factura, foto del comprobante y políticas por categoría. | M |
| B-19 | Costeo de producción | Fuera de alcance | Producción en legacy (`prod*`); costeo de proyectos con WIP | Decisión #2: Producción es vertical secundario. | — |
| B-20 | Reabastecimiento | No existe | Existencias por almacén, requisiciones | Stock mínimo y máximo por producto y almacén con sugerido de compra simple. Es distinto del MRP que la decisión #2 descarta; conviene confirmarlo. | S–M |
| B-21 | Calendario de obligaciones | Parcial | Calendario de conciliaciones bancarias; fechas de liberación de retenciones de proyectos | Registro general de vencimientos (seguros, permisos, alquileres, licencias) con alertas por campana y correo. | S |
| B-22 | Préstamos y deuda | No existe | Solo préstamos a empleados como deducción de planilla | Préstamos bancarios de la empresa: tabla de amortización, asiento de cada cuota, reclasificación de corto a largo plazo y entrada al flujo de caja. | M |
| B-23 | Soportes y solicitudes entre áreas | Parcial | Adjuntos en Drive genéricos (`documentType` + `documentId`) en cotizaciones, OC de clientes y proyectos; historial de cambios | Llevar adjuntos a compras, cheques, partidas y CxP; solicitudes de información asignadas con vencimiento. | S–M |
| B-24 | Calendario y cuadre fiscal | Parcial | Períodos fiscales (v2-117), libros SAR de compras, ventas y retenciones, comprobantes de retención | Calendario de vencimientos de declaraciones; cuadre automático de libro vs mayor vs declarado; archivo del acuse. | M |

---

## 2.1 Estado de implementación al 2026-12-21

La matriz de arriba es la de **antes** de construir. Lo implementado desde entonces (todo en `mw-back/specs/`, todavía "pendiente de aprobación" del usuario) y lo que sigue abierto:

| Código | Spec | Estado | Revisado en pantalla | Antes de usarlo en una base |
| --- | --- | --- | --- | --- |
| (base) | v2-200 Ejecutor de tareas programadas | Implementado, back y front | Sí (2026-12-21: 12 tareas con estado, historial y ejecución; los avisos fallan en dev por no haber correo configurado) | Script por base; `20.01.015`, `99.20.012` |
| B-04 | v2-201 Diferidos y provisiones | Implementado, back y front | Sí (2026-12-21, listado y estados; corregida la traducción del estado) | Script por base; `03.02.009` y afines |
| B-22 | v2-202 Préstamos bancarios | Implementado, back y front | Sí (2026-12-21, listado y estados; corregida la traducción del estado) | Script por base; `03.02.010`, `03.03.011` |
| B-02 | v2-203 Conciliación de cuentas de balance | Implementado, back y front | Parcial (2026-12-21: carga; sin conciliaciones en la fecha de prueba) | Script por base; `03.02.011`, `03.03.012` |
| B-01 | v2-204 Checklist de cierre mensual | Implementado, back y front | Sí (2026-12-16) | Script por base; `03.02.012`, `03.01.018`, `99.03.009` |
| B-15 | v2-205 Recordatorios de cobro y DSO | Implementado (2026-12-17) | Sí (2026-12-21: indicadores, DSO y cola) | `99.01.007`; correo real sin probar |
| B-13 | v2-206 Motor de comisiones | Implementado, back verificado en `fc_dipharma` | Sí (2026-12-21; corregido el estado de cuenta por vendedor) | Script por base; `01.02.016`, `99.01.008`, `99.01.009` |
| B-14 | v2-207 Contratos y facturación recurrente | Implementado, back verificado en `fc_dipharma` | Sí (2026-12-21: lista, formulario, validaciones y detalle) | Script por base; `01.02.017`, `99.01.010` |
| B-16 | v2-208 Simulador de precios y política de descuentos | Implementado, back y front | Sí (2026-12-21: ambas pantallas cargan; historial de cambios real) | Script por base; `02.01.012`, `01.01.015`, `99.01.011` |
| B-20 | v2-209 Reabastecimiento | Implementado, back y front | Sí (2026-12-17) | `02.02.016` |
| B-09 | v2-210 Flujo de caja proyectado | Implementado; HTTP, SQL y reparto semanal de CxC cruzados | Sí (2026-12-17) | Script por base; `03.02.013`, `99.03.010` |
| B-07 | v2-211 Presupuesto con versión y aprobación | Implementado; 32 verificaciones HTTP | Sí (2026-12-21: lista de versiones y estados) | Script por base; `03.02.014`, `03.03.013`, `99.03.011` |
| B-21 | v2-213 Calendario de obligaciones | Implementado | Sí (2026-12-18/21) | Script por base; probar adjunto real en Drive (OAuth) |
| B-08 | v2-214 Justificación de variaciones | Implementado | Sí (2026-12-19/21) | Script por base |
| B-17 (pagos) | v2-219 Aprobación de la Solicitud de Pago por monto y nivel (cheque y transferencia la exigen) y delegación por ausencia | Implementado, back y front | Sí (2026-12-21) | Script por base ANTES del back; configurar reglas |
| B-05 | v2-221 Distribución y prorrateo de gastos entre centros de costo (D1 a D6 aprobadas) | Implementado, back y front | Sí (2026-12-21, en español) | Script por base; `03.02.016` |
| B-12 | v2-220 Rentabilidad por capas: margen bruto, contribución y neto por cliente y producto | Implementado, back y front | Sí (2026-12-21) | Script por base; `01.03.004`, `01.01.016`; elegir cuentas de gasto |
| B-18 | v2-218 Anticipos y viáticos de empleados: solicitud, aprobación, pago vinculado a Bancos, gastos con comprobante, liquidación contable y devolución o reembolso | Implementado (sin topes por monto) | Sí (2026-12-21) | Script por base; `05.02.014`, `05.01.010`; Contabilidad configura cuenta y categorías |
| B-23 (parte) | Adjuntos en Drive: compras, otras compras, cheques, transferencias, solicitudes de pago y notas de crédito de proveedores | Implementado (sin Partidas de Diario) | Sí (2026-12-21) | Solo falta la prueba real con Drive |
| B-23 (resto) | v2-222 Solicitudes entre áreas y adjuntos en Partidas de Diario manuales (D1 a D6 por aprobar) | Implementado, back y front | Sí (2026-12-21) | Script por base; `03.02.017`, `99.03.012`; falta probar la subida a Drive y el correo |
| B-17 (parte) | v2-217 Promesa de Pago: facturas de CxP prometidas, firmadas y convertidas en Solicitudes de Pago | Implementado, back y front | Sí (2026-12-21) | Script por base; `05.02.013`, `99.05.004` |
| B-24 | v2-215 y v2-216 Declaraciones fiscales y cuadre libros / mayor / declarado | Implementado, back y front | Sí (2026-12-21) | Script por base; `04.01.006`, `04.01.007`, `04.02.002`; Contabilidad confirma vencimientos |

**Sin construir:** B-03 (extractos bancarios, espera los documentos reales del usuario), B-10 (escenarios), B-11 (reportes flexibles), N-13 (multimoneda completa), B-15 por WhatsApp. **Fuera de alcance:** B-06 y B-19.

**Pendiente transversal:** la revisión del 2026-12-21 fue de carga, listados, formularios y los flujos de lectura y descarga; no se ejecutaron liquidaciones, pagos ni corridas nuevas para no alterar los datos de prueba. Falta correr los scripts en cada base y asignar los privilegios (ya están en el catálogo para sembrarse).

---

## 3. Piezas reutilizables que ya existen

| Pieza | Dónde | Sirve para |
| --- | --- | --- |
| Aprobaciones por monto y nivel | `inventory/approvals`, tablas `apr_rules`, `apr_requests`, `apr_steps` | B-16, B-17, B-18, B-07 |
| Adjuntos genéricos en Drive | `admin/attachments` (ERP-CRM-19) | B-02, B-18, B-23, B-24 |
| Historial de cambios | `admin/entityAudit` + `sys_logs` | B-01, B-02 |
| Guards de período | `PeriodService` y guards por módulo | B-04, B-22, B-14 |
| Centro de costo por línea | `cont_pda_cc` | B-05, B-07, B-12 |
| Scheduler de resúmenes y correo HTML | `billing/pipeline/digest/ReminderDigestScheduler`, `adapters/mailTemplate` | B-01, B-08, B-15, B-21, B-24 |
| Alertas por campana y correo | Alertas de presupuesto de proyectos (v2-177) | B-08, B-21 |
| Saldos a fecha de corte | CxC y CxP (`ASOF_JOINS`) | B-02, B-09 |
| Generador fiscal de facturas | Usado por estimaciones de proyectos | B-14 |
| WhatsApp | Dependencia `whatsapp-web.js` | B-15 (Plan v3, decisión #11: deseable, no urgente) |

Lo único que falta construir como pieza nueva es un **ejecutor de tareas programadas idempotente** para generar partidas y facturas en fecha (B-04, B-14, B-22). El scheduler de resúmenes resuelve las alertas, pero no garantiza que un reintento no duplique un asiento.

---

## 4. Plan de acción propuesto

Ordenado para encajar en las etapas del Plan v3, sin reabrir lo que está fuera de alcance. Cada ola cierra brechas que hoy se llevan en Excel y reutiliza piezas de la anterior.

### Prerrequisitos (antes de la Ola 1)

1. **Desplegar** lo implementado de la migración v2 (bloqueo transversal del Plan v3).
2. **Limpiar datos de cierre** por marca: cuentas de utilidad configuradas que no existen, descuadres del mayor y el tipo `Gasos` en hiperlimpieza (v2-131). Sin esto no hay cierre, y sin cierre no tiene sentido el checklist (B-01).
3. **Definir dimensiones de centro de costo** por marca (Gate 2 de la Etapa 1).

### Ola 1 — Cierre y control (dentro de la Etapa 3 "ERP core")

| Orden | Código | Entregable | Esfuerzo |
| --- | --- | --- | --- |
| 1 | — | Ejecutor de tareas programadas idempotente (pieza base) | S–M |
| 2 | B-04 | Diferidos y provisiones con asiento mensual automático; publicación programada de partidas recurrentes | M |
| 3 | B-22 | Préstamos de la empresa con tabla de amortización y asientos | M |
| 4 | B-03 | Importación de extractos de Ficohsa, BAC y Atlántida y sugerencia de coincidencias (ya es gate de la Etapa 3) | L |
| 5 | B-02 | Conciliación de cuentas de balance con adjuntos y revisor | M |
| 6 | B-01 | Checklist de cierre mensual sobre la apertura y cierre de módulos | M |

**Gate:** un cierre mensual completo en **fc_dipharma** (marca piloto) sin hojas de Excel de apoyo para bancos, diferidos ni préstamos.

### Ola 2 — Comisiones y cobranza (continúa el CRM de la Etapa 4)

| Orden | Código | Entregable | Esfuerzo |
| --- | --- | --- | --- |
| 1 | B-15 | Recordatorios automáticos de cobro **solo por correo** (plantilla HTML y scheduler existentes) y KPI de días de cobro (DSO). WhatsApp queda para después. | S |
| 2 | B-13 | Motor de comisiones: base facturado o cobrado, escalas, devoluciones, estado de cuenta del vendedor y paso a planilla | M |
| 3 | B-14 | Contratos y facturación recurrente con el generador fiscal existente | M |
| 4 | B-16 | Simulador de precios, historial y aprobación de descuentos | M |

**Gate:** comisiones del mes calculadas y aprobadas en el sistema en fc_dipharma, y recordatorios de cobro enviados por correo.

### Ola 3 — Inventario: sugerido de compra por stock mínimo

| Orden | Código | Entregable | Esfuerzo |
| --- | --- | --- | --- |
| 1 | B-20 | Stock mínimo y máximo por producto y almacén; sugerido de compra (máximo − existencia − pedidos en tránsito) cuando la existencia baja del mínimo; alerta por correo y conversión directa a requisición u orden de compra. Sin proyección de demanda (respeta la decisión #2). | S–M |

**Gate:** el comprador de fc_dipharma genera sus órdenes desde el sugerido, sin exportar existencias a Excel.

### Ola 4 — Finanzas para la gerencia

| Orden | Código | Entregable | Esfuerzo |
| --- | --- | --- | --- |
| 1 | B-09 | Flujo de caja completo: nómina, recurrentes, préstamos (B-22), retenciones de proyectos, ajustes manuales y proyectado vs real | M |
| 2 | B-07 | Presupuesto con año, versiones, captura por área o centro y aprobación (reutiliza `apr_*`) | M |
| 3 | B-08 | Justificación de variaciones por umbral y alerta al responsable | S–M |
| 4 | B-24 | Calendario fiscal y cuadre libro vs mayor vs declarado | M |
| 5 | B-21 | Calendario general de obligaciones con alertas | S |

**Gate:** la gerencia recibe flujo de caja y presupuesto vs real del sistema, sin rearmarlos en Excel.

### Ola 5 — Extensiones (según demanda de cada marca)

- B-17: aprobaciones en solicitudes de cheque, pagos y gastos (Etapa 6 del Plan v3).
- B-18: anticipos y viáticos de empleados.
- B-23: adjuntos en compras, cheques, partidas y CxP; solicitudes entre áreas.
- B-12: rentabilidad por capas; B-05: reglas de prorrateo.
- N-13: multimoneda completa (tipo de cambio por fecha y revaluación).
- B-11: diseñador de reportes ligero y envío programado.
- B-15: envío por WhatsApp de los recordatorios de cobro.

### Fuera de este plan

B-06 (consolidación, decisión #7), B-19 (producción, decisión #2) y B-10 (escenarios: retomar cuando B-07 y B-09 estén en uso).

---

## 5. Decisiones tomadas (2026-12-08)

| # | Pregunta | Decisión |
| --- | --- | --- |
| 1 | Orden de las olas | Primero cierre y control; después comisiones y cobranza. |
| 2 | Sugerido de compra por stock mínimo (B-20) | Sí se construye, sin proyección de demanda (no contradice la decisión #2 del Plan v3). |
| 3 | Canal de recordatorios de cobro (B-15) | Solo correo por ahora; WhatsApp pasa a la Ola 5. |
| 4 | Marca piloto | fc_dipharma. |

## 6. Próximos pasos

1. Prerrequisitos en fc_dipharma: desplegar, corregir las cuentas de utilidad y los descuadres del mayor, definir dimensiones de centro de costo.
2. Spec de la pieza base: ejecutor de tareas programadas idempotente.
3. Spec de B-04 (diferidos y provisiones), primera funcionalidad de la Ola 1.
