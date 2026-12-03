# Las cuarenta

**Jugar:** https://lascuarenta.github.io/

Solitario sencillo con la baraja española, pensado para personas con Alzheimer, deterioro cognitivo o demencia. Hermano de «Capicúa», «Dicho y hecho», «Garbanzo negro», «Que ni pintado» y «Cada mochuelo a su olivo».

Arriba están los cuatro palos (oros, copas, espadas y bastos), cada uno con su as ya colocado. Abajo hay tres cartas boca arriba. Al tocar una carta que es la siguiente de su palo, sube sola a su montón y su hueco se rellena con otra del mazo.

- **Partida corta** (por defecto): del 2 al 4 de cada palo, 12 cartas.
- **Partida larga**: del 2 al 7 de cada palo, 24 cartas.
- **Nunca se atasca**: entre las tres cartas visibles siempre hay al menos una que puede subir.
- **Error**: la carta tiembla y se explica qué carta tiene que ir antes, sin penalización.
- **Pista**: tras 12 segundos sin tocar nada, la carta que puede subir brilla suavemente.
- Sin tiempo, puntos, rachas, sonidos, anuncios ni registro.

Se guardan en el dispositivo (`localStorage`) la duración elegida y la partida en curso, para retomarla si se cierra la app.

## Archivos

```
index.html                 Portada (logo, descripción y «Jugar»), mesa y símbolos de los palos (SVG)
css/estilos.css            Aspecto
js/reglas.js               Reglas, reparto con la garantía de jugada, niveles y textos
js/juego.js                Funcionamiento: dibujo de las cartas, toques, pista, guardado
fonts/                     Alegreya SC y Atkinson Hyperlegible (licencia SIL OFL, incluida)
icons/                     Logo «Cuatro ases» e iconos (ver icons/LEEME.md)
manifest.webmanifest       Datos de la app instalable
sw.js                      Service worker: lo guarda todo para jugar sin conexión
herramientas/comprobar.js  Simula miles de partidas y comprueba que nunca faltan jugadas
herramientas/og-image.html Plantilla de la tarjeta para compartir (icons/og-image.png); dentro explica cómo regenerarla
```

## Probarlo en el ordenador

El service worker necesita un servidor (no funciona abriendo el archivo con doble clic). Desde la carpeta del proyecto:

```sh
python3 -m http.server 8000
```

y abra `http://localhost:8000`.

Para comprobar que nunca faltan jugadas (hace falta [Node.js](https://nodejs.org)):

```sh
node herramientas/comprobar.js
```

## Publicar en GitHub Pages

1. Suba el proyecto a un repositorio de GitHub (por ejemplo, `las-cuarenta`).
2. En el repositorio, vaya a **Settings → Pages**.
3. En **Build and deployment**, elija **Source: Deploy from a branch**, la rama `main` y la carpeta `/ (root)`. Pulse **Save**.
4. En uno o dos minutos el juego estará en `https://<usuario>.github.io/las-cuarenta/`.

No hay paso de compilación: lo que hay en el repositorio es lo que se publica. Todas las rutas son relativas, así que funciona igual en una subcarpeta que en un dominio propio.

**Cada vez que cambie algún archivo**, suba la versión en la primera línea de `sw.js` (`const VERSION = 'v1'` → `'v2'`). Así los móviles que ya tienen el juego instalado descargan la versión nueva. Si añade un archivo, apúntelo también en la lista `RECURSOS` de `sw.js`.

## Instalarlo en el móvil

- **Android (Chrome)**: abra la dirección y pulse **Instalar app** en el menú ⋮.
- **iPhone y iPad (Safari)**: pulse **Compartir** y después **Añadir a pantalla de inicio**.

Una vez abierto una vez con conexión, funciona sin ella.

## Mejoras preparadas

- **Partida completa (las 40 cartas)**: en `js/reglas.js`, en `NIVELES`, cambie `visible: false` por `true` en «Partida completa». Las cartas de sota, caballo y rey ya se dibujan con una banda con su nombre, y el texto de la cabecera explica que después del 7 viene la sota. Para probarla sin ofrecerla, abra el juego con `?nivel=completa` al final de la dirección.
- **Letra y cartas más grandes**: el aspecto ya responde a `data-tamano="grande"` en `<html>`, y `js/juego.js` lo pone si encuentra `lascuarenta-tamano` = `grande` en `localStorage`. Falta solo el botón para elegirlo.

## Créditos

- Tipografías: [Alegreya SC](https://github.com/huertatipografica/Alegreya) (Huerta Tipográfica) y [Atkinson Hyperlegible](https://www.brailleinstitute.org/freefont/) (Braille Institute), ambas con licencia SIL Open Font License.
- Cartas y símbolos de los palos: dibujos originales en SVG.
