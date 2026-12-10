# Fourier transform, from a line to a volume

**[Launch the app →](https://shanem73.github.io/Fourier-transform/)**

An interactive teaching web app on the Fourier transform. It moves from 1D signals to 2D images and 3D volumes over 18 short lesson pages. Every lesson pairs typeset equations (KaTeX), with each symbol explained, with live instruments: sliders, draggable plots and rotatable 3D views (three.js).

## Lessons

| Chapter | Pages |
|---|---|
| 1D · Signals in time | `sinusoid`, `complex`, `series`, `projection`, `winding`, `dft`, `sampling`, `uncertainty` |
| 2D · Images | `waves2d`, `spectrum2d`, `filter`, `phase`, `dct`, `ct` |
| 3D · Volumes | `waves3d`, `volume` |
| Uses & history | `uses`, `heat` |

`index.html` is the home page and course map. Opening `index.html#dct` (or any lesson name) jumps straight to that lesson.

## Run it

It is a static site with no build step. Serve the folder with any static server, for example:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

It also works on GitHub Pages: enable Pages for this repository and point it at the branch root.

KaTeX, three.js and the Inter fonts load from public CDNs (cdnjs, jsDelivr, Google Fonts), so the pages need an internet connection. The 3D views need WebGL.

## Layout

```
index.html          home page and course map
<lesson>.html       one page per lesson
css/app.css         shared styles
js/app.js           FFT/DCT code, 1D and 2D instruments (canvas)
js/views3d.js       3D views (three.js ES module)
```

All transforms (FFT, 2D/3D FFT, 8×8 DCT) are computed in the browser. Uploaded pictures stay on the device.
