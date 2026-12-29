import json,re,time,subprocess,math,unicodedata
K=json.load(open('keep.json'));O=json.load(open('geo.json'))
DROP={7,21,29,31,37,40,44,48,49,51,59,62,71,81,87,88,100,102,103,108,112,113,114,118,119,121,123,124,125,126,129,131,132,133,135,139,142,148,149,151,155,160}
K=[g for g in K if g['i'] not in DROP]
for g in K:
    k=str(g['i'])
    for t in range(4):
        if O.get(k):break
        r=subprocess.run(['curl','-s','-m','30','-A','thehauntedisles.co.uk hollow ways research',f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={g['at'][1]}&lon={g['at'][0]}&zoom=16&addressdetails=1"],capture_output=True,text=True).stdout
        try:O[k]=json.loads(r).get('address',{})
        except Exception:O[k]={}
        time.sleep(1.5)
json.dump(O,open('geo.json','w'))
def rnd(m):
    v=round(m);return 'a metre' if v<2 else ['','','two','three','four','five','six','seven','eight','nine','ten'][v]+' metres'
def simp(ll):
    c=math.cos(math.radians(ll[0][1]))
    from shapely.geometry import LineString
    s=LineString([(a*c,b) for a,b in ll]).simplify(1.5/111195);L=[[round(x/c,5),round(y,5)] for x,y in s.coords]
    return L if len(L)>2 else [ll[0],ll[len(ll)//2],ll[-1]]
E=[];ids=set();WHO=['people','drovers','lantern','nobody','drovers','people','nobody']
for n,g in enumerate(K):
    a=O[str(g['i'])];v=next((a[k] for k in('hamlet','village','suburb','town','neighbourhood','city_district','city') if a.get(k)),'');c=a.get('county') or a.get('state_district') or a.get('city') or ''
    p=max(g['p'],key=lambda x:x['long']);nm=re.sub(r'\s*\(.*\)$','',g['name']);w=nm.lower()
    id_=re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',nm+(v or c)).lower());
    while id_ in ids:id_+='b'
    ids.add(id_);L=p['long'];L=int(round(L/50.)*50) if L>=125 else int(round(L/10.)*10)
    d,m=rnd(p['deep']),rnd(p['max']);iow=c=='Isle of Wight'
    road=g['hw'] in('unclassified','tertiary','secondary','residential');ro='road' if road else {'track':'track','bridleway':'bridleway','footway':'footpath','path':'path','cycleway':'cycle path','service':'lane'}[g['hw']]
    if d!=m:t1=f"For about {L} metres, this {ro} is around {d} lower than the ground on both sides of it, and {m} lower in the deepest part."
    else:t1=f"For about {L} metres, this {ro} is around {d} lower than the ground on both sides of it."
    if 'dark lane' in w:t2="The name may well come from how little light gets down between the banks."
    elif 'shute' in w and iow:t2="On the Isle of Wight, a steep road up a hill is called a shute."
    elif 'shute' in w:t2="A shute is a steep lane, in some of the old names in the south and west of England."
    elif re.search('gallows|hangman|gibbet',w):t2="We haven't been able to find out who was hanged near here, or whether anybody was."
    elif 'cut throat' in w:t2="We haven't been able to find out how it got its name, or whether anybody's throat was ever cut here."
    elif 'packhorse' in w:t2="Before there were good roads for carts, most things that were bought and sold went by packhorse, one animal behind another along a way like this."
    elif 'drove' in w:t2="A drove was a road for moving animals, and a flock or a herd going along it over and over again would have helped to wear it down."
    elif 'monks' in w:t2="We haven't been able to find out which monks it was named after."
    elif 'dragon' in w:t2="We haven't been able to find out whether there's a dragon behind the name."
    elif 'puck' in w:t2="Puck was a goblin, and there are places all over England named after him. This lane has its name from Puckrup, the hamlet that it goes to."
    else:t2="The name probably comes from how far it has sunk." 
    tag=f"The ground beside it is as much as {m} higher than the {ro}" if p['max']>=2.5 else f"This {ro} has sunk about {d} into the ground"
    vis={'road':"It's an ordinary road with cars on it, and there may be nowhere to step out of the way."}.get(ro,f"It's marked on the map as a {ro}. We haven't been to see it, so check that you're allowed to walk there.")
    E.append(dict(id='m-'+id_,n=nm,pl=', '.join(x for x in(v,c) if x),ll=simp(p['ll']),who=WHO[n%7],s=1,tag=tag,text=[t1+' '+t2,"We don't know any stories about this one yet. If you do, please write and tell us."],visit=vis,src=[["OpenStreetMap",f"https://www.openstreetmap.org/way/{p['way']}"],["Environment Agency laser survey","https://environment.data.gov.uk/survey"]]))
json.dump(E,open('entries.json','w'),ensure_ascii=False,indent=1);print(len(E))
for e in E:print(e['id'],'|',e['n'],'|',e['pl'],'|',e['tag'],'|',len(e['ll']))
