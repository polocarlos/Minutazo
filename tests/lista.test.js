import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { clave, DIFICULTADES } from '../web/sorteo.js';

const lista = JSON.parse(readFileSync(new URL('../web/lista.json', import.meta.url), 'utf8'));
const PLATAFORMAS = [
  'Netflix', 'HBO Max', 'Disney+', 'Prime Video', 'SkyShowtime', 'Movistar Plus+', 'Atresplayer',
  'RTVE Play',
];

const esTexto = (valor) => typeof valor === 'string' && valor !== '' && valor === valor.trim();
const esEnteroPositivo = (valor) => Number.isInteger(valor) && valor > 0;

test('hay al menos 100 pelis y 100 series', () => {
  assert.ok(lista.filter((titulo) => titulo.tipo === 'peli').length >= 100);
  assert.ok(lista.filter((titulo) => titulo.tipo === 'serie').length >= 100);
});

test('todos los títulos tienen todos sus datos', () => {
  for (const titulo of lista) {
    const nombre = JSON.stringify(titulo);
    assert.ok(['peli', 'serie'].includes(titulo.tipo), nombre);
    assert.ok(esTexto(titulo.titulo) && esTexto(titulo.tituloOriginal), nombre);
    assert.ok(titulo.anio >= 2000 && titulo.anio <= 2022, nombre);
    assert.ok(PLATAFORMAS.includes(titulo.plataforma), nombre);
    assert.ok(DIFICULTADES.includes(titulo.dificultad), nombre);
    assert.ok(esEnteroPositivo(titulo.duracion), nombre);
    if (titulo.tipo === 'serie') {
      assert.ok(titulo.episodios.length > 0 && titulo.episodios.every(esEnteroPositivo), nombre);
    } else {
      assert.equal(titulo.episodios, undefined, nombre);
    }
  }
});

test('no hay títulos repetidos', () => {
  const repetidos = (valores) => valores.filter((valor, i) => valores.indexOf(valor) !== i);
  assert.deepEqual(repetidos(lista.map(clave)), []);
  assert.deepEqual(repetidos(lista.map((t) => `${t.tipo} ${t.titulo.toLowerCase()} ${t.anio}`)), []);
});

test('hay pelis y series de todos los años', () => {
  for (const tipo of ['peli', 'serie']) {
    const anios = new Set(lista.filter((titulo) => titulo.tipo === tipo).map((t) => t.anio));
    assert.equal(anios.size, 23, tipo);
  }
});
