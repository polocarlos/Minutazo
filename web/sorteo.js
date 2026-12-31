// La lógica del juego, sin nada de la página: recibe la lista de títulos y devuelve datos.

export const TIPOS = ['ambas', 'peli', 'serie'];
export const DIFICULTADES = ['facil', 'media', 'dificil'];

/** Lo que distingue a un título de los demás: puede haber dos con el mismo nombre y distinto año. */
export function clave(titulo) {
  return `${titulo.tipo}|${titulo.tituloOriginal}|${titulo.anio}`;
}

/** Los años y las plataformas que aparecen en la lista, de la que más títulos tiene a la que menos. */
export function opciones(lista) {
  const anios = lista.map((titulo) => titulo.anio);
  const cuantos = new Map();
  for (const { plataforma } of lista) cuantos.set(plataforma, (cuantos.get(plataforma) ?? 0) + 1);
  return {
    primerAnio: Math.min(...anios),
    ultimoAnio: Math.max(...anios),
    plataformas: [...cuantos.keys()].sort((a, b) => cuantos.get(b) - cuantos.get(a)),
  };
}

/**
 * Convierte lo que hubiera guardado en el móvil en unos filtros válidos.
 * Lo que falte o ya no exista en la lista se sustituye por el valor inicial: todo marcado.
 */
export function prepararFiltros(guardados, { primerAnio, ultimoAnio, plataformas }) {
  const anioValido = (anio, inicial) =>
    Number.isInteger(anio) && anio >= primerAnio && anio <= ultimoAnio ? anio : inicial;
  const marcadas = (guardadas, disponibles) =>
    Array.isArray(guardadas)
      ? disponibles.filter((opcion) => guardadas.includes(opcion))
      : [...disponibles];

  return {
    desde: anioValido(guardados?.desde, primerAnio),
    hasta: anioValido(guardados?.hasta, ultimoAnio),
    tipo: TIPOS.includes(guardados?.tipo) ? guardados.tipo : 'ambas',
    dificultades: marcadas(guardados?.dificultades, DIFICULTADES),
    plataformas: marcadas(guardados?.plataformas, plataformas),
  };
}

export function filtrar(lista, { desde, hasta, tipo, dificultades, plataformas }) {
  return lista.filter(
    (titulo) =>
      titulo.anio >= desde &&
      titulo.anio <= hasta &&
      (tipo === 'ambas' || titulo.tipo === tipo) &&
      dificultades.includes(titulo.dificultad) &&
      plataformas.includes(titulo.plataforma),
  );
}

/** Un elemento al azar. `azar` devuelve un número entre 0 y 1, sin llegar a 1. */
function alAzar(elementos, azar) {
  return elementos[Math.floor(azar() * elementos.length)];
}

/** Todos los episodios tienen la misma probabilidad, sea cual sea su temporada. */
export function elegirEpisodio(episodiosPorTemporada, azar = Math.random) {
  const episodios = episodiosPorTemporada.flatMap((cuantos, indice) =>
    Array.from({ length: cuantos }, (_, i) => ({ temporada: indice + 1, episodio: i + 1 })),
  );
  return alAzar(episodios, azar);
}

/**
 * Sortea un título que cumpla los filtros y que no haya salido.
 *
 * `salidos` son las claves de los que ya han salido, por orden. Cuando se agotan los que cumplen
 * los filtros, se olvidan esos y se empieza de nuevo, sin repetir el último si hay más de uno.
 *
 * Devuelve `null` si ningún título cumple los filtros. Si no, el título, el episodio (solo en las
 * series) y la nueva lista de salidos.
 */
export function sortear(lista, filtros, salidos = [], azar = Math.random) {
  const candidatos = filtrar(lista, filtros);
  if (candidatos.length === 0) return null;

  let yaSalidos = salidos;
  let pendientes = candidatos.filter((titulo) => !salidos.includes(clave(titulo)));

  if (pendientes.length === 0) {
    const claves = candidatos.map(clave);
    yaSalidos = salidos.filter((salido) => !claves.includes(salido));
    const ultimo = salidos.at(-1);
    pendientes = candidatos.filter((titulo) => clave(titulo) !== ultimo);
    if (pendientes.length === 0) pendientes = candidatos;
  }

  const titulo = alAzar(pendientes, azar);
  return {
    titulo,
    episodio: titulo.tipo === 'serie' ? elegirEpisodio(titulo.episodios, azar) : null,
    salidos: [...yaSalidos, clave(titulo)],
  };
}

export function enlaceJustWatch(titulo) {
  return `https://www.justwatch.com/es/buscar?q=${encodeURIComponent(titulo.titulo)}`;
}
