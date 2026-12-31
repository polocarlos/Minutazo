import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  clave,
  elegirEpisodio,
  enlaceJustWatch,
  filtrar,
  opciones,
  prepararFiltros,
  sortear,
} from '../web/sorteo.js';

const peli = (titulo, anio, plataforma, dificultad = 'facil') => ({
  tipo: 'peli', titulo, tituloOriginal: titulo, anio, plataforma, dificultad, duracion: 100,
});
const serie = (titulo, anio, plataforma, episodios) => ({
  tipo: 'serie', titulo, tituloOriginal: titulo, anio, plataforma, dificultad: 'media', duracion: 50,
  episodios,
});

const lista = [
  peli('A', 2000, 'Netflix'),
  peli('B', 2010, 'Disney+'),
  peli('C', 2022, 'Netflix', 'dificil'),
  serie('D', 2010, 'Netflix', [2, 3]),
  serie('E', 2015, 'HBO Max', [1]),
];
const todo = prepararFiltros(null, opciones(lista));
const titulos = (elementos) => elementos.map((elemento) => elemento.titulo).join('');

/** Encadena varios sorteos y devuelve los títulos en el orden en que salen. */
function sortearVarios(cuantos, filtros, salidos = []) {
  const orden = [];
  for (let i = 0; i < cuantos; i++) {
    const resultado = sortear(lista, filtros, salidos);
    salidos = resultado.salidos;
    orden.push(resultado.titulo.titulo);
  }
  return { orden, salidos };
}

test('las opciones salen de la lista, con las plataformas ordenadas por número de títulos', () => {
  assert.deepEqual(opciones([...lista, peli('F', 2005, 'HBO Max')]), {
    primerAnio: 2000, ultimoAnio: 2022, plataformas: ['Netflix', 'HBO Max', 'Disney+'],
  });
});

test('sin tocar los filtros entra toda la lista', () => {
  assert.equal(titulos(filtrar(lista, todo)), 'ABCDE');
});

test('filtra por años, con los dos extremos incluidos', () => {
  assert.equal(titulos(filtrar(lista, { ...todo, desde: 2010, hasta: 2015 })), 'BDE');
  assert.equal(titulos(filtrar(lista, { ...todo, desde: 2022, hasta: 2022 })), 'C');
});

test('filtra por peli o serie', () => {
  assert.equal(titulos(filtrar(lista, { ...todo, tipo: 'peli' })), 'ABC');
  assert.equal(titulos(filtrar(lista, { ...todo, tipo: 'serie' })), 'DE');
});

test('filtra por dificultad', () => {
  assert.equal(titulos(filtrar(lista, { ...todo, dificultades: ['facil'] })), 'AB');
  assert.equal(titulos(filtrar(lista, { ...todo, dificultades: ['media', 'dificil'] })), 'CDE');
  assert.equal(titulos(filtrar(lista, { ...todo, dificultades: [] })), '');
});

test('filtra por plataformas', () => {
  assert.equal(titulos(filtrar(lista, { ...todo, plataformas: ['Disney+', 'HBO Max'] })), 'BE');
  assert.equal(titulos(filtrar(lista, { ...todo, plataformas: [] })), '');
});

test('recupera los filtros guardados y corrige los que no valen', () => {
  const guardados = {
    desde: 2010, hasta: 1980, tipo: 'corto', dificultades: ['dificil', 'imposible'],
    plataformas: ['Netflix', 'Otra'],
  };
  assert.deepEqual(prepararFiltros(guardados, opciones(lista)), {
    desde: 2010, hasta: 2022, tipo: 'ambas', dificultades: ['dificil'], plataformas: ['Netflix'],
  });
});

test('los filtros guardados antes de que hubiera dificultad la tienen toda marcada', () => {
  const { dificultades } = prepararFiltros({ tipo: 'peli' }, opciones(lista));
  assert.deepEqual(dificultades, ['facil', 'media', 'dificil']);
});

test('si ningún título cumple los filtros, no sale nada', () => {
  assert.equal(sortear(lista, { ...todo, desde: 2001, hasta: 2005 }), null);
});

test('no repite hasta agotar los que cumplen los filtros', () => {
  for (let vez = 0; vez < 200; vez++) {
    const { orden } = sortearVarios(lista.length * 2, todo);
    assert.equal(new Set(orden.slice(0, 5)).size, 5);
    assert.equal(new Set(orden.slice(5)).size, 5);
    assert.notEqual(orden[4], orden[5], 'el último no sale otra vez al empezar de nuevo');
  }
});

test('al agotar un filtro no se olvida lo que ha salido con otros', () => {
  const { salidos } = sortearVarios(1, { ...todo, plataformas: ['Disney+'] });
  const despues = sortearVarios(4, { ...todo, tipo: 'serie' }, salidos);
  assert.ok(despues.salidos.includes(clave(lista[1])));
});

test('con un solo título que cumpla los filtros, sale siempre ese', () => {
  assert.deepEqual(sortearVarios(3, { ...todo, plataformas: ['Disney+'] }).orden, ['B', 'B', 'B']);
});

test('las series llevan episodio y las pelis no', () => {
  assert.equal(sortear(lista, { ...todo, tipo: 'peli' }).episodio, null);
  assert.deepEqual(sortear(lista, { ...todo, plataformas: ['HBO Max'] }).episodio, {
    temporada: 1, episodio: 1,
  });
});

test('pueden salir todos los episodios que existen, y solo esos', () => {
  const elegidos = [0, 0.2, 0.4, 0.6, 0.999].map((numero) => elegirEpisodio([2, 3], () => numero));
  assert.deepEqual(
    elegidos.map(({ temporada, episodio }) => `${temporada}x${episodio}`),
    ['1x1', '1x2', '2x1', '2x2', '2x3'],
  );
});

test('el enlace busca el título en JustWatch España', () => {
  assert.equal(
    enlaceJustWatch({ titulo: '¿Qué? & más' }),
    'https://www.justwatch.com/es/buscar?q=%C2%BFQu%C3%A9%3F%20%26%20m%C3%A1s',
  );
});
