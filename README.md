# IOL counselor

A patient-education simulator for cataract lens choices: standard monofocal, toric, extended depth of focus and trifocal. It runs in a web browser and in a VR headset browser (built for Meta Quest 3).

**Illustration only. It does not predict any individual's vision, takes no measurements and makes no lens recommendation.**

## Run it

It is a plain web page with no build step. Serve the folder over HTTPS (for example GitHub Pages) and open `index.html`. In the Quest browser, choose **Enter headset view**. To preview on a computer:

```bash
python3 -m http.server 8000
```

## Files

- `index.html` – page layout
- `js/data.js` – lens defocus curves and "out of 100" figures from FDA approval summaries; values marked AUTHORED are illustrative estimates
- `js/scenes.js` – the four scenes and night-light patterns
- `js/script.js` – narration outline and the surgeon's own words, one entry per clip
- `js/app.js` – rendering, controls and headset mode
- `audio/` – recorded clips, named `<clip id>.mp3`
- `SCRIPT.md` – narration worksheet, regenerated with `node tools/make-worksheet.mjs` (needs `"type": "module"`, or run from a module-aware setup)
- `vendor/` – three.js
