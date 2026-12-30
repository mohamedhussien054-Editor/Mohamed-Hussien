# Statement collage
Collage motion scene for the line "A statement: so it is written down, not carried in your head."
3840x2160, 24 fps, 6.5 s (156 frames). Everything is drawn in code.

- `source/film/film.js`: the scene (timing and colours at the top)
- `source/film/head.js`: renderer for the sculpted head and hands (`head.bin`, `hand.bin`)
- `source/build_head.py`: builds `head.bin`. A blend of MakeHuman shapes with softened features and no eyes, so it is nobody in particular
- `source/build_hand.py`: builds `hand.bin`. MakeHuman hands posed around the sheet (finger angles at the top)
- `source/render.js`: `S=2 J=3 node render.js video out.mp4 vo.mp3`, or `S=2 J=3 node render.js alpha out.mov` for the page turn with transparency (frames 120 to 144, 5.0 to 6.0 s). Needs Playwright and ffmpeg

Credits
- Head and hands: MakeHuman base mesh and targets (CC0), from `ara3d-data` 1.4.0 (npm) and `makehuman` 1.3.2 (PyPI)
- Fonts: Anton, Alfa Slab One, Abril Fatface, Special Elite, Courier Prime, Permanent Marker, Playfair Display (open licences, via Fontsource)
