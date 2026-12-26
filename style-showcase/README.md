# Style showcase
One idea (the Lighthouse of Alexandria) in four styles: documentary, 2D, collage, premium motion.

- `style-showcase.mp4`: 1920x1080, 30 fps, 48.75 s
- `source/film/film.js`: the whole film, drawn in code (palette and timing at the top)
- `source/render.js`: `node render.js video out.mp4` (needs Playwright and ffmpeg)
- `source/audio.py`: synthesized music and SFX, writes `mix.wav`

## Asset sources
- Relief maps: Terrain Tiles on AWS (Mapzen/Tilezen terrarium), land mask from Natural Earth
- Satellite: contains modified Copernicus Sentinel data 2023 (S2A, tile 35RQQ, 4 Aug 2023), colour graded
- Collage cutouts: Cooper Hewitt, Smithsonian Design Museum, Open Access (CC0). The engraved tower is a European lighthouse design, not the Pharos
- Fonts: Amiri, Baloo Bhaijaan 2, Rakkas, Alexandria (SIL OFL)
