# Software administrativo-contable: funcionalidades clave y brechas que terminan en Excel

> Investigación de referencia — 2026-12-08
> Propósito: comparar contra lo que ya tiene nuestro sistema y derivar un plan de acción y desarrollo.

## Resumen

Los software contables y ERP resuelven bien el registro transaccional (facturar, comprar, contabilizar, inventariar, pagar), pero casi todas las empresas siguen usando Excel para lo que ocurre *alrededor* de esas transacciones: planificar, conciliar, aprobar, distribuir, proyectar y analizar. Esa "capa gris" es la mayor oportunidad para diferenciar un sistema propio.

El documento tiene dos cuadros:

1. **Cuadro 1 — Núcleo (lo que todo sistema debe tener):** 16 funcionalidades que el mercado considera obligatorias. Si a nuestro sistema le falta alguna, es prioridad antes de innovar.
2. **Cuadro 2 — Brechas (lo que casi siempre termina en Excel o manual):** 24 funcionalidades que las empresas necesitan de forma recurrente y que los paquetes estándar no cubren, cubren mal o venden como módulo caro aparte.

Cada fila tiene un código (N-01, B-01…) para usarlo como referencia en el backlog. Al final hay una priorización sugerida, notas técnicas para un stack JS/TS y una **matriz de comparación vacía** para llenar contra el sistema actual.

---

## Panorama del mercado y evidencia

En el mercado conviven tres niveles de software, y cada nivel deja huecos distintos:

| Nivel | Ejemplos | Qué resuelve bien | Dónde se queda corto |
| --- | --- | --- | --- |
| Contable / facturación para pymes | QuickBooks, Xero, Alegra, Siigo, Contpaqi, Holded | Facturación, libros, impuestos locales, bancos básicos | Inventario, costos, presupuestos, aprobaciones, multiempresa |
| ERP pyme / mediana | Odoo, SAP Business One, Sage 200, NetSuite, Dynamics 365 Business Central, ERPNext | Integración ventas–compras–inventario–contabilidad | Planificación financiera, conciliaciones masivas, cierre, comisiones, reportes gerenciales flexibles |
| Herramientas especializadas ("bolt-ons") | BlackLine, Vena, Anaplan, Spiff, HighRadius, Expensify | Una sola brecha del ERP, a fondo | Precio alto, otra integración más, poco adaptadas a Latinoamérica |

Que exista toda una industria de bolt-ons es la mejor prueba de las brechas. Algunos datos:

- **Cierre contable:** el 63% de los encuestados por BlackLine usa hojas de cálculo de forma extensa en su cierre mensual. SAP llama a esto el *shadow close*: el cierre paralelo en Excel, correos y atajos que corre fuera del ERP.
- **Correcciones:** Vena (2026) encontró que el cierre promedio tarda 6.2 días hábiles y que el 78% de los equipos tuvo que corregir cifras después de darlo por terminado; el principal obstáculo es perseguir información de otros departamentos.
- **Presupuestos:** las hojas de cálculo son la herramienta principal de presupuesto y pronóstico para el 61% de los líderes financieros; solo el 42% tiene integración en tiempo real entre planificación y ERP/CRM.
- **Flujo de caja:** alrededor del 91% de las organizaciones sigue proyectando caja en hojas de cálculo (HighRadius); Deloitte confirma que el pronóstico de caja sigue apoyado principalmente en Excel.
- **Comisiones:** cerca de 60% de las empresas en EE. UU. calcula comisiones en hojas de cálculo propias.
- **Reportes:** el 75% de usuarios de ERP dedica cinco horas o más a pasar datos de reportes estáticos a Excel en cada cierre.

El patrón común: el ERP es el **sistema de registro**, pero no es el **sistema de trabajo**. Lo que falta no son más pantallas de captura, sino flujos, reglas, colaboración y análisis sobre los datos que ya existen.

---

## Cuadro 1 — Funcionalidades núcleo que todo sistema debe tener

| Código | Funcionalidad | Qué es y qué debe hacer | Por qué es imprescindible | Detalles que separan uno bueno de uno mediocre |
| --- | --- | --- | --- | --- |
| N-01 | Catálogo de cuentas y contabilidad general (libro mayor) | Plan de cuentas jerárquico, pólizas/asientos de partida doble, libro diario, mayor y balanza de comprobación. Todo módulo operativo debe generar su asiento automáticamente. | Es el corazón: sin libro mayor confiable no hay estados financieros ni cumplimiento fiscal. | Asientos automáticos desde cada módulo, periodos abiertos/cerrados, asientos recurrentes y de reversión, trazabilidad del asiento al documento de origen. |
| N-02 | Centros de costo y dimensiones analíticas | Etiquetar cada transacción con dimensiones (sucursal, proyecto, departamento, línea de negocio) además de la cuenta. | Permite saber dónde se gana y se pierde dinero sin multiplicar cuentas contables. | Dimensiones ilimitadas y configurables, obligatoriedad por cuenta, reportes que crucen cualquier dimensión. |
| N-03 | Facturación y cumplimiento fiscal local | Emisión de facturas, notas de crédito y débito con los requisitos legales del país (en Honduras, régimen de facturación del SAR: CAI, rangos autorizados, fechas límite). | Sin esto el sistema no es legal para operar. | Control automático de rangos y vencimiento del CAI, alertas antes de agotarse, formatos fiscales, anulación con trazabilidad. |
| N-04 | Cuentas por cobrar | Saldos por cliente, antigüedad de saldos, aplicación de pagos, estados de cuenta, límites de crédito. | El efectivo de la empresa depende de cobrar a tiempo. | Aplicación parcial y anticipos, bloqueo por límite o mora, envío automático de estados de cuenta y recordatorios. |
| N-05 | Cuentas por pagar | Registro de facturas de proveedores, vencimientos, programación y registro de pagos, retenciones. | Evita recargos, protege la relación con proveedores y controla salidas de caja. | Calendario de pagos, retenciones automáticas (ISR, ISV según la ley local), pagos parciales, cruce con orden de compra y recepción ("three-way match"). |
| N-06 | Bancos y tesorería básica | Cuentas bancarias, chequeras, transferencias, depósitos, conciliación bancaria. | Cuadrar banco contra libros es el control interno más básico. | Importación de extractos (CSV/Excel/OFX), conciliación sugerida por monto y fecha, manejo de cheques en tránsito. |
| N-07 | Compras | Requisiciones, órdenes de compra, recepciones de mercadería, devoluciones a proveedor. | Controla qué se compra, a qué precio y si llegó. | Comparación de cotizaciones, recepciones parciales, costo de importación (fletes, aranceles) prorrateado. |
| N-08 | Ventas y punto de venta | Cotizaciones, pedidos, despachos, listas de precios, descuentos. | Es la entrada de ingresos y el inicio del ciclo de cobro. | Listas de precios por cliente/volumen, conversión cotización → pedido → factura sin recaptura, reglas de descuento con tope. |
| N-09 | Inventario | Existencias por bodega, entradas, salidas, traslados, ajustes, kardex y métodos de costeo (promedio, PEPS). | El inventario suele ser el activo más grande de una empresa comercial. | Lotes, series y vencimientos, unidades de medida con conversión, conteos cíclicos, punto de reorden. |
| N-10 | Activos fijos | Registro de activos, depreciación automática, bajas, revaluaciones. | La depreciación afecta resultados e impuestos todos los meses. | Varios métodos y libros (fiscal y financiero), asiento mensual automático, responsable y ubicación del activo. |
| N-11 | Planilla / nómina | Cálculo de salarios, deducciones legales (IHSS, RAP, ISR en Honduras), décimo tercer y cuarto mes, vacaciones, prestaciones. | Error en nómina = problemas laborales y legales inmediatos. | Parametrización de tablas legales, cálculo de prestaciones e indemnizaciones, comprobantes de pago, asiento contable automático. |
| N-12 | Estados financieros y reportes estándar | Balance general, estado de resultados, flujo de efectivo, balanza, auxiliares. | Los exigen bancos, socios, auditores y el fisco. | Comparativos por periodo, desglose ("drill-down") hasta el documento, exportación limpia a Excel/PDF. |
| N-13 | Multimoneda | Transacciones en lempiras, dólares u otras monedas, con tipo de cambio y diferencial cambiario. | Toda empresa que importa, exporta o tiene cuentas en dólares lo necesita. | Tipo de cambio por fecha (BCH), revaluación de saldos al cierre, diferencial cambiario realizado y no realizado. |
| N-14 | Usuarios, roles y permisos | Control de qué puede ver y hacer cada usuario, por módulo, acción y sucursal. | Es control interno: separa funciones y evita fraude. | Permisos por acción (crear, aprobar, anular), por sucursal/bodega, y restricción de montos. |
| N-15 | Bitácora de auditoría | Registro de quién hizo qué, cuándo y qué valor cambió. | Auditores y gerencia la piden; disuade errores y fraude. | Historial inmutable de cambios campo por campo, sin opción a borrar, consultable por documento. |
| N-16 | Importación/exportación e integraciones | Carga masiva desde Excel/CSV, API, conexión con e-commerce, bancos y otros sistemas. | Ningún sistema vive aislado y siempre hay migraciones. | Plantillas de importación con validación previa, API documentada, webhooks para eventos. |

---

## Cuadro 2 — Funcionalidades que casi siempre se llevan en Excel o a mano

Estas 24 necesidades aparecen en casi todas las empresas, pero los paquetes estándar no las traen, las traen muy rígidas o las cobran como producto aparte. El impacto indica cuánto valor percibe el cliente si el sistema la resuelve.

### A. Cierre y control contable

| Código | Funcionalidad | Qué es | Por qué termina en Excel | Qué debe hacer el sistema | Impacto |
| --- | --- | --- | --- | --- | --- |
| B-01 | Gestión del cierre mensual (checklist) | Lista de tareas del cierre (conciliar bancos, depreciar, provisionar, revisar inventario, cerrar periodo) con responsable, fecha límite, dependencias y estado. | El ERP cierra el periodo, pero no gestiona el *proceso* de llegar ahí. Se lleva en un Excel compartido o en la cabeza del contador. | Plantilla de cierre que se clona cada mes, tareas con responsable, revisor y vencimiento, dependencias (no cerrar inventario antes de recibir compras), tablero de avance y bloqueo del periodo solo cuando todo está aprobado. | Alto |
| B-02 | Conciliación de cuentas de balance | Verificar que el saldo de cada cuenta (anticipos, préstamos a empleados, impuestos por pagar, cuentas puente) esté respaldado por un detalle o documento externo. | Los ERP concilian bancos, pero no el resto de cuentas. Cada contador arma su propio Excel con formatos distintos. | Por cuenta: saldo del mayor contra saldo soporte (subdetalle, documento o carga), diferencia explicada por partidas, adjuntos, preparador/revisor y antigüedad de partidas abiertas. | Alto |
| B-03 | Conciliación bancaria inteligente | Cruce masivo de movimientos del banco con los de libros mediante reglas (monto, fecha, referencia, texto), incluido uno-a-muchos. | La conciliación nativa suele ser uno a uno y manual; con cientos de movimientos se exporta a Excel y se cruza con BUSCARV. | Importador por formato de cada banco, motor de reglas configurable ("si la descripción contiene X, cuenta Y"), coincidencia aproximada, sugerencias con puntaje y creación del asiento de comisiones bancarias desde la misma pantalla. | Alto |
| B-04 | Provisiones, devengos y diferidos | Registrar gastos incurridos aún no facturados (provisiones) y repartir en el tiempo pagos anticipados (seguros, alquileres, licencias) o ingresos cobrados por adelantado. | No hay módulo que calcule la porción mensual; se lleva un Excel de amortizaciones y se hace el asiento a mano cada mes. | Registro del contrato o pago con fecha inicio/fin, generación automática del asiento mensual, reversión automática de provisiones al mes siguiente y saldo pendiente conciliable con la cuenta. | Alto |
| B-05 | Distribución y prorrateo de gastos | Repartir gastos comunes (alquiler, luz, gerencia, TI) entre sucursales, proyectos o productos según una base (m², empleados, ventas, horas). | Las bases cambian cada mes y los ERP piden porcentajes fijos o asientos manuales; el cálculo se hace en Excel. | Reglas de distribución con base dinámica (calculada desde datos del sistema), vista previa, asiento automático y repetición mensual. | Medio |
| B-06 | Consolidación multiempresa e intercompañía | Unir los estados de varias empresas de un mismo grupo y eliminar las operaciones entre ellas. | Cada empresa está en su base o licencia; la consolidación y las eliminaciones se arman en Excel. | Marcar transacciones intercompañía al registrarlas, generar el documento espejo en la otra empresa, conciliación automática entre ambas, mapeo de cuentas y reporte consolidado con eliminaciones. | Medio (Alto en grupos) |

### B. Planificación y análisis financiero

| Código | Funcionalidad | Qué es | Por qué termina en Excel | Qué debe hacer el sistema | Impacto |
| --- | --- | --- | --- | --- | --- |
| B-07 | Presupuesto colaborativo con versiones | Cada jefe de área propone su presupuesto por cuenta, mes y dimensión; finanzas consolida, revisa y aprueba; se guardan versiones (original, revisado, aprobado). | Los ERP permiten cargar un presupuesto ya hecho, pero no construirlo entre varios. Se circulan decenas de archivos por correo. | Captura por área con permisos, base inicial (año anterior + %), flujo de revisión y aprobación, versiones congeladas y comentarios por línea. | Alto |
| B-08 | Presupuesto vs real con análisis de variaciones | Comparar ejecutado contra presupuesto por cuenta, área y mes, y explicar las desviaciones. | El reporte básico existe, pero no la explicación: el responsable justifica en un Excel o correo. | Reporte con semáforos y umbrales, desglose al documento, campo de justificación obligatorio cuando la variación supere el umbral, y alerta al responsable. | Alto |
| B-09 | Proyección de flujo de caja | Estimar entradas y salidas de efectivo de las próximas semanas o meses (típico: 13 semanas) para anticipar faltantes o excedentes. | El ERP tiene el dato (cobros y pagos pendientes), pero no proyecta; tesorería arma la proyección en Excel semana a semana. | Proyección automática desde CxC (fechas esperadas según comportamiento real de cada cliente), CxP, nómina, préstamos y gastos recurrentes; ajustes manuales encima; comparación proyectado vs real. | Alto |
| B-10 | Escenarios y forecast continuo | Simular "qué pasa si" (ventas -10%, subida de tipo de cambio, nueva sucursal) y re-proyectar el año con lo real a la fecha (rolling forecast). | Requiere modelos con supuestos que el ERP no maneja; se hacen en Excel. | Modelos con supuestos editables (drivers), copia de escenarios, cierre real + proyección del resto del año y comparación lado a lado. | Medio |
| B-11 | Reportes gerenciales flexibles y KPIs | Reportes con el formato que la gerencia quiere (agrupaciones propias, indicadores, márgenes, ratios) y tableros. | Los reportes del ERP son rígidos; se exporta y se rearma en Excel cada mes. Es la causa más común de uso de Excel. | Diseñador de reportes (filas = grupos de cuentas, columnas = periodos/dimensiones/fórmulas), KPIs definidos por el usuario, tableros, programación de envío por correo y exportación con formato. | Alto |
| B-12 | Rentabilidad real por cliente, producto o proyecto | Margen neto después de descuentos, devoluciones, fletes, comisiones, gastos de cobranza y gastos distribuidos. | El ERP muestra margen bruto (venta − costo); el resto de costos se carga a mano en Excel. | Cálculo de margen por capas (bruto, contribución, neto) usando dimensiones, comisiones (B-13) y prorrateos (B-05); ranking de clientes y productos más y menos rentables. | Alto |

### C. Ingresos, ventas y cobranza

| Código | Funcionalidad | Qué es | Por qué termina en Excel | Qué debe hacer el sistema | Impacto |
| --- | --- | --- | --- | --- | --- |
| B-13 | Comisiones de vendedores | Calcular lo que gana cada vendedor según reglas: % sobre venta o margen, escalas por meta, bonos, comisión sobre lo cobrado (no lo facturado), recuperación si el cliente no paga. | Cada empresa tiene reglas distintas y cambiantes; los ERP traen como mucho un % fijo. | Motor de reglas configurable (base, escalas, metas, periodos), cálculo sobre facturado o cobrado, ajustes por devoluciones, estado de cuenta visible para el vendedor y paso automático a nómina o CxP. | Alto |
| B-14 | Contratos y facturación recurrente | Facturar automáticamente servicios periódicos (mensualidades, mantenimiento, alquileres), con ajustes, prorrateos y renovaciones; reconocer ingresos cobrados por adelantado. | Se lleva un Excel de contratos y se facturan a mano cada mes, con olvidos. | Registro de contratos con plan, frecuencia, vigencia y reajuste; facturación masiva programada; alertas de renovación; ingreso diferido reconocido mes a mes. | Medio–Alto |
| B-15 | Gestión de cobranza | Seguimiento activo de cartera: priorizar a quién llamar, registrar gestiones, promesas de pago, disputas y acuerdos de pago. | El ERP da la antigüedad de saldos, pero la gestión (llamé, prometió pagar el viernes) vive en Excel o WhatsApp. | Bandeja de cobranza priorizada por monto y mora, bitácora de gestiones, promesas con recordatorio, estados de disputa, recordatorios automáticos por correo/WhatsApp y KPI de días de cobro (DSO). | Alto |
| B-16 | Simulación y gobierno de precios | Calcular precios desde el costo y margen objetivo, simular cambios masivos, manejar paquetes o niveles de precio y aprobar descuentos fuera de política. | Las listas de precios se construyen en Excel y se importan; las aprobaciones de descuentos van por correo. | Fórmulas de precio (costo + margen, redondeos), simulador de impacto en margen antes de publicar, vigencias, historial de precios y aprobación cuando el descuento supere el límite. | Medio–Alto |

### D. Compras, gastos y operaciones

| Código | Funcionalidad | Qué es | Por qué termina en Excel | Qué debe hacer el sistema | Impacto |
| --- | --- | --- | --- | --- | --- |
| B-17 | Flujos de aprobación configurables | Que compras, pagos, gastos, descuentos o ajustes requieran aprobación según monto, área o tipo, con varios niveles. | Los ERP pyme traen aprobaciones fijas o ninguna; se aprueba por correo, WhatsApp o firma en papel. | Motor de flujos genérico (reglas por monto, área y tipo; niveles; delegación por vacaciones), aprobación desde el móvil o el correo, y registro de quién aprobó y cuándo. Se reutiliza en B-07, B-13, B-16 y B-18. | Alto |
| B-18 | Gastos de empleados, viáticos y caja chica | Anticipos de viaje, liquidación con facturas, reembolsos, fondos de caja chica y su reposición. | No hay módulo o es muy pobre; se lleva en Excel con fotos de facturas por WhatsApp. | Solicitud de anticipo, carga de gastos con foto (y lectura automática de la factura), políticas por categoría y límite, liquidación contra anticipo, reposición de caja chica y asiento automático. | Alto |
| B-19 | Costeo real de producción o servicios | Determinar el costo real de lo que se produce o presta: materiales (receta), mano de obra, gastos indirectos, mermas. | Los ERP pyme manejan costo de compra, no de transformación; restaurantes, talleres y fábricas lo calculan en Excel. | Recetas o listas de materiales, órdenes de producción, registro de consumo real y merma, asignación de mano de obra e indirectos, y costo estándar vs real. | Medio (Alto en manufactura) |
| B-20 | Planificación de compras y reabastecimiento | Decidir qué, cuánto y cuándo comprar según ventas históricas, tendencia, estacionalidad, tiempos de entrega y existencias. | El ERP solo tiene punto de reorden fijo; el comprador exporta ventas y calcula en Excel. | Sugerido de compra por producto con demanda proyectada, stock de seguridad y lead time por proveedor; alerta de quiebres y de sobrestock; conversión directa a orden de compra. | Alto |
| B-21 | Calendario de obligaciones y contratos | Seguros, licencias, permisos de operación, alquileres, mantenimientos y contratos de proveedores con fechas de vencimiento y renovación. | No es transacción contable, así que ningún módulo lo cubre; vive en Excel o en el calendario de alguien. | Registro de obligaciones con fecha, monto, responsable y documento; alertas escalonadas (30/15/5 días); enlace con CxP y con diferidos (B-04). | Medio |
| B-22 | Préstamos y deuda | Tablas de amortización, separación de capital e intereses, cuotas, refinanciamientos, cuentas por pagar a corto y largo plazo. | Los ERP no generan la tabla del préstamo; se arma en Excel y los asientos se hacen a mano. | Registro del préstamo (monto, tasa, plazo, sistema francés/alemán), tabla automática, asiento de cada cuota con interés, reclasificación corto/largo plazo y alimentación al flujo de caja (B-09). | Medio |

### E. Gobierno, cumplimiento y datos

| Código | Funcionalidad | Qué es | Por qué termina en Excel | Qué debe hacer el sistema | Impacto |
| --- | --- | --- | --- | --- | --- |
| B-23 | Soportes documentales y solicitudes entre áreas | Adjuntar evidencias a cada transacción y pedir información a otros departamentos ("envíame la factura de X", "confirma esta recepción"). | El cierre se atrasa persiguiendo información; los soportes están en carpetas, correos y WhatsApp. | Adjuntos en cualquier documento, solicitudes asignadas a un usuario con vencimiento y estado, notificaciones, y vista de "pendientes de soporte" por cuenta o periodo. | Alto |
| B-24 | Calendario fiscal y conciliación fiscal | Controlar fechas de declaraciones (ISV, retenciones, pagos a cuenta) y cuadrar libros de compras/ventas contra lo declarado y lo contabilizado. | El ERP genera los libros, pero el cuadre contra la declaración y el control de fechas se hace en Excel. | Calendario de obligaciones fiscales con recordatorios, borrador de la declaración desde los libros, cuadre automático libro vs mayor vs declarado y archivo del acuse. | Alto |

---

## Priorización sugerida y notas técnicas

La mayoría de las 24 brechas se apoyan en cinco piezas reutilizables. Construir primero esas piezas hace que cada funcionalidad posterior cueste mucho menos.

### Piezas base compartidas

| Pieza | Qué resuelve | Funcionalidades que habilita | Notas JS/TS |
| --- | --- | --- | --- |
| Motor de flujos de aprobación | Estados, niveles, reglas por monto/área, delegación | B-01, B-07, B-13, B-16, B-17, B-18, B-23 | Máquina de estados tipada (XState o un enum + tabla de transiciones); reglas guardadas como JSON validado con Zod. |
| Motor de reglas configurable | Condiciones "si… entonces…" definidas por el usuario | B-03, B-05, B-13, B-16, B-20 | Reglas en JSON (json-rules-engine) en lugar de código; nunca `eval`. Vista previa obligatoria antes de aplicar. |
| Tareas programadas y recurrentes | Generar asientos, facturas y alertas en fechas | B-01, B-04, B-14, B-21, B-22, B-24 | Cola de trabajos (BullMQ con Redis, o pg-boss si ya se usa PostgreSQL); cada job idempotente para que reintentar no duplique asientos. |
| Dimensiones analíticas + capa de reportes | Cruzar datos por cualquier eje y armar reportes propios | B-05, B-08, B-11, B-12 | Tabla de hechos contable con dimensiones; vistas materializadas para reportes; definición de reportes en JSON (filas, columnas, fórmulas). |
| Adjuntos, comentarios y tareas sobre cualquier registro | Soportes, justificaciones, solicitudes | B-01, B-02, B-08, B-15, B-23 | Tablas polimórficas (`entity_type`, `entity_id`); almacenamiento en S3 o compatible; notificaciones por correo/WhatsApp. |

### Orden recomendado

1. **Fase 1 — Lo que más Excel elimina con menos esfuerzo:** B-17 (aprobaciones), B-23 (soportes y solicitudes), B-04 (diferidos y provisiones), B-22 (préstamos), B-21 (calendario de obligaciones). Son módulos acotados y construyen dos piezas base.
2. **Fase 2 — Cierre y control:** B-03 (conciliación bancaria con reglas), B-02 (conciliación de cuentas), B-01 (checklist de cierre), B-24 (calendario y cuadre fiscal).
3. **Fase 3 — Dinero que entra:** B-15 (cobranza), B-13 (comisiones), B-14 (facturación recurrente), B-16 (precios).
4. **Fase 4 — Planificación y análisis:** B-11 (reportes flexibles), B-07 y B-08 (presupuesto y variaciones), B-09 (flujo de caja), B-12 (rentabilidad), B-05 (prorrateos).
5. **Fase 5 — Según el giro del cliente:** B-18 (gastos y viáticos), B-20 (reabastecimiento), B-19 (costeo de producción), B-10 (escenarios), B-06 (consolidación).

### Criterios de diseño que aplican a todas

- **Importar desde Excel siempre.** La adopción depende de que el usuario pueda subir su hoja actual: plantilla descargable, validación fila por fila y reporte de errores antes de guardar (SheetJS o ExcelJS).
- **Exportar con formato.** Gerencia seguirá pidiendo Excel; exportar con encabezados, totales y formatos, no CSV plano.
- **Nada de asientos manuales ocultos.** Todo cálculo automático debe mostrar vista previa, generar un asiento trazable a su origen y poder revertirse.
- **Montos con decimales exactos.** Enteros en centavos o una librería decimal (decimal.js, big.js) y `NUMERIC` en la base de datos; nunca `number` de JS para dinero.
- **Periodos y zona horaria.** Guardar fechas contables como fecha pura (sin hora) para evitar que un asiento caiga en el mes equivocado por la zona horaria.

---

## Matriz de comparación contra el sistema actual (por llenar)

Estados sugeridos: `Completo` · `Parcial` · `No existe` · `No aplica`.
Esfuerzo: `S` (días) · `M` (1–3 semanas) · `L` (1+ mes).

| Código | Funcionalidad | Estado en nuestro sistema | Módulo / archivos relacionados | Brecha concreta | Esfuerzo | Prioridad |
| --- | --- | --- | --- | --- | --- | --- |
| N-01 | Contabilidad general | | | | | |
| N-02 | Centros de costo / dimensiones | | | | | |
| N-03 | Facturación fiscal (CAI/SAR) | | | | | |
| N-04 | Cuentas por cobrar | | | | | |
| N-05 | Cuentas por pagar | | | | | |
| N-06 | Bancos y tesorería básica | | | | | |
| N-07 | Compras | | | | | |
| N-08 | Ventas / POS | | | | | |
| N-09 | Inventario | | | | | |
| N-10 | Activos fijos | | | | | |
| N-11 | Planilla / nómina | | | | | |
| N-12 | Estados financieros | | | | | |
| N-13 | Multimoneda | | | | | |
| N-14 | Roles y permisos | | | | | |
| N-15 | Bitácora de auditoría | | | | | |
| N-16 | Importación / integraciones | | | | | |
| B-01 | Checklist de cierre | | | | | |
| B-02 | Conciliación de cuentas de balance | | | | | |
| B-03 | Conciliación bancaria inteligente | | | | | |
| B-04 | Provisiones y diferidos | | | | | |
| B-05 | Prorrateo de gastos | | | | | |
| B-06 | Consolidación / intercompañía | | | | | |
| B-07 | Presupuesto colaborativo | | | | | |
| B-08 | Presupuesto vs real | | | | | |
| B-09 | Flujo de caja proyectado | | | | | |
| B-10 | Escenarios / rolling forecast | | | | | |
| B-11 | Reportes flexibles y KPIs | | | | | |
| B-12 | Rentabilidad real | | | | | |
| B-13 | Comisiones | | | | | |
| B-14 | Facturación recurrente | | | | | |
| B-15 | Gestión de cobranza | | | | | |
| B-16 | Simulación de precios | | | | | |
| B-17 | Flujos de aprobación | | | | | |
| B-18 | Gastos, viáticos, caja chica | | | | | |
| B-19 | Costeo de producción | | | | | |
| B-20 | Reabastecimiento | | | | | |
| B-21 | Calendario de obligaciones | | | | | |
| B-22 | Préstamos y deuda | | | | | |
| B-23 | Soportes y solicitudes | | | | | |
| B-24 | Calendario y cuadre fiscal | | | | | |

---

## Fuentes

- [BlackLine — 3 reasons companies are stuck on spreadsheets](https://www.blackline.com/blog/finance-automation/3-reasons-stuck-on-spreadsheets)
- [SAP — Eliminating the Shadow Close (2026)](https://www.sap.com/australia/documents/2026/06/c6625eea-547f-0010-bca6-c68f7e60039b.html)
- [Vena — Month-end close benchmarks survey (2026)](https://www.venasolutions.com/blog/month-end-close-benchmarks-survey)
- [Vena — FP&A trends](https://www.venasolutions.com/blog/fpa-trends)
- [Vena — FP&A statistics](https://www.venasolutions.com/blog/fpa-statistics)
- [HighRadius — Moving beyond spreadsheets for cash forecasting](https://www.highradius.com/resources/treasury/ebook/moving-beyond-spreadsheets-for-cash-forecasting/)
- [Deloitte — Global Treasury Survey 2024](https://www2.deloitte.com/content/dam/Deloitte/us/Documents/Advisory/us-global-treasury-survey-2024.pdf)
- [Everstage — Sales commission spreadsheet](https://www.everstage.com/sales-commission/sales-commission-spreadsheet-template)
- [CPA Practice Advisor — Financial pros continue struggle with month-end closes](https://cpapracticeadvisor.com/2017/12/06/financial-pros-continue-struggle-with-month-end-closes/28168)
- [Siigo — Funciones de un software contable moderno](https://www.siigo.com/blog/tecnologia-innovacion/funcionalidades-software-contable-moderno/)
- [TaxDome — ERP para contabilidad](https://taxdome.com/es-es/blog/erp-para-contabilidad)

> Las cifras vienen de encuestas de proveedores de software y consultoras, mayormente en EE. UU. y Europa; sirven como tendencia, no como dato exacto para Honduras. Los detalles fiscales y laborales hondureños (CAI, IHSS, RAP, ISV) son referencias generales: validar los parámetros vigentes con el SAR y un contador local antes de programarlos.
