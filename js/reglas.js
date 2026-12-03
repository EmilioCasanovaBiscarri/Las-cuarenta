/* Las cuarenta: reglas, reparto y textos.
   No toca la página: así se puede probar con Node (herramientas/comprobar.js).
   En el navegador queda disponible como window.Reglas. */
(function (raiz) {
  'use strict';

  const PALOS = [
    { id: 'oros', nombre: 'Oros', tinta: '#9a6a0c' },
    { id: 'copas', nombre: 'Copas', tinta: '#a8301f' },
    { id: 'espadas', nombre: 'Espadas', tinta: '#1f4e8c' },
    { id: 'bastos', nombre: 'Bastos', tinta: '#3c5a1c' }
  ];
  const PALO = Object.fromEntries(PALOS.map((p) => [p.id, p]));

  // Orden de la baraja española de 40 cartas: del as al 7 y después sota (10), caballo (11) y rey (12).
  const ORDEN = [1, 2, 3, 4, 5, 6, 7, 10, 11, 12];
  const FIGURAS = { 10: 'sota', 11: 'caballo', 12: 'rey' };

  // Duraciones. «hasta» es la última carta de cada palo.
  // La partida completa (las 40 cartas) queda preparada pero oculta: ponga visible: true para ofrecerla.
  const NIVELES = [
    { id: 'corta', nombre: 'Partida corta', hasta: 4, visible: true },
    { id: 'larga', nombre: 'Partida larga', hasta: 7, visible: true },
    { id: 'completa', nombre: 'Partida completa', hasta: 12, visible: false }
  ];
  const NIVEL = Object.fromEntries(NIVELES.map((n) => [n.id, n]));
  const NIVEL_INICIAL = 'corta';

  const CARTAS_EN_MANO = 3;
  const ANIMOS = ['¡Muy bien!', 'Eso es.', '¡Perfecto!', 'Muy bien hecho.', '¡Así se hace!', 'Estupendo.'];

  // Posición de un número en el orden (el as es 0) y número que va después.
  const puesto = (n) => ORDEN.indexOf(n);
  const siguiente = (n) => ORDEN[puesto(n) + 1];

  // «el 3 de copas», «el as de oros», «la sota de bastos»
  function nombre(c) {
    const palo = PALO[c.s].nombre.toLowerCase();
    if (c.n === 1) return 'el as de ' + palo;
    if (FIGURAS[c.n]) return (c.n === 10 ? 'la ' : 'el ') + FIGURAS[c.n] + ' de ' + palo;
    return 'el ' + c.n + ' de ' + palo;
  }
  const mayuscula = (t) => t[0].toUpperCase() + t.slice(1);

  // Una partida: lo que hay en cada montón (el número de arriba), el mazo y las cartas de la mano.
  function crearPartida(nivelId, azar = Math.random) {
    const nivel = NIVEL[nivelId] || NIVEL[NIVEL_INICIAL];
    const montones = {};
    const mazo = [];
    for (const p of PALOS) {
      montones[p.id] = 1; // el as ya está colocado
      for (const n of ORDEN.slice(1, puesto(nivel.hasta) + 1)) mazo.push({ s: p.id, n });
    }
    const partida = { nivel: nivel.id, montones, mazo, mano: new Array(CARTAS_EN_MANO).fill(null) };
    rellenar(partida, azar);
    return partida;
  }

  const sePuedeSubir = (partida, c) => !!c && siguiente(partida.montones[c.s]) === c.n;
  const hayJugada = (partida) => partida.mano.some((c) => sePuedeSubir(partida, c));
  const quedan = (partida) => partida.mazo.length + partida.mano.filter(Boolean).length;
  const terminada = (partida) => quedan(partida) === 0;
  const completo = (partida, paloId) => partida.montones[paloId] === NIVEL[partida.nivel].hasta;

  function sacar(partida, i) { return partida.mazo.splice(i, 1)[0]; }

  /* Rellena los huecos de la mano con cartas al azar del mazo y devuelve qué huecos son nuevos.
     Garantía: si ninguna carta visible se puede subir, se cambia una de las recién repartidas
     por una del mazo que sí se pueda (la retirada vuelve al mazo). Siempre es posible: si ninguna
     carta visible sirve, la siguiente de algún palo tiene que estar en el mazo. */
  function rellenar(partida, azar = Math.random) {
    const nuevas = [];
    partida.mano.forEach((c, i) => {
      if (!c && partida.mazo.length) {
        partida.mano[i] = sacar(partida, Math.floor(azar() * partida.mazo.length));
        nuevas.push(i);
      }
    });
    if (!hayJugada(partida) && nuevas.length) {
      const k = partida.mazo.findIndex((c) => sePuedeSubir(partida, c));
      if (k >= 0) {
        const i = nuevas[Math.floor(azar() * nuevas.length)];
        const devuelta = partida.mano[i];
        partida.mano[i] = sacar(partida, k);
        partida.mazo.push(devuelta);
      }
    }
    return nuevas;
  }

  // Sube la carta del hueco i a su montón. Devuelve la carta, o null si todavía no puede subir.
  function jugar(partida, i) {
    const c = partida.mano[i];
    if (!sePuedeSubir(partida, c)) return null;
    partida.montones[c.s] = c.n;
    partida.mano[i] = null;
    return c;
  }

  // Explicación amable cuando se toca una carta que aún no puede subir.
  function explicacion(partida, c) {
    const falta = { s: c.s, n: siguiente(partida.montones[c.s]) };
    return mayuscula(nombre(c)) + ' todavía no puede subir: antes tiene que ir ' + nombre(falta) + '.';
  }

  // Comprueba que una partida guardada tiene sentido antes de retomarla.
  function esValida(p) {
    try {
      const nivel = NIVEL[p.nivel];
      if (!nivel || !Array.isArray(p.mazo) || !Array.isArray(p.mano) || p.mano.length !== CARTAS_EN_MANO) return false;
      const cartas = p.mazo.concat(p.mano.filter(Boolean));
      const vistas = new Set();
      for (const c of cartas) {
        if (!PALO[c.s] || puesto(c.n) < 1 || c.n > nivel.hasta || c.n <= p.montones[c.s]) return false;
        const k = c.s + c.n;
        if (vistas.has(k)) return false;
        vistas.add(k);
      }
      for (const pal of PALOS) {
        const m = p.montones[pal.id];
        if (puesto(m) < 0 || m > nivel.hasta) return false;
        const faltan = puesto(nivel.hasta) - puesto(m);
        if (cartas.filter((c) => c.s === pal.id).length !== faltan) return false;
      }
      return !terminada(p) && hayJugada(p);
    } catch (e) {
      return false;
    }
  }

  const Reglas = {
    PALOS, PALO, ORDEN, FIGURAS, NIVELES, NIVEL, NIVEL_INICIAL, CARTAS_EN_MANO, ANIMOS,
    puesto, siguiente, nombre, mayuscula,
    crearPartida, rellenar, jugar, sePuedeSubir, hayJugada, quedan, terminada, completo,
    explicacion, esValida
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = Reglas;
  else raiz.Reglas = Reglas;
})(this);
