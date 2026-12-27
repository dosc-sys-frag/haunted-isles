import json,re
I={p['id']:p for p in json.load(open('data/guide.json'))['places']}
pic=lambda i,s='_t.jpg':f'<img src="img/{I[i]["im"]["f"]}{s}" style="object-position:{I[i]["im"].get("p","50% 50%")}" alt="">'
CSS='''<style>
.tw h1{margin-top:4px}.where{display:grid;grid-template-columns:1fr auto;gap:8px;margin:18px 0 0}
.where label,.lab{grid-column:1/-1;font-family:var(--caps);letter-spacing:.06em;color:var(--ash);font-size:.95rem;display:block;margin:0}
.where input{min-height:48px;border-radius:12px;border:1px solid var(--moss);background:var(--bog);padding:0 14px;width:100%}
.where button{min-height:48px;border-radius:12px;border:1px solid var(--moss);background:var(--bog);color:var(--wisp);padding:0 14px;font-family:var(--caps);letter-spacing:.05em}
.lab{margin:18px 0 8px}.page .tw h2.h{font-size:1.55rem;margin:34px 0 0!important}.sub{color:var(--ash);margin:4px 0 0;font-size:.95rem}
.th{display:block;position:relative;border:1px solid var(--moss);border-radius:16px;overflow:hidden;margin:12px 0 0;background:var(--bog);color:var(--bone);text-decoration:none}
.th .p{height:150px;overflow:hidden;position:relative}.th .p img{width:100%;height:100%;object-fit:cover;filter:sepia(.45) saturate(.7) brightness(.78)}.th .p::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 45%,var(--bog))}
.th .x{padding:0 14px 14px;margin-top:-26px;position:relative}.th b{font:400 1.5rem/1.1 var(--display);display:block}.th span{display:block;margin:6px 0 0;line-height:1.4;font-size:1rem}.th small{display:block;color:var(--ash);margin-top:8px;font-size:.88rem}
.pl-themes a{position:relative;display:flex;flex-direction:column;justify-content:flex-end;height:124px;padding:10px 12px;border:1px solid var(--moss);border-radius:14px;overflow:hidden;color:var(--bone);text-decoration:none}
.pl-themes a::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,16,15,.05) 20%,rgba(13,16,15,.92) 88%)}
.top{margin:0 -16px;height:270px;position:relative;overflow:hidden}.top img{width:100%;height:100%;object-fit:cover;filter:sepia(.35) saturate(.75) brightness(.85)}.top::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,16,15,.45),transparent 30%,transparent 45%,var(--peat))}
.bk{position:absolute;top:14px;left:16px;z-index:2;background:rgba(13,16,15,.7);border:1px solid var(--moss);border-radius:99px;padding:8px 14px;text-decoration:none;font-family:var(--caps);letter-spacing:.05em}
.facts2{color:var(--ash);margin:8px 0 14px;font-size:.98rem}.op2{font-size:1.08rem;line-height:1.6;margin:0}
.pl-add .add.in{border-color:var(--moss);color:var(--ash)}.fix{position:fixed;left:16px;right:16px;bottom:calc(var(--navh) + 8px)}
.why{border-left:2px solid var(--rose);padding:2px 0 2px 14px;margin:14px 0 4px;color:#d6cfbd;line-height:1.5}
.pl-stops .mv{display:none}
</style>'''
def page(f,body,plain=False):
    h=open('/home/claude/hi/plan.html').read(); head=h[:h.index('<body')]
    if plain: body='<style>body::before,body::after,.view::before,.view::after{display:none!important}.view,.wrap,main,body{padding-top:0!important;margin-top:0!important}.view{background:none!important}</style>'+body
    open(f,'w').write(head+CSS+f'<body class="page" data-page="trips"><main><section class="view"><div class="wrap tw">{body}</div></section></main><script src="js/pics.js"></script><script src="js/ui.js"></script><script src="js/nav.js"></script></body></html>')
def th(i,n,l,s): return f'<a class="th" href="#"><div class="p">{pic(i,".webp")}</div><div class="x"><b>{n}</b><span>{l}</span><small>{s}</small></div></a>'
tile=lambda i,n,s:f'<li><a href="#">{pic(i)}<b>{n}</b><small>{s}</small></a></li>'
page('1.html','''<h1>Haunted road trips</h1><p class="lede">Choose somewhere to start from, and see what's near enough to go to.</p>
<div class="where"><label>Starting from</label><input value="Marlborough"><button>Near me</button></div>
<span class="lab">How long have you got?</span><div class="fchips"><button aria-pressed="false">An afternoon</button><button aria-pressed="true">A weekend</button><button aria-pressed="false">Any distance</button></div>
<h2 class="h">Near Marlborough</h2>'''+th('silburyhill','Buried round Avebury',"There's a ghost on Roundway Hill who kept taking people to the same patch of grass.",'An afternoon &middot; 5 places &middot; 7 miles away')+th('stonehenge','The line through Old Sarum','A bishop wanted a place for his new cathedral, and an arrow is supposed to have chosen it.','A day &middot; 3 places &middot; 23 miles away')+'''
<h2 class="h">Across the country</h2><p class="sub">Open one to see which of its places are nearest to you.</p><ul class="pl-themes">'''+tile('aldingtonknoll','Digging for treasure','10 places')+tile('dunwich','What the sea took','5 places')+tile('ghostbottle','Ghosts that were shut away','11 places')+tile('purbeckarmy','Armies still marching','7 places')+'''</ul><p class="pl-quiet"><button>All the themes</button></p>
<h2 class="h">Or pick your own places</h2><p class="pl-quiet"><button>Search</button><button>Choose on the map</button><button>Your favourites</button></p>''')
def add(i,m,inn): p=I[i]; return f'<li><a class="op"><span class="ph">{pic(i)}</span><span class="tx"><b>{p["n"]}</b><span class="pl">{m} miles away</span><span class="tg">{p["tag"]}</span><span class="rd">Read about it</span></span></a><button class="add{" in" if inn else ""}">{"Added" if inn else "Add"}</button></li>'
page('2.html',f'''<div class="top"><a class="bk" href="#">&larr; Trips</a>{pic('silburyhill','.webp')}</div><h1>Buried round Avebury</h1><p class="facts2">An afternoon by car &middot; 5 places &middot; Wiltshire</p>
<p class="op2">People round Avebury used to say that there was a king inside Silbury Hill, sitting on a golden horse, and in 1776 a gang of miners sank a shaft from the top to the bottom. A giant is supposed to lie in Adam's Grave, and you can wake him by running round it seven times. On Roundway Hill it went the other way. Anybody who crossed it in the dark might find a man walking beside them with his head under his arm, and he always disappeared at the same spot. In 1855 the farmer let some people dig there.</p>
<h2 class="h">The places</h2><p class="sub">Nearest to Marlborough first.</p><ul class="pl-add">'''+add('westkennet',7,1)+add('avebury',7,0)+add('silburyhill',7,0)+add('adamsgrave',8,1)+add('roundway',14,1)+'''</ul><p class="pl-quiet"><button>Add all five</button><button>See them on the map</button></p>
<p class="pl-quiet"><button>More about digging for treasure, across the country</button></p>
<div class="pl-bar"><button id="barsum"><span class="bn">Your new trip</span><span class="bc">3 stops &middot; about 11 miles</span></button><button class="btn go">See the trip</button></div>''',True)
G='<svg viewBox="0 0 24 24"><path d="M9 6v.01M15 6v.01M9 12v.01M15 12v.01M9 18v.01M15 18v.01"/></svg>'
def st(n,i): p=I[i]; return f'<li><span class="grip">{G}</span><span class="no">{n}</span><a class="op"><span class="ph">{pic(i)}</span><span class="tx"><b>{p["n"]}</b><small>{p["pl"]}</small></span></a></li>'
page('3.html','''<h1>Buried round Avebury</h1><p class="pl-quiet" style="margin-top:0"><button>Switch trip</button></p>
<p class="why">On Roundway Hill a man used to walk beside people in the dark with his head under his arm, and he always disappeared at the same spot. <a href="#">Read the rest</a></p>
<p class="count" style="margin-top:16px">4 stops, about 11 miles.</p><ol class="pl-stops">'''+st(1,'westkennet')+st(2,'adamsgrave')+st(3,'altonbarnes')+st(4,'roundway')+'''</ol><p class="pl-quiet"><button>Put them in the shortest order</button></p>
<details class="pl-det"><summary>Name, date and who's going</summary></details>
<h2 class="h">Add more places</h2><p class="sub">They'll go on your trip Buried round Avebury.</p><div class="fchips" style="margin-top:14px"><button aria-pressed="true">Nearby</button><button>Themes</button><button>Search</button><button>Favourites</button></div><ul class="pl-add">'''+add('silburyhill',1,0).replace('1 miles away','1 mile away')+'''</ul>
<div class="pl-bar"><button id="barsum"><span class="bn">Buried round Avebury</span><span class="bc">4 stops &middot; about 11 miles</span></button><button class="btn go">See the trip</button></div>''')
import math
c=lambda L:sum(math.hypot((I[a]['lat']-I[b]['lat'])*69.1,(I[a]['lon']-I[b]['lon'])*69.1*math.cos(math.radians(51.4)))*1.33 for a,b in zip(L,L[1:]))
print(c(['westkennet','adamsgrave','roundway']),c(['westkennet','adamsgrave','altonbarnes','roundway']),math.hypot((51.4205-51.1789)*69.1,(1.7297-1.8262)*43)*1.33, c(['westkennet','silburyhill']), c(['roundway','silburyhill']))
