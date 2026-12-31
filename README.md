# Minutazo

Una web pequeña para jugar con amigos desde el móvil: sortea una peli o un episodio famoso y el otro
equipo intenta adivinarlo por una sola escena.

**Jugar: https://polocarlos.github.io/Minutazo/**

## Cómo se juega

1. El equipo A elige los filtros y pulsa «Sortear». El resultado sale tapado y solo se ve cuánto dura.
2. El equipo B dice un minuto y un segundo, sin pasarse de esa duración.
3. El equipo A destapa el resultado sin que lo vea el B, busca el título en su plataforma, va a ese
   momento y enseña solo esa escena.
4. El equipo B adivina de qué peli o serie es.

En las series, la duración es la de un episodio normal: el que toque puede durar algo más o menos.
Las plataformas cambian de catálogo; si un título no está, la ficha enlaza a JustWatch.

## Añadir títulos

Los títulos están en [web/lista.json](web/lista.json), uno por línea:

```json
{ "tipo": "peli", "titulo": "Origen", "tituloOriginal": "Inception", "anio": 2010, "plataforma": "Movistar Plus+", "dificultad": "facil", "duracion": 148 }
{ "tipo": "serie", "titulo": "Dark", "tituloOriginal": "Dark", "anio": 2017, "plataforma": "Netflix", "dificultad": "media", "duracion": 53, "episodios": [10, 8, 8] }
```

- `anio`: el del estreno, entre 2000 y 2022.
- `dificultad`: `facil`, `media` o `dificil`, según lo famoso que sea el título en España. Los de la
  lista parten de los votos que tienen en IMDb, con ajustes a mano.
- `duracion`: en minutos. En las series, la de un episodio normal.
- `episodios`: solo en las series, cuántos tiene cada temporada.
- `plataforma`: escrita igual que en los demás títulos. Si es nueva, añádela también en
  [tests/lista.test.js](tests/lista.test.js).

Las pruebas avisan si falta un dato o hay un título repetido. Solo hace falta Node.js:

```
node --test
```

Al subir un cambio a `main`, GitHub pasa las pruebas y publica la carpeta `web`.

## Licencia

[MIT](LICENSE)
