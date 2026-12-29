"""The words for the hollow ways that have no story yet (content/hollow-lanes.json). James, 29 December 2026: "rewrite the lines about metres". So the line on top says how deep it is in a way that anybody can picture, and the words under it say what its name means.
Run after entries.py has added lanes, from the repository: python3 tools/hollows/words.py. It only changes the ones still written in metres."""
import json, re
F = 'content/hollow-lanes.json'; L = json.load(open(F, encoding='utf8')); count = {}
def turn(kind, options):   # a different way of saying it each time, so that neighbours in the list don't match
    n = count[kind] = count.get(kind, -1) + 1; return options[n % len(options)]
for k in L:
    m = re.search(r'For about (\d+) metres, this (\w+) is around (\w+) metres? lower', k['text'][0])
    if not m: continue
    N = dict(a=1, two=2, three=3, four=4, five=5, six=6, seven=7, eight=8, nine=9, ten=10); long, ro, mid = int(m[1]), m[2], N[m[3]]
    d = re.search(r'and (\w+) metres lower in the deepest', k['text'][0]); deep = N[d[1]] if d else mid; n = k['n']
    after = k['text'][0].split('called a shute. ', 1)[1] if 'Markesley' in k['text'][0] else ''
    if deep >= 8: tag = f'In the deepest part, the {ro} is as far down as a house is high'
    elif deep >= 5: tag = turn('t5', [f'You could hide a double-decker bus in the deepest part of this {ro}', f'The deepest part of this {ro} would swallow a double-decker bus'])
    elif deep == 4: tag = turn('t4', ["The banks are more than twice your height in the deepest part", f"In the deepest part of this {ro}, the ground on both sides is more than twice as high as you are"])
    elif deep == 3: tag = turn('t3', ["The banks go up higher than you could reach in the deepest part", f'In the deepest part of this {ro}, you could stretch up and still not touch the top of the bank'])
    elif mid == 2: tag = turn('t2', [f'This {ro} runs along between banks that are higher than your head', f'The ground on both sides of this {ro} is higher than your head'])
    else: tag = turn('t1', [f"This {ro} drops down between its banks until they're about as high as your head", f'In the deepest part of this {ro}, the ground on both sides comes up to about the top of your head'])
    if re.search('shute', n, re.I):
        t = turn('sh', ['On the Isle of Wight, a steep road up a hill is called a shute.', "Shute is an Isle of Wight word for a steep road up a hill, and it's still in the names of a good many of them."]) if 'Isle of Wight' in k['pl'] else 'Shute is an old word for a steep lane, and it turns up in names in the south and west of England.'
    elif re.search(r'hollow ?gate', n, re.I): t = 'Gate is an old northern word for a road, and it came over with the Vikings. So the name means the hollow road.'
    elif re.search(r'hollow? ?way', n, re.I): t = turn('hw', ['The name is Old English. A hola weg was a hollow road, one that had sunk into the ground, and people were already using the word over a thousand years ago.', 'Roads were sinking into the ground so long ago that there was a word for it in Old English. It was hola weg, the hollow road, and that turned into holloway.'])
    elif re.search('hole lane', n, re.I): t = 'The hole is probably the lane itself. In Old English hol meant hollow, and it has turned into hole in a good many names.'
    elif re.search('hollow lane', n, re.I): t = turn('hl', ['People gave this name to a lane that had sunk until the land on both sides was above them. There was already one called that in Essex in the 1400s.', "It was a common name for a lane that had worn down below the fields, and it's at least as old as the 1400s."])
    else: t = turn('th', ['A hollow is usually a small valley, but in names like this one it can be the road itself, sunk down between its banks.', "The hollow is most likely the road, which has gone down so far into the ground that it's like a small valley of its own."])
    k['tag'] = tag; k['text'] = [' '.join(x for x in (t, after) if x)]
json.dump(L, open(F, 'w', encoding='utf8'), ensure_ascii=False, indent=1); print(sum(count.values()) and len(L), count)
