"""The list of the Scottish Government's height files, for measure_wales_scotland.py: writes ../scotkeys.json"""
import re,subprocess,json
B="https://srsp-open-data.s3.eu-west-2.amazonaws.com";K=[]
for p in('national-lidar-programme','phase-1','phase-2','phase-3','phase-4','phase-5','phase-6','orkney-islands-council-23'):
    t=''
    while True:
        r=subprocess.run(['curl','-sL','-m','60',f"{B}/?list-type=2&prefix=lidar/{p}/dtm/27700/gridded/&max-keys=1000"+(f"&start-after={t}" if t else '')],capture_output=True,text=True).stdout
        k=re.findall(r'<Key>([^<]*tif)</Key>.*?<Size>(\d+)',r);K+=[(a,int(b)) for a,b in k if int(b)>5000]
        if '<IsTruncated>true' not in r or not k:break
        t=k[-1][0]
json.dump(K,open('../scotkeys.json','w'))
