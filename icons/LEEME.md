# Las cuarenta: logo «Cuatro ases»

Los cuatro palos de la baraja española (oros, copas, espadas y bastos) en cuadrícula, sobre fondo marfil y con marco verde tapete.

## Archivos

| Archivo | Uso |
|---|---|
| `logo.svg` | Logo principal, con esquinas redondeadas y fondo transparente fuera de ellas |
| `logo-1024.png` | Logo principal en grande (para presentaciones o la pantalla de inicio del juego) |
| `logo-square.svg` | Versión cuadrada a sangre, sin redondear (el sistema aplica su propia máscara) |
| `icon-512.png`, `icon-192.png` | Iconos de la PWA (`purpose: "any"`) |
| `logo-maskable.svg`, `icon-maskable-512.png`, `icon-maskable-192.png` | Iconos «maskable» para Android: el dibujo queda dentro de la zona segura |
| `apple-touch-icon.png` | Icono de 180 px para iPhone y iPad |
| `og-image.png` | Tarjeta de 1200×630 que aparece al compartir el enlace (WhatsApp, redes, etc.). Se genera con `herramientas/og-image.html` |
| `favicon.svg`, `favicon.ico`, `favicon-32.png`, `favicon-16.png` | Favicon: sin marco y con los palos más grandes, para que se lean a tamaño diminuto |

## Colores

- Fondo marfil: `#fbf6e9`
- Verde tapete (marco y `theme_color`): `#2a6b45`
- Oros `#e3ad2c` · Copas `#c0392b` · Espadas `#1f4e8c` · Bastos `#7a9a3f`

## Para Claude Code

Copiar estos archivos a la carpeta `icons/` del proyecto y usar:

```html
<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">
<link rel="icon" href="icons/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="theme-color" content="#2a6b45">
```

En `manifest.webmanifest`:

```json
"icons": [
  { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any" },
  { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any" },
  { "src": "icons/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable" },
  { "src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
],
"theme_color": "#2a6b45",
"background_color": "#fbf6e9"
```
