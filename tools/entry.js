/* Runs the site's own js/entry.js over every place and prints what it says as JSON, so that a place's page always has the same words, pictures and recordings as the panel on the map. Used by tools/places.py. */
const fs = require("fs"), window = {}; globalThis.window = window;
for (const f of ["js/grades.js", "js/entry.js"]) (0, eval)(fs.readFileSync(f, "utf8"));
const E = window.Entry, G = window.Grades, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])), out = {};
for (const p of JSON.parse(fs.readFileSync("data/guide.json", "utf8")).places) out[p.id] = { photo: E.photo(p).replace(' class="in"', ' fetchpriority="high"'), story: E.story(p), old: E.old(p), visit: E.visit(p), src: E.src(p), strip: G.strip(p.g, esc), facts: G.facts(p.g, esc) };
process.stdout.write(JSON.stringify(out));
