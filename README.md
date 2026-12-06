# Teoría de Colas · Portería Metro Poblado

[![GitHub Pages](https://img.shields.io/badge/Demo%20en%20línea-GitHub%20Pages-1b7a45?style=flat-square&logo=github)](https://maicold0930.github.io/Teoria-de-Colas/)
[![Deploy to GitHub Pages](https://github.com/MaicolD0930/Teoria-de-Colas/actions/workflows/deploy.yml/badge.svg)](https://github.com/MaicolD0930/Teoria-de-Colas/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-10%20tests-6e9f18?style=flat-square&logo=vitest&logoColor=white)

Aplicación web interactiva del trabajo práctico de **Investigación de Operaciones** sobre la congestión en la portería peatonal del **Politécnico Colombiano Jaime Isaza Cadavid** (sede El Poblado, acceso contiguo a la estación Poblado del Metro de Medellín).

Entre las **5:45 y las 6:05 a.m.**, el Metro descarga oleadas de pasajeros y un solo celador valida el ingreso con lector óptico, haciendo que la fila se desborde hacia las escaleras. Esta herramienta transforma el informe analítico en una experiencia interactiva con **simulación de eventos discretos en tiempo real**, fórmulas explicables y análisis económico editable para contrastar los modelos **M/M/1**, **M/M/2** y **M/D/1**.

> **Link de acceso:** https://maicold0930.github.io/Teoria-de-Colas/

<p align="center">
  <img src="docs/preview-portada.png" alt="Portada de la aplicación interactiva de Teoría de Colas en la portería Metro Poblado" width="92%" />
</p>

---

## Vista previa de la aplicación

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/preview-simulacion.png" alt="Simulación animada M/M/1 sincronizada con métricas teóricas y simuladas" />
      <br />
      <sub><b>Simulador de eventos discretos (M/M/1, M/M/2 y M/D/1)</b><br/>Animación en Canvas sincronizadacon la tabla comparativa en vivo y gráfica de cola.</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/preview-costos.png" alt="Análisis de sensibilidad económica y gráfica comparativa de costos por modelo" />
      <br />
      <sub><b>Análisis económico interactivo</b><br/>Permite modificar <i>C<sub>s</sub></i> y <i>C<sub>K</sub></i> en vivo, recalculando la gráfica apilada, la tabla comparativa y los tres simuladores.</sub>
    </td>
  </tr>
</table>

---

## Contexto y evidencias de campo

Durante tres jornadas consecutivas se observaron **20 minutos diarios (5:45–6:05 a.m.)**, registrando un total de **720 personas** en **60 minutos consolidados**. El sistema actual opera con **un único celador ($K = 1$)**, fila única **FIFO**, población infinita y capacidad ilimitada.

<table>
  <tr>
    <td width="50%" align="center">
      <img src="public/foto1.jpg" alt="El celador escanea el carné de un estudiante con lector óptico en la portería" />
      <br />
      <sub>Validación de ingreso con lector óptico en la portería peatonal.</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/foto2.jpg" alt="Fila de estudiantes prolongándose hacia las escaleras de la estación Metro Poblado" />
      <br />
      <sub>Congestión de la fila prolongándose hacia las escaleras del Metro.</sub>
    </td>
  </tr>
</table>

---

## Datos medidos y parámetros del modelo

### Tabla 1 · Llegadas por intervalos de 5 minutos

| Intervalo | Día 1 | Día 2 | Día 3 | Total | Promedio | Tasa media ($\lambda$) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| 5:45 – 5:50 a.m. | 49 | 53 | 50 | 152 | 50,7 | 10,1 pers/min |
| 5:50 – 5:55 a.m. | 37 | 44 | 43 | 124 | 41,3 | 8,3 pers/min |
| 5:55 – 6:00 a.m. | 57 | 65 | 68 | 190 | 63,3 | 12,7 pers/min |
| 6:00 – 6:05 a.m. | 79 | 86 | 89 | 254 | 84,7 | **16,9 pers/min** |
| **Total jornada (20 min)** | **222** | **248** | **250** | **720** | **240,0** | **12,0 pers/min** |

```mermaid
xychart-beta
    title "Tasa promedio de llegadas por bloque vs. capacidad del celador (pers/min)"
    x-axis ["5:45-5:50", "5:50-5:55", "5:55-6:00", "6:00-6:05"]
    y-axis "Personas por minuto" 0 --> 20
    bar [10.1, 8.3, 12.7, 16.9]
    line [15, 15, 15, 15]
```

> La línea horizontal marca la capacidad de un solo celador ($\mu = 15\text{ pers/min}$). Entre las **6:00 y 6:05 a.m.** la demanda supera la capacidad del servidor ($\rho > 1$ transitorio), explicando el desbordamiento de la fila.

### Tablas 2 y 3 · Comportamiento del usuario y tiempos de servicio

| Condición operativa | Día 1 | Día 2 | Día 3 | Frecuencia (720) | Tiempo promedio ($t_i$) | Aporte a $\beta$ |
| :--- | :---: | :---: | :---: | ---: | ---: | ---: |
| Carné listo (físico o digital) | 1,0–2,0 s | 2,0–3,0 s | 1,5–2,5 s | 30 % (216) | 2,0 s | 0,60 s |
| Busca en el bolso | 4,0–5,0 s | 4,0–5,0 s | 4,5–5,5 s | 60 % (432) | 4,5 s | 2,70 s |
| Validación manual (cédula/horario) | 6,0–7,0 s | 6,0–8,0 s | 6,0–7,5 s | 10 % (72) | 6,8 s | 0,68 s |
| **Total / Promedio ponderado ($\beta$)** | **4,1 s** | **3,9 s** | **4,0 s** | **100 % (720)** | **3,98 s ≈ 4,0 s** | **3,98 s** |

$$\lambda = \frac{720\ \text{personas}}{60\ \text{minutos}} = 12\ \text{pers/min} \qquad \beta = \sum t_i w_i = 3.98\ \text{s} \approx 4\ \text{s} \qquad \mu = \frac{60}{4} = 15\ \text{pers/min}$$

---

## Resultados comparativos de los modelos

Con $\lambda = 12\text{ pers/min}$, $\mu = 15\text{ pers/min}$ y los costos base del informe ($C_s = \$5.500\text{/h}$, $C_K = \$20.000\text{/h}$ por servidor):

| Medida de desempeño | Actual · **M/M/1** | Propuesta 1 · **M/M/2** | Propuesta 2 · **M/D/1** |
| :--- | ---: | ---: | ---: |
| Descripción | 1 celador (servicio exponencial) | 2 celadores en paralelo | 1 torniquete automático (4 s fijos) |
| Servidores ($K$) | 1 | 2 | 1 |
| Utilización por servidor | 80 % ($\rho = 0,80$) | **40 %** ($U = 0,40$) | 80 % ($\rho = 0,80$) |
| Probabilidad sistema vacío ($P_0$) | 0,20 (20 %) | **0,4286** (42,86 %) | 0,20 (20 %) |
| Personas promedio en cola ($L_q$) | 3,2 | **0,1523** (−95,2 %) | 1,6 (−50 %) |
| Personas promedio en sistema ($L_s$) | 4,0 | **0,9523** | 2,4 |
| Espera promedio en cola ($W_q$) | 16 s | **0,76 s** | 8 s |
| Tiempo promedio en sistema ($W_s$) | 20 s | **4,76 s** | 12 s |
| **Costo total por hora ($CT$)** | **\$42.000** | **\$45.238** | **\$33.200 (Menor costo)** |

> En el modelo actual **M/M/1**, la probabilidad de encontrar exactamente 4 personas es $P_4 = 8,19\%$ y la probabilidad de superar las 4 personas es $P(L > 4) = 32,76\%$.

```mermaid
xychart-beta
    title "Costo total por hora CT = Cs·Ls + CK·K (miles de COP)"
    x-axis ["M/M/1 (Actual)", "M/M/2 (2 celadores)", "M/D/1 (Torniquete)"]
    y-axis "Miles de COP / hora" 0 --> 50
    bar [42.0, 45.2, 33.2]
```

### Conclusiones y recomendaciones clave

- **Corto plazo (medida de choque):** asignar un segundo guarda de **5:45 a 6:05 a.m.** (*M/M/2*) reduce la cola en un **95,2 %** y baja la espera a menos de 1 segundo por solo `$3.238/h` adicionales frente al esquema actual.
- **Largo plazo (infraestructura):** instalar un torniquete automático (*M/D/1*) suprime la varianza humana, recorta la cola exactamente a la **mitad** con un solo canal y logra el **menor costo total (`$33.200/h`)**.
- **Gestión institucional:** entregar oportunamente el carné físico y habilitar un respaldo *offline* del código de barras en la app institucional para evitar validaciones manuales que triplican el tiempo de atención.

---



---

## Cómo verlo o ejecutarlo

### Opción 1:

**https://maicold0930.github.io/Teoria-de-Colas/**

### Opción 2 · Instalación local:

Requiere [Node.js](https://nodejs.org/) (v20.19+ o v22+). Desde la carpeta del proyecto:

```bash
npm install
npm run dev
```

El navegador se abrirá automáticamente en `http://localhost:5173/`.

> **Nota en Windows (PowerShell):** si PowerShell bloquea `npm` por política de ejecución, ejecuta `npm.cmd install` y `npm.cmd run dev` (o usa el Símbolo del sistema / CMD).

### Comandos de verificación

| Comando | Descripción |
| :--- | :--- |
| `npm test` | Ejecuta las 10 pruebas unitarias del motor y fórmulas analíticas (Vitest). |
| `npm run build` | Verifica tipos con TypeScript (`tsc --noEmit`) y compila la versión estática en `dist/`. |
| `npm run preview` | Sirve localmente la compilación de producción (`dist/`) y la abre en el navegador. |

---

## Integrantes

- **Michael Daniel Colmenares Valderrama**
- **Sara Jiménez Restrepo**
- **Sebastián Montoya Foronda**

**Politécnico Colombiano Jaime Isaza Cadavid** · Ingeniería Informática  
Asignatura: **Investigación de Operaciones** · Medellín, 2026.
