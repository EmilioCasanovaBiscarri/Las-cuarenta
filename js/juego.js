/* Las cuarenta: funcionamiento de la página (dibujo de cartas, toques, pista, guardado).
   Las reglas están en reglas.js. */
(function () {
  'use strict';
  const R = window.Reglas;

  const SEGUNDOS_PISTA = 12;
  const CLAVE_NIVEL = 'lascuarenta-nivel';
  const CLAVE_PARTIDA = 'lascuarenta-partida';
  const CLAVE_TAMANO = 'lascuarenta-tamano'; // 'grande' agranda letra y cartas (opción preparada, sin botón todavía)

  const $ = (id) => document.getElementById(id);
  const montonesEl = $('montones');
  const manoEl = $('mano');
  const mensajeEl = $('mensaje');
  const quedanEl = $('quedan');
  const finalEl = $('final');
  const todoEl = $('todo');
  const opcionesEl = $('opciones');
  const entradaEl = $('entrada');

  // localStorage puede no estar disponible (modo privado, ajustes del navegador…)
  const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin guardado */ } };
  const borrar = (k) => { try { localStorage.removeItem(k); } catch (e) { /* nada */ } };

  if (leer(CLAVE_TAMANO) === 'grande') document.documentElement.dataset.tamano = 'grande';

  const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Dibujo de las cartas (SVG original) ---------- */

  const PINTAS = {
    1: [[50, 75]],
    2: [[50, 42], [50, 108]],
    3: [[50, 36], [50, 75], [50, 114]],
    4: [[33, 42], [67, 42], [33, 108], [67, 108]],
    5: [[33, 40], [67, 40], [50, 75], [33, 110], [67, 110]],
    6: [[33, 36], [67, 36], [33, 75], [67, 75], [33, 114], [67, 114]],
    7: [[33, 32], [67, 32], [50, 53], [33, 75], [67, 75], [33, 116], [67, 116]]
  };

  function simbolo(palo, x, y, tam) {
    return `<use href="#s-${palo}" x="${x - tam / 2}" y="${y - tam / 2}" width="${tam}" height="${tam}"/>`;
  }

  function cartaSVG(c) {
    const p = R.PALO[c.s];
    const esquina = (x, y) =>
      `<text x="${x}" y="${y}" font-family="'Alegreya SC',Georgia,serif" font-weight="700" font-size="${c.n >= 10 ? 19 : 22}" fill="${p.tinta}" text-anchor="middle">${c.n}</text>`;
    let centro;
    if (R.FIGURAS[c.n]) {
      // Sota, caballo y rey: el palo grande y una banda con el nombre, para que se distingan sin dudar.
      const palabra = R.mayuscula(R.FIGURAS[c.n]);
      centro = simbolo(c.s, 50, 58, 52) +
        `<rect x="14" y="94" width="72" height="26" rx="4" fill="${p.tinta}"/>` +
        `<text x="50" y="113" font-family="'Alegreya SC',Georgia,serif" font-weight="700" font-size="17" fill="#fbf6e9" text-anchor="middle">${palabra}</text>`;
    } else {
      const tam = c.n === 1 ? 54 : c.n <= 3 ? 32 : c.n <= 5 ? 27 : 24;
      centro = PINTAS[c.n].map(([x, y]) => simbolo(c.s, x, y, tam)).join('');
    }
    return `<svg viewBox="0 0 100 150" aria-hidden="true" focusable="false">` +
      `<rect x="1" y="1" width="98" height="148" rx="9" fill="#fbf6e9" stroke="#b9ad8e" stroke-width="1.5"/>` +
      `<rect x="6" y="6" width="88" height="138" rx="5" fill="none" stroke="${p.tinta}" stroke-width="1.2" opacity=".55"/>` +
      esquina(14, 27) + esquina(86, 139) + centro + `</svg>`;
  }

  /* ---------- Estado ---------- */

  let partida = null;
  let ocupado = false;
  let relojPista = null;
  let mensajePista = false;

  function nivelGuardado() {
    const id = leer(CLAVE_NIVEL);
    return R.NIVEL[id] ? id : R.NIVEL_INICIAL;
  }

  function guardarPartida() {
    if (partida && !R.terminada(partida)) guardar(CLAVE_PARTIDA, JSON.stringify(partida));
    else borrar(CLAVE_PARTIDA);
  }

  function decir(texto) {
    mensajePista = false;
    mensajeEl.textContent = texto;
  }

  /* ---------- Pintar ---------- */

  function pintarOpciones() {
    const visibles = R.NIVELES.filter((n) => n.visible || n.id === partida.nivel);
    opcionesEl.innerHTML = visibles.map((n) =>
      `<button class="opcion" type="button" data-nivel="${n.id}" aria-pressed="${n.id === partida.nivel}">${n.nombre}</button>`
    ).join('');
    entradaEl.textContent = R.NIVEL[partida.nivel].hasta > 7
      ? 'Toque la carta que pueda subir a su palo. Van en orden: as, 2, 3… hasta el 7, y después sota, caballo y rey.'
      : 'Toque la carta que pueda subir a su palo. Van en orden: después del as, el 2; después del 2, el 3…';
  }

  function pintarMontones(recien) {
    montonesEl.innerHTML = R.PALOS.map((p) => {
      const n = partida.montones[p.id];
      const lleno = R.completo(partida, p.id);
      const etiqueta = `${p.nombre}: arriba está ${R.nombre({ s: p.id, n })}${lleno ? '. Palo completo' : ''}`;
      return `<div role="img" aria-label="${etiqueta}">` +
        `<div class="monton${recien === p.id ? ' sube' : ''}" data-palo="${p.id}">${cartaSVG({ s: p.id, n })}` +
        `${lleno ? '<span class="hecho" aria-hidden="true">✓</span>' : ''}</div>` +
        `<div class="nombre-palo" aria-hidden="true">${p.nombre}</div></div>`;
    }).join('');
  }

  function pintarMano(nuevas, enfocar) {
    manoEl.innerHTML = partida.mano.map((c, i) =>
      `<div class="hueco">${c
        ? `<button class="carta${nuevas.includes(i) ? ' entra' : ''}" type="button" data-i="${i}" aria-label="${R.nombre(c)}">${cartaSVG(c)}</button>`
        : ''}</div>`
    ).join('');
    const n = R.quedan(partida);
    quedanEl.textContent = n === 0 ? '' : n === 1 ? 'Queda 1 carta por colocar.' : `Quedan ${n} cartas por colocar.`;
    if (enfocar != null) {
      const b = manoEl.querySelector(`[data-i="${enfocar}"]`) || manoEl.querySelector('.carta');
      if (b) b.focus({ preventScroll: true });
    }
  }

  /* ---------- Pista ---------- */

  function quitarPista() {
    manoEl.querySelectorAll('.pista').forEach((b) => b.classList.remove('pista'));
    if (mensajePista) decir('');
  }

  function armarPista() {
    clearTimeout(relojPista);
    quitarPista();
    if (!partida || R.terminada(partida)) return;
    relojPista = setTimeout(() => {
      const i = partida.mano.findIndex((c) => R.sePuedeSubir(partida, c));
      const b = manoEl.querySelector(`[data-i="${i}"]`);
      if (!b) return;
      if (sinMovimiento()) {
        // Sin brillo: se nombra la carta.
        decir(`Fíjese en ${R.nombre(partida.mano[i])}: esa carta puede subir.`);
      } else {
        b.classList.add('pista');
        decir('Fíjese en la carta que brilla: esa puede subir.');
      }
      mensajePista = true;
    }, SEGUNDOS_PISTA * 1000);
  }

  /* ---------- Partida ---------- */

  function empezar(nivelId, guardada) {
    partida = guardada || R.crearPartida(nivelId);
    ocupado = false;
    cerrarFinal();
    pintarOpciones();
    pintarMontones();
    pintarMano(partida.mano.map((_, i) => i));
    decir(guardada
      ? 'Puede seguir con la partida donde la dejó.'
      : 'Empiece cuando quiera. Busque un 2 de cualquier palo.');
    guardarPartida();
    armarPista();
  }

  function tocar(i, boton) {
    if (ocupado) return;
    const c = partida.mano[i];
    if (!c) return;
    armarPista();

    if (!R.sePuedeSubir(partida, c)) {
      boton.classList.remove('no');
      void boton.offsetWidth; // reinicia la animación
      boton.classList.add('no');
      decir(R.explicacion(partida, c));
      return;
    }

    ocupado = true;
    const teniaFoco = document.activeElement === boton;
    const desde = boton.getBoundingClientRect();
    const hasta = montonesEl.querySelector(`[data-palo="${c.s}"]`).getBoundingClientRect();
    R.jugar(partida, i);

    let volando = null;
    if (!sinMovimiento()) {
      volando = document.createElement('div');
      volando.className = 'vuela';
      volando.innerHTML = cartaSVG(c);
      Object.assign(volando.style, {
        left: desde.left + 'px', top: desde.top + 'px', width: desde.width + 'px', height: desde.height + 'px'
      });
      document.body.appendChild(volando);
    }
    pintarMano([]);

    const aterriza = () => {
      if (volando) volando.remove();
      pintarMontones(c.s);
      decir(R.ANIMOS[Math.floor(Math.random() * R.ANIMOS.length)]);
      setTimeout(() => {
        const nuevas = R.rellenar(partida);
        pintarMano(nuevas, teniaFoco ? i : null);
        guardarPartida();
        ocupado = false;
        if (R.terminada(partida)) {
          clearTimeout(relojPista);
          setTimeout(abrirFinal, sinMovimiento() ? 0 : 400);
        } else {
          armarPista();
        }
      }, sinMovimiento() ? 0 : 280);
    };

    if (!volando) { aterriza(); return; }
    let hecho = false;
    const unaVez = () => { if (!hecho) { hecho = true; aterriza(); } };
    requestAnimationFrame(() => requestAnimationFrame(() => {
      volando.style.transform =
        `translate(${hasta.left - desde.left}px, ${hasta.top - desde.top}px) scale(${hasta.width / desde.width})`;
    }));
    volando.addEventListener('transitionend', unaVez);
    setTimeout(unaVez, 750);
  }

  function abrirFinal() {
    finalEl.hidden = false;
    todoEl.inert = true;
    $('otra').focus();
  }
  function cerrarFinal() {
    finalEl.hidden = true;
    todoEl.inert = false;
  }

  /* ---------- Eventos ---------- */

  manoEl.addEventListener('click', (e) => {
    const b = e.target.closest('.carta');
    if (b) tocar(+b.dataset.i, b);
  });

  // Cualquier toque en la pantalla quita la pista y vuelve a empezar la cuenta.
  document.addEventListener('pointerdown', (e) => {
    if (partida && !e.target.closest('.carta')) armarPista();
  });

  opcionesEl.addEventListener('click', (e) => {
    const b = e.target.closest('.opcion');
    if (!b || ocupado) return;
    const id = b.dataset.nivel;
    guardar(CLAVE_NIVEL, id);
    empezar(id);
  });

  $('otra').addEventListener('click', () => empezar(partida.nivel));

  /* ---------- Arranque ---------- */

  // Nivel por la dirección (?nivel=completa), útil para probar la partida completa antes de ofrecerla.
  const pedido = new URLSearchParams(location.search).get('nivel');
  if (R.NIVEL[pedido]) guardar(CLAVE_NIVEL, pedido);

  // La partida empieza al pulsar «Jugar» en la portada. Si quedó una a medias, se retoma.
  $('jugar').addEventListener('click', () => {
    $('inicio').hidden = true;
    todoEl.hidden = false;
    let guardada = null;
    try { guardada = JSON.parse(leer(CLAVE_PARTIDA)); } catch (e) { guardada = null; }
    const nivel = nivelGuardado();
    if (guardada && guardada.nivel === nivel && R.esValida(guardada)) empezar(nivel, guardada);
    else empezar(nivel);
    $('titulo').focus({ preventScroll: true });
  });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* sin modo sin conexión */ });
    });
  }
})();
