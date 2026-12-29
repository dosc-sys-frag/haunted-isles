import json,subprocess,time,os
RE=r"(porthmyn|corff|angladd|mynach|crog|crocbren|diafol|ysbryd|bwgan|bwci|gwrach|dywyll|tywyll|ddofn|dwfn|coffin|corpse|kirk road|loaning|\\bloan\\b|drove|drovers|hollow|howe|gallow|hangm|witch|warlock|ghaist|bogle|brownie|fairy|deil|devil|covenant|herring road|monk|pilgrim|dead|murder|bloody|gibbet|hell|dark|deep|holloway|holway|pack ?horse|smuggl|old military|old edinburgh|thie[fv]|reiver|salter|hole lane|sunken|roman road|ghost|goblin|puck|spook|haunt|pwca|puca|gwylliaid|cŵn|abbey|priory|abaty|eglwys|church (lane|path)|mill lane|quarry|gypsy|sarn|hen ffordd|old road)".replace('\\\\b','')
E=["https://maps.mail.ru/osm/tools/overpass/api/interpreter","https://overpass.private.coffee/api/interpreter"]
B=[(51.35,-5.4,52.1,-2.65),(52.1,-5.0,52.8,-2.95),(52.7,-4.8,53.5,-2.9),(54.6,-5.3,55.5,-3.6),(54.95,-3.6,56.05,-1.95),(55.5,-5.5,56.1,-3.6),(56.05,-5.6,56.9,-2.0),(56.9,-6.5,57.8,-1.7),(57.8,-5.6,58.8,-2.9)]
for i,(s,w,n,e) in enumerate(B):
    f=f'b{i}.json'
    if os.path.exists(f):continue
    q=f'[out:json][timeout:240];way["highway"~"^(track|path|footway|bridleway|unclassified|residential|service|tertiary|byway|living_street)$"]["name"~"{RE}",i]({s},{w},{n},{e});out tags geom;'
    for k in range(8):
        r=subprocess.run(['curl','-s','-m','280','--data-urlencode','data='+q,E[k%2]],capture_output=True).stdout
        try:
            j=json.loads(r)
            if 'remark' in j:raise ValueError(j['remark'])
            json.dump(j['elements'],open(f,'w'));print(i,len(j['elements']),flush=True);break
        except Exception as x:print(i,k,str(x)[:70],r[:80],flush=True);time.sleep(6+k*6)
print('done')
