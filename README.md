# The Haunted Isles

Ghosts, stone circles, ley lines and strange places across Britain and Ireland. Live at https://thehauntedisles.co.uk/

- `index.html` is the map. `places.html`, `trails.html`, `sightings.html` (what to do if you see a ghost), `diary.html` (the ghost diary), `patterns.html`, `pictures.html` and `about.html` are the other pages. `js/nav.js` draws the same navigation on all of them.
- Plain HTML, CSS and JavaScript with no keys, served by GitHub Pages from `main`.
- To add or change a story, read [ADDING.md](ADDING.md). Everything is built from `content/` by the scripts in `tools/`.
- The map is [MapLibre GL JS](https://maplibre.org/) on [OpenFreeMap](https://openfreemap.org/) tiles.

## Data

| File | What is in it |
| --- | --- |
| `data/guide.json` | Places with their stories, shorter hauntings, ley lines, accused witches, pictures and credits |
| `data/ancient.json` | Nearly 4,000 ancient sites from Wikidata (CC0): longitude, latitude, name, type, Wikipedia title |
| `data/trails.json` | The day routes |

Accused witches are from the Survey of Scottish Witchcraft, University of Edinburgh, through Wikidata.

## Run it locally

    python3 -m http.server 8000

## Licences

Photographs are from Wikimedia Commons and keep their own licences, so the credits must stay with them. Map data © OpenStreetMap contributors.
