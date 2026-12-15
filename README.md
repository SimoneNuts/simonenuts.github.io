# simonenuts.github.io

My personal site: [simonenuts.github.io](https://simonenuts.github.io/)

The portrait is 17,690 dots drawn with WebGL. Click it and it repairs itself, or swap the drawing for a photo. While you scroll, the same dots become a car, a robot fleet, a map of Italy and a drum kit.

The graphics card places every dot, so the page stays smooth on phones. Plain HTML, CSS and JavaScript: no framework, no build step, no tracking.

| File | What it holds |
| --- | --- |
| `index.html` | Content and styles |
| `dots.js` | The dots: scenes, physics and drawing |
| `data.js` | The two portraits as colour grids, and the outline of Italy |

Run it locally with `python3 -m http.server`, then open http://localhost:8000.

Fonts: Archivo and Anton, under the SIL Open Font License. Map outline: Natural Earth, via world-atlas.
