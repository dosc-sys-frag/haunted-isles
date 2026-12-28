/* The Haunted Isles: where the sun and the moon are, for the almanac. Worked out from the date and the place, with nothing asked of anybody. Good to a minute or two for the sun and about five for the moon, which is as near as the page says.
   Heavens.sun(t, lat, lon) and .moon(t, lat, lon) give {alt, lon} in degrees: how high it is, and how far round the zodiac. */
window.Heavens = (function () {
  "use strict";
  const R = Math.PI / 180, sin = (x) => Math.sin(x * R), cos = (x) => Math.cos(x * R), norm = (x) => ((x % 360) + 360) % 360, day = (t) => t / 864e5 + 2440587.5 - 2451545;
  function high(l, b, d, lat, lon) { const e = 23.4393 - 3.563e-7 * d, x = cos(b) * cos(l), y = cos(e) * cos(b) * sin(l) - sin(e) * sin(b), z = sin(e) * cos(b) * sin(l) + cos(e) * sin(b), ra = Math.atan2(y, x) / R, de = Math.asin(z) / R, h = 280.46062 + 360.98564737 * d + lon - ra; return Math.asin(sin(lat) * sin(de) + cos(lat) * cos(de) * cos(h)) / R; }
  function sun(t, lat, lon) { const d = day(t), g = 357.529 + 0.98560028 * d, l = norm(280.459 + 0.98564736 * d + 1.915 * sin(g) + 0.02 * sin(2 * g)); return { lon: l, alt: high(l, 0, d, lat, lon) }; }
  function moon(t, lat, lon) {
    const d = day(t), L = 218.316 + 13.176396 * d, M = 134.963 + 13.064993 * d, F = 93.272 + 13.22935 * d, D = 297.85 + 12.190749 * d, S = 357.529 + 0.98560028 * d;
    const l = norm(L + 6.289 * sin(M) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) - 0.186 * sin(S) - 0.114 * sin(2 * F)), b = 5.128 * sin(F) + 0.281 * sin(M + F) + 0.278 * sin(M - F) + 0.173 * sin(2 * D - F);
    const a = high(l, b, d, lat, lon); return { lon: l, alt: a - 0.95 * cos(a) };
  }
  /* 0 new, 0.5 full */
  const phase = (t) => norm(moon(t, 0, 0).lon - sun(t, 0, 0).lon) / 360;
  /* the next time it crosses the skyline after t, going up (+1) or down (-1). null if it doesn't within the hours given */
  function next(f, t, lat, lon, way, hours) { const at = f === sun ? -0.833 : -0.3; let a = f(t, lat, lon).alt; for (let i = 1; i <= hours * 12; i++) { const u = t + i * 3e5, b = f(u, lat, lon).alt; if (way > 0 ? a < at && b >= at : a >= at && b < at) return u - 3e5 * (b - at) / (b - a); a = b; } return null; }
  return { sun, moon, phase, next };
})();
