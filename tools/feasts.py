"""What each night is called, and how a date is written on the calendar. James, 27 December 2026: "I prefer the old words, and I prefer the names of the festivals... So always make sure that we include those if those are the right terms."

A label is the name of the night, a comma and the date: "Halloween, 31 October". A year goes on the end if it happened once: "Halloween, 31 October 1590".
Where two names are used, the one the place itself uses goes first and the everyday one goes in brackets: "Samhain (Halloween), 31 October".
A night in FEASTS must be called by one of its names there. A saint's day or a custom that is only one village's can use its own name on any date.
If a feast's name would be wrong for that time or place (nobody said Boxing Day in 1730), put "plain": 1 in the entry and give the date by itself."""
import re
MONTHS = 'January February March April May June July August September October November December'.split()
FEASTS = {
    (1, 5): ['Old Christmas Eve', 'Old Christmas Day'], (1, 6): ['Twelfth Day'], (1, 11): ["Old New Year's Eve"], (1, 13): ['Hen Galan (Old New Year)', 'Old New Year'], (1, 17): ['Old Twelfth Night'],
    (2, 1): ["Imbolc (St Brigid's Day)"], (3, 17): ["St Patrick's Day"], (3, 25): ['Lady Day'], (4, 24): ["St Mark's Eve"],
    (5, 1): ['May Day', 'Beltane (May Day)', 'Calan Mai (May Day)'], (6, 23): ['Midsummer Eve', "St John's Eve (Midsummer Eve)"], (6, 24): ['Midsummer Day'],
    (7, 4): ['Old Midsummer Eve'], (7, 25): ["St James's Day", "St James's night"], (7, 31): ['Lughnasa'], (8, 1): ['Lughnasa', 'Lammas'], (9, 29): ['Michaelmas'],
    (10, 31): ['Halloween', 'Samhain (Halloween)', 'Nos Calan Gaeaf (Halloween)'], (11, 1): ["All Souls' Eve", 'All Hallows', "St Rumbold's birthday"], (11, 2): ["All Souls' Day"], (11, 5): ['Bonfire Night'], (11, 11): ['Martinmas'],
    (12, 24): ['Christmas Eve', 'Rumbald Night (Christmas Eve)'], (12, 25): ['Christmas Day'], (12, 26): ['Boxing Day', "St Stephen's Day"], (12, 28): ["Childermas (Holy Innocents' Day)"], (12, 31): ["New Year's Eve", "Hogmanay (New Year's Eve)"]}
SUN = {(3, 20): 'Spring equinox', (6, 21): 'Summer solstice', (9, 22): 'Autumn equinox', (12, 21): 'Winter solstice'}   # the day moves by one or two, so it is "about". Only for something the sun does, or that comes back then
WHEEL = {(1, 5): 'Old Christmas', (5, 1): 'May Day and Beltane', (10, 31): 'Halloween and Samhain', (11, 1): "All Souls' Eve"}   # in the middle of the wheel, where the places on one night use more than one name
def date(e): return f"{e['day']} {MONTHS[e['month'] - 1]}"
def split(e):
    """(name, about, year) from a label, or None if it isn't written the way they all are"""
    m = re.fullmatch(rf"(?:(.+?), )?(about |Saturday |Sunday )?{date(e)}(?: (\d{{3,4}}))?", e['label'][:1] + e['label'][1:].replace('About ', 'about ')) or re.fullmatch(rf"()(About ){date(e)}()", e['label'])
    return m and (m[1] or '', (m[2] or '').strip(), m[3] or '')
def faults(e):
    if not e['day']: return []
    k = (e['month'], e['day']); s = split(e); L = e['label']
    if not s: return [f"\"{L}\" should be the name of the night, a comma, and \"{date(e)}\", with the year last if it happened once"]
    if k in FEASTS and not e.get('plain') and s[0] not in FEASTS[k]: return [f"\"{L}\" should call the night one of these: {', '.join(FEASTS[k])}. If none was used there or then, put \"plain\": 1"]
    if k in SUN and e['kind'] != 'was' and (s[0], s[1]) != (SUN[k], 'about'): return [f"\"{L}\" should be \"{SUN[k]}, about {date(e)}\""]
    return []
def wheel(es):
    """the name of the night for the middle of the wheel, or nothing if it is only a date"""
    k = (es[0]['month'], es[0]['day'])
    if not k[1]: return ''
    N = list(dict.fromkeys(re.sub(r' \(.*', '', s[0]) for s in map(split, es) if s and s[0]))
    return WHEEL[k] if k in WHEEL and len(N) > 1 else N[0] if N else ''
