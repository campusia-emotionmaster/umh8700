# umh8700 · Evaluación de valor y acceso al mercado

Laboratorios interactivos de **Evaluación de valor y acceso al mercado** (UMH 8700, obligatoria, 3 ECTS, impartida en inglés), Máster Erasmus Mundus EMOTION en Ciencias en Salud y Cuidado de la Piel. Aplicación web de un solo fichero (`index.html`): funciona en el navegador, sin cuenta, sin servidor y sin clave de IA.

**Usar la app:** https://campusia-emotionmaster.github.io/umh8700/

**Idiomas:** inglés (por defecto), español y portugués; selector en la barra superior (o `?lang=es` / `?lang=pt`). Un laboratorio concreto se abre con `?lab=<id>` (id: `rnpv`, `compara`, `coste`, `presupuesto`, `precio` o `incertidumbre`).

> *English summary.* Six interactive labs supporting Value assessment and market access (expected value of an R&D project; absolute versus comparative risk-benefit; cost-effectiveness; budget impact; pricing and reimbursement; uncertainty and reporting of the evaluation). Each follows predict → experiment → explain → practise. All data, products and prices are simulated; challenges are generated and marked by code; each numerical simulator offers the equivalent R code. Optional Socratic AI tutor with the student's own key. Teaching content beyond the official sources is a proposal pending review by the teaching staff. The app does not apply the CHEERS checklist to any study for the student, does not solve the exam or the group work of the course, and does not decide the price, funding or development of any real product.

## Qué hace

Cada laboratorio sigue el ciclo: **predice** (pre-test, el simulador queda bloqueado hasta entonces) → **experimenta** → **explica** (el código señala conceptos clave, sin nota) → **practica** (retos nuevos generados por código con semilla, solución calculada y feedback inmediato).

| Laboratorio | Qué se hace | Qué calcula o comprueba el código |
|---|---|---|
| Mercado | Valorar un proyecto de I+D según la probabilidad de éxito, las ventas y el coste | Ingreso neto, valor actual de los ingresos, valor esperado ajustado por riesgo y probabilidad de éxito mínima |
| Riesgo-beneficio | Comparar un fármaco con el placebo y con el tratamiento habitual | Reducción absoluta y relativa, número necesario a tratar y balance con los efectos adversos |
| Coste-efectividad | Decidir si un tratamiento más caro compensa por los años de vida con calidad que aporta | AVAC adicionales, razón incremental, beneficio monetario neto y plano de decisión |
| Presupuesto | Calcular lo que cuesta un tratamiento al sistema en un año | Pacientes tratados, coste bruto y neto con desplazamiento y parte del presupuesto |
| Precio | Pasar del valor al precio y comparar descuentos y referencias | Precio máximo por valor, precio neto, referenciación externa y descuento necesario |
| Incertidumbre | Ver cuándo la conclusión de coste-efectividad deja de ser fiable | Razón según el precio, probabilidad de ser coste-efectivo y curva de aceptabilidad |

Además: ruta adaptativa explicable (BKT con olvido, semivida de 14 días), repaso espaciado e intercalado (cajas de Leitner), progreso con ganancia normalizada de Hake, panel del profesorado (`labs.json` validado y análisis de registros anónimos), ejemplo de demostración, y **código en R equivalente y datos en CSV** en los simuladores numéricos.

## Contenido y revisión

El resultado de aprendizaje de la ficha UMH (RA 3), el objetivo formativo y los resultados esperados del programa de la Università del Piemonte Orientale (FA0715 y FA0716; texto en italiano) son los **literales de las fuentes** (las traducciones son del equipo) (asignatura 8700, validada el sin validar (ficha UMH «validada N»; programa UPO 2026/27)). **Los temas del programa, los textos, los retos, las pistas y los parámetros de los modelos son propuestas pendientes de revisión por el profesorado**, y la app lo indica en pantalla. Los datos de los ejemplos son **simulados**.

### Qué cubre y qué no

- **Cubre** de forma parcial el resultado 3 de la ficha UMH (actividades de marketing y gestión empresarial de la industria de la salud) y los resultados 1 a 5 del programa UPO (mercado, inversión en I+D, evaluación comparativa y económica, aplicación a productos de salud), solo en su parte de razonamiento y cálculo de apoyo.
- **No cubre** las actividades de marketing propiamente dichas (segmentación, promoción, canales), la regulación detallada, las lecturas que presenta el profesorado, la discusión de casos, la presentación de trabajos ni el trabajo en grupo. **La app no aplica la lista CHEERS a ningún estudio por el estudiante ni resuelve el examen o el trabajo en grupo** (evaluación de 32 puntos del programa UPO).
- **No decide ningún precio, financiación ni desarrollo real.** Los datos, productos, precios y umbrales (como 30 000 € por AVAC, tasas de descuento, costes y probabilidades) son **modelos docentes** ilustrativos que hay que contrastar con las lecturas del curso.
- **Aviso sobre las fuentes:** la ficha UMH solo contiene la descripción y un resultado de aprendizaje (RA 3), sin RA 1 ni RA 2, objetivos, unidades, horas ni evaluación, y figura como no validada. El programa UPO consta de dos módulos (FA0715, 2 CFU, y FA0716, 1 CFU; solo el primero detalla contenidos) y 18 horas de clase.

## Cómo se usa la IA

Opcional. Sin clave hay pistas graduadas. Con la clave propia del estudiante (OpenAI, Google Gemini o Anthropic Claude) se activa un tutor socrático inspirado en Kestin et al. (2025, *Scientific Reports* 15:17458, doi:10.1038/s41598-025-97652-6). Recibe la solución resuelta para orientarse y el código elimina de su respuesta las frases que la revelen. El tutor no da por válida ninguna decisión real.

## Privacidad

Todo se guarda solo en el navegador. Solo con el tutor sale hacia el proveedor el reto, su solución y lo que escribe el estudiante, con correos, teléfonos e identificadores enmascarados (no los nombres propios) y tras un aviso con muestra del envío. El registro para investigación se exporta solo si el estudiante lo decide (seudónimo aleatorio, sin hora exacta, sin textos salvo que lo marque) con diccionario de datos.

## Límites

- Modelos docentes simplificados con datos, productos y precios simulados o ilustrativos: sirven para razonar y practicar, no para decidir el precio, la financiación o el desarrollo de un producto real ni para sustituir un modelo económico completo.
- Los umbrales de coste-efectividad son convenciones que varían según el país. El análisis probabilístico usa una aproximación normal con dispersión fija, orientativa.
- La detección de conceptos busca palabras y sinónimos; no evalúa si el razonamiento es correcto. El filtro del tutor reduce, no elimina, el riesgo de que revele la respuesta.
- Estado de las pruebas: la lógica (valor esperado de un proyecto, riesgo-beneficio absoluto y comparativo, coste-efectividad, impacto presupuestario, precio y reembolso, incertidumbre, generación y corrección de retos, dominio, agregación y validación de `labs.json`) está probada en Node; la interfaz se ha comprobado en el navegador. No se ha probado con clave de IA real ni con estudiantes.

## Referencias principales

Husereau et al. (2022) doi:10.1136/bmj-2021-067975 · Laupacis et al. (1988) doi:10.1056/NEJM198806303182605 · Altman (1998) doi:10.1136/bmj.317.7168.1309 · DiMasi et al. (2016) doi:10.1016/j.jhealeco.2016.01.012 · Paul et al. (2010) doi:10.1038/nrd3078 · Claxton et al. (2015) doi:10.3310/hta19140 · Neumann et al. (2014) doi:10.1056/NEJMp1405158 · Kestin et al. (2025) doi:10.1038/s41598-025-97652-6 · Roediger y Karpicke (2006) · Cepeda et al. (2006) · Dunlosky et al. (2013) · Corbett y Anderson (1995) · Hake (1998).

## Investigación

La app produce datos y análisis descriptivo; **no** produce por sí sola evidencia publicable. Para publicar hacen falta la aprobación del Órgano Evaluador de Proyectos (OEP) de la UMH, el consentimiento informado, el RGPD y, idealmente, un diseño prerregistrado en OSF con grupo de comparación.

## Adoptarla en otra universidad o asignatura

Cambiar `src/curriculum.js` y `src/labs.js`, traducir en `src/i18n.js`, montar con `python3 build.py` y comprobar con `node tests/nucleo_test.cjs` y `node tests/retos_test.cjs`.

## Autoría

Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)) y Claudio Jommi ([0000-0002-2862-2990](https://orcid.org/0000-0002-2862-2990), responsable de la asignatura, Università del Piemonte Orientale). Afiliación de quien no lleva otra indicada: Universidad Miguel Hernández de Elche. El ORCID de Claudio Jommi procede del registro de la asignatura con confianza media (hay dos registros con el mismo nombre; este es el activo y su empleo figura en la Universidad Bocconi): conviene que confirme el ORCID y la afiliación que desea mostrar. Roles CRediT y conformidad de cada autor con la licencia: pendientes de confirmar antes de la publicación.

## Licencia y cita

Código bajo licencia MIT (`LICENSE`). [![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25575664.svg)](https://doi.org/10.5281/zenodo.25575664)

Borrás Rocher, F. y Jommi, C. (2026). *umh8700: interactive labs for value assessment and market access (EMOTION Erasmus Mundus Master)* (versión 1.0.0) [Software]. El DOI 10.5281/zenodo.25575664 reúne todas las versiones; el de la versión 1.0.0 es 10.5281/zenodo.25575665. Los metadatos de cita están en `CITATION.cff`.
