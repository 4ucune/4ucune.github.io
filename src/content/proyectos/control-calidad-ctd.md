---
titulo: "OceanData QC: control de calidad de perfiles CTD"
resumen: Aplicación de escritorio que automatiza el control de calidad de perfiles CTD de cruceros oceanográficos del Pacífico colombiano, con 12 pruebas, banderas IOC y un editor de perfiles para el analista.
tipo: Software
inicio: 2023
lugar: Centro de Investigaciones Oceanográficas e Hidrográficas del Pacífico
tecnologias: [Python, PyQt5, NumPy, pandas, SciPy, matplotlib, GSW (TEOS-10), shapely, pytest]
enlaces: { "Código fuente en GitHub": "https://github.com/4ucune/ctd_qc" }   # repositorio privado por ahora
destacado: true
---

## Problema

El control de calidad de los perfiles CTD de las campañas de campo y los monitoreos costeros se hacía de forma manual: lento, difícil de repetir y dependiente de quién lo hiciera.

## Solución

**OceanData QC** es una aplicación de escritorio que guía todo el flujo de trabajo:

1. **Importar** los datos del crucero desde Excel o CSV (también arrastrando y soltando el archivo).
2. **Configurar** los parámetros de control: rangos por profundidad, gradientes, picos y densidad. Por defecto usa los rangos aceptados del *World Ocean Database 2018* (WOD 2018), y cada configuración se puede guardar, exportar e importar en JSON.
3. **Ejecutar** las pruebas seleccionadas.
4. **Revisar** los resultados en cuatro pestañas: mapa del crucero, resumen, fallas detectadas y detalle del perfil.
5. **Exportar** los datos con sus banderas de calidad, en Excel o CSV.

Cada dato recibe una bandera de la escala de la IOC (0 sin evaluar, 1 bueno, 2 probablemente bueno, 3 sospechoso, 4 malo, 9 faltante). La bandera final es la más grave entre todas las pruebas.

## Pruebas de control de calidad

| Prueba | Qué verifica |
|---|---|
| Fecha y hora | Que exista, corresponda al año del crucero y no sea futura |
| Posición en tierra | Que el lance no caiga sobre la costa |
| Perfil duplicado | Lances en la misma posición |
| Rango regional | Que la posición esté dentro del área de estudio |
| Rango por profundidad | Valores dentro de la tabla escalonada de WOD 2018 |
| Gradiente vertical | Gradientes e inversiones por metro, con umbrales distintos sobre y bajo 400 m |
| Orden de profundidad | Profundidades que retroceden |
| Profundidad repetida | Niveles duplicados en el lance |
| Picos | Criterio IOC/Argo: sospechoso o malo según el umbral |
| Estabilidad de densidad | Inversiones de σ₀ con la profundidad |
| Salinidad vs. conductividad | Salinidad reportada frente a la calculada desde C, T y p |
| Densidad recalculada | σθ reportada frente a la recalculada con TEOS-10 |

## Editor de perfiles

Para el analista hay un **editor de perfil** en una ventana aparte, que corrige el lance a partir de los hallazgos del control:

- **Suavizado:** media móvil, mediana, Savitzky-Golay o gaussiano.
- **Eliminación de picos** respecto a la mediana móvil.
- **Corrección de niveles:** marcar faltantes, eliminar o rellenar con interpolación lineal o PCHIP.
- **Interpolación vertical** a paso regular o a las profundidades estándar de WOD 2018, con métodos TEOS-10 (SA-CT, MRST-PCHIP), Reiniger y Ross (1968), PCHIP o lineal.
- **Cambio manual de banderas**, con historial de correcciones, deshacer y restaurar.

Cada corrección muestra una vista previa antes de aplicarse, y el control de calidad se repite automáticamente. El archivo original nunca se modifica.

## Arquitectura

El código está organizado en capas con dependencias en un solo sentido (`gui → qc → services/io → core`). El núcleo no depende de la interfaz gráfica, así que las pruebas también se pueden usar desde scripts o notebooks.

| Patrón | Para qué |
|---|---|
| **MVP** (vista pasiva) | Rediseñar la interfaz (archivos `.ui` de Qt Designer) sin tocar la lógica |
| **Strategy + Registry** | Agregar una prueba nueva con un decorador, sin modificar el ejecutor ni la interfaz |
| **Observer** | Mantener sincronizadas las pestañas mediante señales Qt |
| **Repository** | Aislar los formatos de archivo de entrada y de referencia |

Incluye modo claro y oscuro, 75 pruebas unitarias con `pytest` y cálculos oceanográficos con la librería GSW (TEOS-10): presión, densidad potencial, salinidad desde conductividad, capa de mezcla y termoclina.
