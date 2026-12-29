import json,subprocess,time,os
RE=r"(hollow|holloway|hollway|holway|hole lane|deep lane|dark lane|darkes lane|sunken|shute|bostal|borstal hill|boggart|boggard|ghost|\\bhell|devil|gibbet|gallows|hangman|corpse|coffin|lych|lyke wake|burial|bier|dead ?man|dead lane|bloody|murder|black dog|witch|\\bhob lane|hobgoblin|goblin|\\bpuck|smuggler|pack ?horse|drove|driftway|drift lane|pilgrim|salt ?way|\\bsaltersgate|salters lane|old coach|coach road|monks|nun|fairy|bugbear|spook|haunted|grim|dragon|dismal|cutthroat|cut.?throat|robber|highwayman|turpin|plague|leper|raven|skeleton|skull|golgotha)"
RE=RE.replace('\\\\b','')
E=["https://overpass.private.coffee/api/interpreter"]*2
B=[(49.8,-6.5,50.7,-3),(49.8,-3,50.9,1.5),(50.7,-5.5,51.5,-3),(50.9,-3,51.5,-1.5),(50.9,-1.5,51.5,1.5),(51.5,-5.5,52.5,-3),(51.5,-3,52.2,-1.5),(51.5,-1.5,52.2,1.9),(52.5,-5,53.5,-3),(52.2,-3,53,-1.5),(52.2,-1.5,53,1.9),(53,-3.1,54,-1.8),(53,-1.8,54,.5),(54,-3.7,55,-2),(54,-2,55,0),(55,-6.5,56.2,-1.5),(56.2,-7.8,59,-1.7),(59,-3.5,61,-.5),(51.3,-10.7,53,-5.9),(53,-10.7,55.5,-5.4)]
for i,(s,w,n,e) in enumerate(B):
    f=f'b{i}.json'
    if os.path.exists(f):continue
    q=f'[out:json][timeout:240];way["highway"]["highway"!~"^(motorway|trunk|primary|steps|construction|proposed|motorway_link|trunk_link)$"]["name"~"{RE}",i]({s},{w},{n},{e});out tags geom;'
    for k in range(8):
        r=subprocess.run(['curl','-s','-m','280','--data-urlencode','data='+q,E[k%2]],capture_output=True).stdout
        try:
            j=json.loads(r)
            if 'remark' in j:raise ValueError(j['remark'])
            json.dump(j['elements'],open(f,'w'));print(i,len(j['elements']),flush=True);break
        except Exception as x:print(i,k,str(x)[:80],r[:120],flush=True);time.sleep(8+k*8)
print('done',flush=True)
