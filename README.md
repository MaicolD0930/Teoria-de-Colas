# Teoría de colas en la portería Metro Poblado

Sitio del trabajo práctico de Investigación de Operaciones sobre la fila de la portería peatonal del Politécnico Colombiano Jaime Isaza Cadavid, en la sede El Poblado (estación Metro Poblado, Medellín).

Entre las 5:45 y las 6:05 a.m. el Metro descarga pasajeros y un solo celador revisa el carné. La fila llega hasta las escaleras. El sitio cuenta cómo se midió ese sistema, calcula los modelos M/M/1, M/M/2 y M/D/1, y compara el costo de cada alternativa.

## Contexto

Durante tres mañanas se observaron 20 minutos (5:45–6:05 a.m.). En total se contaron 720 personas.

La demanda no es pareja. El promedio de llegadas por intervalo de 5 minutos (Tabla 1) baja hacia las 5:50 y se dispara entre las 6:00 y las 6:05:

| Intervalo | Promedio | Tasa |
| --- | ---: | ---: |
| 5:45–5:50 | 50,7 personas | 10,1 pers/min |
| 5:50–5:55 | 41,3 personas | 8,3 pers/min |
| 5:55–6:00 | 63,3 personas | 12,7 pers/min |
| 6:00–6:05 | 84,7 personas | 16,9 pers/min |

Hay tres formas de llegar a la puerta (Tablas 2 y 3):

| Tipo | Proporción | Tiempo promedio |
| --- | ---: | ---: |
| Carné listo | 30 % (216) | 2,0 s |
| Busca en el bolso | 60 % (432) | 4,5 s |
| Validación manual | 10 % (72) | 6,8 s |

El tiempo promedio ponderado es β = 3,98 s, que el modelo redondea a 4 s. Con eso la tasa de servicio es µ = 60 / 4 = 15 personas por minuto. La tasa media de llegadas es λ = 720 / 60 = 12 personas por minuto.

## Contenido

La página recorre el informe y después deja correr las tres simulaciones.

1. **Portada.** El problema, los autores y la fila caminando hacia la portería.
2. **El problema y el lugar.** Qué pasa a las 5:45 a.m. y cómo funciona la portería peatonal.
3. **Objetivo.** Medir, modelar y proponer.
4. **Notación de Kendall-Lee.** Llegadas Poisson, servicio exponencial y un celador (M/M/1).
5. **Datos.** Tabla 1 de llegadas, Tabla 2 de tiempos y Tabla 3 de cómo llega la gente.
6. **Parámetros.** Cómo se obtienen λ, β y µ, con la fórmula de β explicada al pasar el cursor.
7. **Modelo actual (M/M/1).** Un celador. Las personas bajan la escalera, hacen una sola fila y pasan cuando el celador las llama. El letrero se pone rojo mientras atiende.
8. **Análisis.** Por qué el promedio esconde los picos del Metro, la varianza del servicio y el efecto de tener un solo canal.
9. **Propuesta 1 (M/M/2).** Un segundo celador de 5:45 a 6:05 a.m. Las dos porterías comparten la misma fila: atiende el celador que queda libre.
10. **Propuesta 2 (M/D/1).** Un torniquete de 4 segundos fijos. La luz pasa a verde y la talanquera se levanta cuando alguien llega al lector.
11. **Costos.** CT = Cs·Ls + CK·K. Los valores se pueden cambiar y se usan también en los simuladores.
12. **Conclusiones.** Qué modelo alivia la fila y cuál sale más económico.

Cada simulación permite λ constante (12 pers/min) u oleadas reales según la Tabla 1, velocidad 1×, 2.5× o 5× (la predeterminada es 2.5×), pausa y reinicio. El reloj y el paso de las personas avanzan juntos. Las medidas del panel salen del motor de cola, no del dibujo.

## Resultados del informe

Con λ = 12 pers/min, µ = 15 pers/min y los costos de partida (Cs = 5.500, CK del celador = 20.000, CK del torniquete = 20.000):

| | M/M/1 actual | M/M/2 | M/D/1 |
| --- | ---: | ---: | ---: |
| Utilización | ρ = 0,80 | 40 % por servidor | ρ = 0,80 |
| Lq | 3,2 | 0,1523 | 1,6 |
| Ls | 4 | 0,9523 | 2,4 |
| Wq | 16 s | 0,76 s | 8 s |
| Ws | 20 s | 4,76 s | 12 s |
| Costo total | $42.000 | $45.238 | $33.200 |

En M/M/1, P₀ = 0,20, P₄ = 8,19 % y P(L > 4) = 32,76 %. En M/M/2, P₀ = 0,4286. El torniquete es la opción de menor costo con estos valores.

## Cómo ejecutarlo

Hace falta Node.js con npm.

```bash
npm install
npm run dev
```

El sitio queda en `http://localhost:5173/`.

```bash
npm test
npm run build
npm run preview
```

`npm test` comprueba el motor de simulación. `npm run build` genera la versión estática en `dist/`.

  
Integrantes

- Michael Daniel Colmenares Valderrama
- Sara Jiménez Restrepo
- Sebastián Montoya Foronda

Politécnico Colombiano Jaime Isaza Cadavid · Ingeniería Informática · Medellín, 2026.
