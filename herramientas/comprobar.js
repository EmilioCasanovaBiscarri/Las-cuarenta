/* Simula muchas partidas y comprueba que nunca faltan jugadas.
   Uso: node herramientas/comprobar.js */
'use strict';
const path = require('path');
const R = require(path.join(__dirname, '..', 'js', 'reglas.js'));

const PARTIDAS = 20000;
let errores = 0;
function mal(msg) { errores++; if (errores <= 20) console.error('✗ ' + msg); }

// Generador con semilla, para que un fallo se pueda repetir.
function azarConSemilla(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Textos
const t = (s, n) => R.nombre({ s, n });
if (t('copas', 1) !== 'el as de copas') mal('Nombre del as');
if (t('oros', 3) !== 'el 3 de oros') mal('Nombre del 3');
if (t('bastos', 10) !== 'la sota de bastos') mal('Nombre de la sota');
if (t('espadas', 11) !== 'el caballo de espadas') mal('Nombre del caballo');
{
  const p = { nivel: 'corta', montones: { oros: 1, copas: 1, espadas: 2, bastos: 1 }, mazo: [], mano: [] };
  const e = R.explicacion(p, { s: 'espadas', n: 4 });
  if (e !== 'El 4 de espadas todavía no puede subir: antes tiene que ir el 3 de espadas.') mal('Explicación: ' + e);
  const p2 = { nivel: 'completa', montones: { oros: 6, copas: 1, espadas: 1, bastos: 1 }, mazo: [], mano: [] };
  const e2 = R.explicacion(p2, { s: 'oros', n: 10 });
  if (e2 !== 'La sota de oros todavía no puede subir: antes tiene que ir el 7 de oros.') mal('Explicación sota: ' + e2);
}

for (const nivel of R.NIVELES) {
  const total = 4 * R.puesto(nivel.hasta);
  let turnos = 0;
  for (let k = 0; k < PARTIDAS; k++) {
    const semilla = k * 7919 + nivel.hasta;
    const azar = azarConSemilla(semilla);
    const p = R.crearPartida(nivel.id, azar);
    const donde = `[${nivel.id}, semilla ${semilla}]`;
    if (R.quedan(p) !== total) mal(`${donde} empieza con ${R.quedan(p)} cartas en vez de ${total}`);
    if (!R.esValida(p)) mal(`${donde} la partida recién creada no pasa esValida`);

    let jugadas = 0;
    while (!R.terminada(p)) {
      turnos++;
      const buenas = p.mano.map((c, i) => (R.sePuedeSubir(p, c) ? i : -1)).filter((i) => i >= 0);
      if (!buenas.length) { mal(`${donde} sin jugada tras ${jugadas} jugadas: ${JSON.stringify(p.mano)}`); break; }
      const huecos = p.mano.filter((c) => !c).length;
      if (huecos && p.mazo.length) mal(`${donde} hay huecos con cartas en el mazo`);

      // Tocar una carta que no puede subir no cambia nada.
      const mala = p.mano.findIndex((c) => c && !R.sePuedeSubir(p, c));
      if (mala >= 0) {
        const antes = JSON.stringify(p);
        if (R.jugar(p, mala) !== null || JSON.stringify(p) !== antes) mal(`${donde} una carta mala ha cambiado la partida`);
      }

      const i = buenas[Math.floor(azar() * buenas.length)];
      const c = R.jugar(p, i);
      if (!c) { mal(`${donde} no se ha podido jugar una carta buena`); break; }
      jugadas++;
      R.rellenar(p, azar);
      if (!R.terminada(p) && !R.esValida(p)) mal(`${donde} estado no válido tras ${jugadas} jugadas`);
    }
    if (jugadas !== total) mal(`${donde} se han jugado ${jugadas} cartas en vez de ${total}`);
    for (const pal of R.PALOS) if (!R.completo(p, pal.id)) mal(`${donde} el palo ${pal.id} no está completo`);
  }
  console.log(`${nivel.nombre} (hasta ${nivel.hasta}): ${PARTIDAS} partidas, ${turnos} turnos comprobados.`);
}

if (errores) { console.error(`\n${errores} errores.`); process.exit(1); }
console.log('\n✓ En todas las partidas hubo siempre al menos una carta que podía subir.');
