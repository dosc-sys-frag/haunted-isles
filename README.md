# The Haunted Isles

A ghost hunter's map of Britain and Ireland: 68 haunted houses, stone circles and strange places, 29 published ley lines, and a six-test grade for how good the evidence is at each place.

- `index.html` is the map. `read.html` explains the grading and shows the pictures and patterns.
- No build step and no keys. Plain HTML, CSS and JavaScript, served by GitHub Pages from the `main` branch.
- Map drawn with [MapLibre GL JS](https://maplibre.org/) on free [OpenFreeMap](https://openfreemap.org/) tiles (OpenStreetMap data).

## Data

Everything the pages show is in `data/guide.json`.

| Part | Source |
| --- | --- |
| Places, stories and grades | Written by hand from published accounts; links are in each entry |
| Haunt glow | Wikipedia's lists of reportedly haunted places, plus the guide's own entries |
| Witch accusations | Survey of Scottish Witchcraft (University of Edinburgh), via Wikidata |
| Ley lines | Published lines from Watkins, Devereux, Michell and others, plotted from their own markers |
| Photographs | Wikimedia Commons. Each credit and licence is shown beside the picture and listed in `read.html` |

The grades are judgements about the published record. Some entries and ley marker lists still need checking against their sources.

## Run it locally

    python3 -m http.server 8000

Then open http://localhost:8000.

## Licence note

Photographs keep their own Creative Commons licences and credits must stay with them. Map data © OpenStreetMap contributors.
