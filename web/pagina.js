// La página: enseña los filtros y el resultado. Las reglas del sorteo están en sorteo.js.

import { DIFICULTADES, enlaceJustWatch, opciones, prepararFiltros, sortear } from './sorteo.js';

const elemento = (id) => document.getElementById(id);
const formulario = elemento('filtros');
const desde = elemento('desde');
const hasta = elemento('hasta');
const aleatoria = elemento('aleatoria');
const plataformas = elemento('plataformas');
const aviso = elemento('aviso');
const resultado = elemento('resultado');
const ficha = elemento('ficha');
const tapa = elemento('tapa');

let lista = [];
let salidos = leer('salidos') ?? [];
let actual = null;

// Lo que se recuerda en el móvil. Si el navegador no lo permite, se juega igual.

function leer(nombre) {
  try {
    return JSON.parse(localStorage.getItem(`minutazo.${nombre}`));
  } catch {
    return null;
  }
}

function guardar(nombre, valor) {
  try {
    localStorage.setItem(`minutazo.${nombre}`, JSON.stringify(valor));
  } catch {
    // Sin almacenamiento, los filtros duran hasta cerrar la página.
  }
}

// Filtros

function pintarFiltros(disponibles, filtros) {
  for (let anio = disponibles.primerAnio; anio <= disponibles.ultimoAnio; anio++) {
    desde.add(new Option(anio, anio));
    hasta.add(new Option(anio, anio));
  }
  desde.value = filtros.desde;
  hasta.value = filtros.hasta;
  formulario.elements.tipo.value = filtros.tipo;
  for (const casilla of formulario.elements.dificultad) {
    casilla.checked = filtros.dificultades.includes(casilla.value);
  }
  ajustarDificultad();

  for (const plataforma of disponibles.plataformas) {
    const casilla = document.createElement('input');
    casilla.type = 'checkbox';
    casilla.name = 'plataforma';
    casilla.value = plataforma;
    casilla.checked = filtros.plataformas.includes(plataforma);
    const nombre = document.createElement('span');
    nombre.textContent = plataforma;
    const etiqueta = document.createElement('label');
    etiqueta.className = 'opcion';
    etiqueta.append(casilla, nombre);
    plataformas.append(etiqueta);
  }
}

/** «Aleatoria» equivale a no elegir ninguna de las otras tres, o a elegirlas todas. */
function ajustarDificultad() {
  const casillas = [...formulario.elements.dificultad];
  const marcadas = casillas.filter((casilla) => casilla.checked).length;
  aleatoria.checked = marcadas === 0 || marcadas === casillas.length;
  if (aleatoria.checked) for (const casilla of casillas) casilla.checked = false;
}

function leerFiltros() {
  const datos = new FormData(formulario);
  return {
    desde: Number(desde.value),
    hasta: Number(hasta.value),
    tipo: datos.get('tipo'),
    dificultades: aleatoria.checked ? DIFICULTADES : datos.getAll('dificultad'),
    plataformas: datos.getAll('plataforma'),
  };
}

formulario.addEventListener('change', (evento) => {
  // Si los años se cruzan, el otro se mueve hasta el que se acaba de elegir.
  if (Number(desde.value) > Number(hasta.value)) {
    if (evento.target === desde) hasta.value = desde.value;
    else desde.value = hasta.value;
  }
  if (evento.target === aleatoria) {
    for (const casilla of formulario.elements.dificultad) casilla.checked = false;
  }
  ajustarDificultad();
  aviso.textContent = '';
  guardar('filtros', leerFiltros());
});

// Resultado

function nuevoSorteo() {
  const sorteo = sortear(lista, leerFiltros(), salidos);
  if (!sorteo) {
    aviso.textContent = 'Ningún título cumple estos filtros. Amplía los años o marca más opciones.';
    return;
  }

  actual = sorteo;
  salidos = sorteo.salidos;
  guardar('salidos', salidos);

  // La ficha se queda vacía hasta destaparla: así el título no se puede ver ni oír antes.
  ficha.replaceChildren();
  elemento('duracion').textContent = sorteo.titulo.duracion;
  tapa.hidden = false;
  tapa.classList.remove('abierta');
  formulario.hidden = true;
  resultado.hidden = false;
  tapa.focus();
}

function parrafo(texto, clase = '') {
  const p = document.createElement('p');
  p.className = clase;
  p.textContent = texto;
  return p;
}

function destapar() {
  if (tapa.classList.contains('abierta')) return;
  const { titulo, episodio } = actual;

  const nombre = document.createElement('h2');
  nombre.textContent = titulo.titulo;
  nombre.tabIndex = -1;

  const enlace = document.createElement('a');
  enlace.href = enlaceJustWatch(titulo);
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.textContent = '¿No está? Búscala en JustWatch';

  ficha.replaceChildren(nombre, parrafo(`Título original: ${titulo.tituloOriginal}`));
  if (episodio) {
    ficha.append(parrafo(`Temporada ${episodio.temporada}, episodio ${episodio.episodio}`, 'episodio'));
  }
  ficha.append(
    parrafo(`${titulo.plataforma}, ${titulo.anio}`, 'donde'),
    parrafo(episodio ? `Un episodio dura unos ${titulo.duracion} min` : `Dura ${titulo.duracion} min`),
    enlace,
  );

  tapa.classList.add('abierta');
  nombre.focus();
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  nuevoSorteo();
});
tapa.addEventListener('click', destapar);
tapa.addEventListener('animationend', () => {
  tapa.hidden = true;
});
elemento('otra').addEventListener('click', nuevoSorteo);
elemento('cambiar').addEventListener('click', () => {
  resultado.hidden = true;
  formulario.hidden = false;
  elemento('sortear').focus();
});

// Arranque

try {
  const respuesta = await fetch('lista.json');
  if (!respuesta.ok) throw new Error(`lista.json: ${respuesta.status}`);
  lista = await respuesta.json();
  const disponibles = opciones(lista);
  pintarFiltros(disponibles, prepararFiltros(leer('filtros'), disponibles));
  elemento('sortear').disabled = false;
} catch (error) {
  console.error(error);
  aviso.textContent = 'No se ha podido cargar la lista. Recarga la página.';
}
