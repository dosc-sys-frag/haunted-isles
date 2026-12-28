"""The almanac's own parts: the old days of the year (content/olddays.json) written out on the page, their scratched drawings, and data/almanac.json, which holds the places it can bring up.
A day in olddays.json: id, when (month-day, or easter-48, mon>1-6, lastthu10, harvestmoon), name, text, before (the line in the margin in the nights leading up to it), mark (a drawing below), src. It may have names and alt, for ie, sc, wa and im, where a night is called something else or kept another way; after, for the morning after; nights, if it's more than one; place, a story that goes with it; go, a page of ours."""
import json, html, re
J = lambda p: json.load(open(p, encoding='utf8')); e = lambda t: html.escape(t, False); q = lambda t: html.escape(t, True)
MON = 'January February March April May June July August September October November December'.split()
R = lambda n, d, a=360: ''.join(f'<path d="{d}" transform="rotate({i * a / n:g} 17 17)"/>' for i in range(n))
M = dict(
 fire='<path d="M8 29l18-4M8 25l18 4"/><path d="M17 26c-6 0-8-5-6-9 1-3 4-4 4-9 4 2 5 5 5 7 1-1 2-2 2-4 3 4 4 8 2 11-1 3-4 4-7 4z"/><path d="M17 25c-2-1-3-4-1-7 1 2 3 3 2 7"/>',
 candle='<path d="M4 28h26l-2-5H6z"/><path d="M9 23V14M14 23V11M20 23V16M25 23V12"/><path d="M9 11c-1.500-2 0-3 0-4 0 1 1.500 2 0 4zM14 8c-1.500-2 0-3 0-4 0 1 1.500 2 0 4zM25 9c-1.500-2 0-3 0-4 0 1 1.500 2 0 4z"/><path d="M20 13c1-2-1-3 0-5s-1-2 0-4" stroke-dasharray="1.500 2"/>',
 wheel='<circle cx="17" cy="15" r="10"/><circle cx="17" cy="15" r="2"/>' + ''.join(f'<path d="M17 13V5" transform="rotate({i * 45} 17 15)"/>' for i in range(8)) + '<path d="M9 22L5 31M25 22l4 9M3 31h28"/>',
 plough='<path d="M3 9c6 2 10 7 13 13M7 5c5 5 9 10 12 17"/><path d="M12 22h18M16 22l7 7 7-7M10 27h9"/><circle cx="28" cy="25" r="4"/>',
 moon='<path d="M21 4a13 13 0 1 0 0 26C13 25 13 9 21 4z"/><path d="M26 10v4M24 12h4M28 20v3M26.500 21.500h3"/>',
 tree='<path d="M17 31V18M17 24l-6-5M17 21l6-5M17 18l-3-6M17 18l4-8M11 19l-5-2M11 19l0-6M23 16l5-1M23 16l-1-6M14 12l-4-4M21 10l4-5M14 12l2-6M10 31h14"/><path d="M27 21c2 0 2 3 0 3s-2-3 0-3z"/>',
 pins='<path d="M17 10c-9 1-11 8-9 13 2 6 16 6 18 0 2-5 0-12-9-13zM17 10c0-3-2-4-1-7M17 10c1-3 3-3 3-6M13 12c-3 5-3 10 0 15M21 12c3 5 3 10 0 15"/><path d="M4 13l6 4M30 13l-6 4M3 24l6-1M31 24l-6-1M17 32v-6"/>',
 cross='<path d="M13 13h8v8h-8zM13 15H3M13 13H3M15 13V3M13 13V3M21 19h10M21 21h10M19 21v10M21 21v10M17 3v10M31 17H21M17 31V21M3 17h10M13 13l8 8M21 13l-8 8"/>',
 leaf='<path d="M17 31V14M17 4c2 3 5 2 5 5 3 0 5 1 4 4 3 2 2 5-1 5 1 4-4 5-8 4-4 1-9 0-8-4-3 0-4-3-1-5-1-3 1-4 4-4 0-3 3-2 5-5z"/><path d="M17 14l5-3M17 18l6-2M17 14l-5-3M17 18l-6-2"/>',
 knock='<path d="M9 31V6c0-2 16-2 16 0v25M6 31h22"/><circle cx="17" cy="15" r="3.500"/><path d="M17 11.500V9M12 25h10v5H12zM17 25v5M22 27c4 0 5-3 9-2"/>',
 eye='<path d="M3 17c6-9 22-9 28 0-6 9-22 9-28 0z"/><circle cx="17" cy="17" r="5"/><path d="M17 15v4M17 4v3M8 6l2 3M26 6l-2 3"/>',
 cow='<path d="M7 9c-4-1-5-5-3-7 1 3 5 3 8 5M27 9c4-1 5-5 3-7-1 3-5 3-8 5"/><path d="M11 9c4-3 8-3 12 0 1 7-1 12-2 17-1 4-7 4-8 0-1-5-3-10-2-17zM11 11c-4 0-6 2-7 4 3 1 6 0 7-2M23 11c4 0 6 2 7 4-3 1-6 0-7-2M15 25v1M19 25v1M14 15v1M20 15v1M16 9l1 6 1-6"/>',
 bun='<path d="M17 2v7M12 12c0-3 10-3 10 0"/><circle cx="17" cy="20" r="11"/><path d="M16 9.500v21M18 9.500v21M6.500 19h21M6.500 21h21"/>',
 sun='<path d="M3 24h28M6 28h22M10 24a7 7 0 0 1 14 0"/><path d="M17 13V6M10 16L5 11M24 16l5-5M7 21l-4-2M27 21l4-2M13 13l-2-6M21 13l2-6"/>',
 door='<path d="M8 31V14C8 4 26 4 26 14v17M5 31h24M17 31V8"/><path d="M12 17v3M22 17v3M8 24h18M20 24.500c0 2-1 2-1 4"/>',
 dew='<path d="M17 31c0-9-2-14-7-18M17 31c0-10 3-16 9-20M17 31c-1-6-5-9-11-9M17 31c1-5 5-8 11-8"/><path d="M10 9c-2 2-1 4 0 4s2-2 0-4zM26 7c-2 2-1 4 0 4s2-2 0-4zM5 18c-2 2-1 4 0 4s2-2 0-4zM17 12c-2 2-1 4 0 4s2-2 0-4z"/>',
 apple='<path d="M17 11c-10-5-15 5-10 13 3 6 7 6 10 4 3 2 7 2 10-4 5-8 0-18-10-13zM17 11c0-4 1-6 4-8M17 8c-4 1-7-1-8-4 4-1 7 1 8 4z"/><path d="M8 16l4 2M22 26l3-3" />',
 stone='<path d="M7 29c-3-8 0-20 9-22 9-1 14 8 12 22zM2 29h30"/><path d="M13 13l3 5-2 6M22 15l-3 3M11 21l2 1M23 23l-2-3"/>',
 fern='<path d="M17 32C17 20 18 10 24 3"/><path d="M17 27l-9-3M17 27l8-3M17.500 22l-9-4M17.500 22l8-3M18.500 17l-8-4M18.500 17l7-2M20 12l-6-4M20 12l6-1M22 7l-4-3"/><path d="M8 24l-1-3M9 18l-1-3M11 13l-1-3"/>',
 star='<path d="M17 3l3 11 11 3-11 3-3 11-3-11-11-3 11-3z"/><path d="M9 9l3 3M25 9l-3 3M9 25l3-3M25 25l-3-3"/>',
 rain='<path d="M8 15c-5 0-5-7 0-7 1-6 11-6 13-1 7-1 8 8 2 8z"/><path d="M9 19l-2 5M15 19l-3 8M21 19l-2 5M26 19l-3 8M12 29l-1 2M20 28l-1 3"/>',
 shell='<path d="M17 29C5 24 2 13 8 8c4-4 14-4 18 0 6 5 3 16-9 21z"/><path d="M17 29V6M17 29L10 7M17 29l7-22M17 29L5 13M17 29l12-16M13 29h8"/>',
 loaf='<path d="M4 25c-2-11 5-15 13-15s15 4 13 15c-1 3-25 3-26 0z"/><path d="M17 10v17M4 19c8-2 18-2 26 0M10 13l3 3M24 13l-3 3"/>',
 nut='<path d="M10 10c-5 5-5 13 7 20 12-7 12-15 7-20z"/><path d="M7 11c2-6 18-6 20 0-3-1-5 1-7 0-2 1-4 1-6 0-2 1-4-1-7 0zM17 6c0-2 1-3 3-4M17 13v12"/>',
 sheaf='<path d="M10 31l6-12M24 31l-6-12M17 31V19M13 31l3-12M21 31l-3-12M12 19h10M12 21h10"/><path d="M16 19L7 6M18 19l9-13M17 19V3M17 19L12 4M17 19l5-15"/><path d="M7 6l-1 4M27 6l1 4M17 3l-2 3M17 3l2 3M12 4l-2 3M22 4l2 3"/>',
 goose='<path d="M27 6c-3-4-8-1-7 4 1 4 2 7-2 8-6 0-13-1-15 3 2 7 19 9 22 1 2-5 0-8-1-12 1-1 3-2 3-4z"/><path d="M27 6l4 1-4 2M8 21c4 2 8 2 12-1M14 28v4M19 28v4M12 32h4M17 32h4M24 6v.5"/>',
 berry='<path d="M17 12c-9 0-9 17 0 18 9-1 9-18 0-18z"/><path d="M13 15c2 2 6 2 8 0M11 20c3 2 9 2 12 0M12 25c3 2 7 2 10 0M15 12v17M19 12v17M17 12V7M17 9l-6-3 1 5M17 9l6-3-1 5M17 7l1-5"/>',
 horns='<path d="M13 17C5 17 1 10 6 3c0 6 4 7 8 8M21 17c8 0 12-7 7-14 0 6-4 7-8 8"/><path d="M12 12c3-3 7-3 10 0l-1 11c-1 6-7 6-8 0zM15 19v1M19 19v1M16 26h2M8 8l-2 1M26 8l2 1"/>',
 lantern='<path d="M17 9c-10-3-15 4-12 13 2 8 22 8 24 0 3-9-2-16-12-13zM17 9c0-3 1-5 4-6"/><path d="M9 17l5-2-1 4zM25 17l-5-2 1 4zM9 23l3 1 2-2 3 2 3-2 2 2 3-1c-3 5-13 5-16 0z"/>',
 cake='<circle cx="17" cy="17" r="13"/><circle cx="17" cy="17" r="10" stroke-dasharray="1.500 2.500"/><path d="M17 8v18M8 17h18"/><path d="M12 12v.5M22 12v.5M12 22v.5M22 22v.5"/>',
 anvil='<path d="M3 13h27c-1 5-5 6-9 7v4l5 5H9l5-5v-4c-5 0-9-2-11-7z"/><path d="M19 13V9M19 5l0-3M14 7l-3-3M24 7l3-3M15 10l-3-1M23 10l4-1"/>',
 bird='<path d="M5 19c2-8 12-11 18-6l6 1-5 3c-1 7-9 11-15 7l-5 5M5 19L2 10l6 5M22 14v.5M13 18c3 3 6 2 8 0M13 26l-1 5M17 26v5"/>',
 pent='<path d="M17 3l8.500 26L3.500 13h27L8.500 29z"/><circle cx="17" cy="17" r="15" stroke-dasharray="1 2.500"/>',
 net='<path d="M4 6l26 23M4 14l19 17M11 4l19 17M19 4l11 10M4 23l9 8M30 6L5 29M30 14L12 31M23 4L4 21M14 4L4 13M30 23l-8 8"/>',
 burn='<path d="M17 3c-1 8-5 13-5 19a5 5 0 0 0 10 0c0-6-4-11-5-19z"/><path d="M17 10c0 5-2.500 8-2.500 12M17.500 13c1 4 2 6 2 9M16.500 18v6"/><path d="M27 14c-.5 4-2.500 6-2.500 9a2.500 2.500 0 0 0 5 0c0-3-2-5-2.500-9zM7 17c-.5 4-2 5-2 8a2 2 0 0 0 4 0c0-3-1.500-4-2-8z"/>',
 shoe='<path d="M6 28h22c2 0 2-3 0-4-4-2-8-2-9-6l-1-9H8c1 6-1 11-2 19z"/><path d="M6 25.500h23M12.500 12h4M12.700 14.500h4.200M13 17h5M8 9l-1-3M18 9l1-3M8 28v2.500h6V28"/>',
 knots='<path d="M2 18c3-2 4 1 6 0M12 18c3 1 3-2 5 0M21 18c2 1 3-1 5 0M29 17c1-1 2 1 3 1"/><path d="M8 18c-2-5 5-6 4 0s-6 5-4 0c1-2 3-2 4 0M17 18c-2-5 5-6 4 0s-6 5-4 0c1-2 3-2 4 0M25 18c-2-5 5-6 4 0s-6 5-4 0c1-2 3-2 4 0"/>',
 daisy='<circle cx="17" cy="17" r="13.500"/>' + R(6, 'M17 17Q10.250 10.250 17 3.500Q23.750 10.250 17 17'),
 vv='<path d="M4 6l8 22L20 6M13 6l8 22 9-22M2.500 6h4M28 6h3.500"/>')
WX = dict(fog=['richborough', 'scarborough', 'macdui', 'elspeth', 'tinto', 'coininghouse'], thunder=['culzean', 'rhossili', 'blythburgh', 'borth', 'northberwick', 'longmeg', 'beaulieu'], rain=['greyfriars', 'soutra', 'knock', 'goodrich', 'wemyss'],
 snow=['hoofmarks', 'brodgar', 'kilchreest', 'corryvreckan'], wind=['reculver', 'barnbougle', 'coeffin', 'blaskets', 'dunluce', 'aranslip'], clear=['loughgur', 'tinkinswood', 'cadair', 'bucklandshag', 'arthurstone'])   # each was read, and that weather is part of what happens there
def svg(m): return f'<svg viewBox="0 0 34 34" aria-hidden="true">{M[m]}</svg>'
def said(w):
    m = re.fullmatch(r'(\d+)-(\d+)', w)
    if m: return f'{int(m[2])} {MON[int(m[1]) - 1]}'
    return {'mon>1-6': 'The first Monday after 6 January', 'easter-48': 'The Monday before Shrove Tuesday', 'easter-2': 'The Friday before Easter', 'easter': 'Easter Sunday', 'easter+39': 'Forty days after Easter', 'lastthu10': 'The last Thursday in October', 'harvestmoon': 'The full moon nearest the autumn equinox'}[w]
WHO = dict(ie='Ireland', sc='Scotland', wa='Wales', im='the Isle of Man')
def key(d):
    m = re.fullmatch(r'(\d+)-(\d+)', d['when']); return (int(m[1]), int(m[2])) if m else {'mon>1-6': (1, 9), 'easter-48': (2, 14), 'easter-2': (4, 3), 'easter': (4, 5), 'easter+39': (5, 18), 'lastthu10': (10, 28), 'harvestmoon': (9, 23)}[d['when']]
def days(SLUG, P):
    o = []
    for d in sorted(J('content/olddays.json'), key=key):
        more = ''
        if d.get('go'): more = f'<a href="{d["go"][0]}">{e(d["go"][1])}</a>'
        elif d.get('place') in P: p = d['place']; more = f'{e(P[p]["pl"].split(",")[0])}: <a href="places/{SLUG[p]}/" data-p="{p}">{e(P[p]["n"])}</a>'
        n = d.get('names', {}); g = d.get('alt', {}); own = [f'{e(v)} in {WHO[k]}' for k, v in n.items() if k in WHO and v != d['name']]
        o.append(f'<article class="oday" id="day-{d["id"]}" data-when="{q(d["when"])}" data-before="{q(d["before"])}"' + (f' data-after="{q(d["after"])}"' if d.get('after') else '') + (f' data-nights="{d["nights"]}"' if d.get('nights') else '') + (f" data-names='{html.escape(json.dumps(n, ensure_ascii=False), True)}'" if n else '') + (f" data-alt='{html.escape(json.dumps(g, ensure_ascii=False), True)}'" if g else '')
          + f'>{svg(d["mark"])}<h3>{e(d["name"])}</h3><p class="od">{said(d["when"])}{". " + "; ".join(own) + "." if own else ""}</p><p class="ot">{e(d["text"])}</p>' + ''.join(f'<p><b>In {WHO[k]}.</b> {e(v)}</p>' for k, v in g.items()) + (f'<p class="om">{more}</p>' if more else '') + '</article>')
    return ''.join(o)
def marks(): return '<div hidden>' + ''.join(f'<svg id="m-{k}" viewBox="0 0 34 34">{M[k]}</svg>' for k in ('net', 'burn', 'shoe', 'knots', 'daisy', 'vv')) + '</div><svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="etch" x="-8%" y="-15%" width="116%" height="130%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="a"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="21" result="m"/><feOffset in="SourceGraphic" dx=".9" dy="-.7" result="o"/><feDisplacementMap in="o" in2="m" scale="7" xChannelSelector="G" yChannelSelector="R" result="p"/><feComponentTransfer in="p" result="b"><feFuncA type="linear" slope=".4"/></feComponentTransfer><feMerge result="c"><feMergeNode in="b"/><feMergeNode in="a"/></feMerge><feTurbulence type="fractalNoise" baseFrequency=".035 .06" numOctaves="2" seed="8"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 3.6 0 0 0 -1.05" result="w"/><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="1" seed="3"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 -1.5" result="g"/><feComposite in="c" in2="w" operator="in" result="d"/><feComposite in="d" in2="g" operator="in" result="e"/><feComponentTransfer in="c" result="f"><feFuncA type="linear" slope=".5"/></feComponentTransfer><feMerge><feMergeNode in="f"/><feMergeNode in="e"/></feMerge></filter></svg>'
def data(SLUG, P):
    C = {}
    for x in J('content/calendar.json'):
        if x['kind'] == 'back' and x['day']: C.setdefault(x['link'], []).append(f"{x['month']}-{x['day']}")
    near = [p for p in P if P[p]['k'] == 'haunt']; wx = {k: [i for i in v if i in P] for k, v in WX.items()}
    row = lambda p: [p['id'], p['n'], p['pl'], p['tag'], round(p['lon'], 3), round(p['lat'], 3), (p.get('im') or {}).get('f', ''), f'places/{SLUG[p["id"]]}/', C.get(p['id'], 0)]
    json.dump(dict(near=near, wx=wx, p={i: row(P[i]) for i in dict.fromkeys(near + sum(wx.values(), []))}), open('data/almanac.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
