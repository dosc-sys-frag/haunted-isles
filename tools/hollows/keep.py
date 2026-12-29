import json,re,math
G=json.load(open('join.json'));H=json.load(open('/home/claude/haunted-isles/content/holloways.json'))
km=lambda a,b:math.hypot((a[0]-b[0])*math.cos(math.radians(a[1]))*111.3,(a[1]-b[1])*111.2)
hol=re.compile(r"\b(hollow|hollows|holloway|hollowgate|hole lane|smoky hole|deep lane|dark lane|shute|shute's|shutes|whiteshute|bostal|hell lane|hell ladder)\b",re.I)
oth=re.compile(r"\b(corpse road|gibbet (lane|road)|gallows (hill|lane|green)|hangman's lane|cut throat lane|dead ?man's lane|packhorse|pack horse|pilgrims? (way|lane)|coffins lane|smugglers'? lane|devil's highway|hob lane|drove lane|drove road|droveway|manton drove|pennings drove|old coach road|buxton old coach|bloody bush|dragons lane|witches lane|monks lane|salters lane|broadmoor drove|winscombe drove|weston drove|sedgemoor hill|puckrup)\b",re.I)
bad=re.compile(r"street|mead|avenue|walk$|railway|greenway|farm|hollow way hill|lightspout|stubley|street|redstone|turton hollow road",re.I)
K=[]
for g in G:
    h=bool(hol.search(g['name']));o=bool(oth.search(g['name']))
    if not(h or o) or bad.search(g['name']):continue
    if not((h and g['long']>=78 and g['deep']>=1.3) or (o and g['long']>=48 and g['deep']>=1.4) ):continue
    if any(km(g['at'],q)<.5 for x in H for q in x['ll']):continue
    K.append(g)
K.sort(key=lambda g:-g['deep']*min(g['long'],400))
for i,g in enumerate(K):g['i']=i
json.dump(K,open('keep.json','w'));print(len(K))
