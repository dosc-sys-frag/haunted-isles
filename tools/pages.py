"""Writes the pages that are generated: patterns, about, places, themes, calendar, sightings, gradings. Run by build.py."""
import re,os,sys,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import json,math,html
_c=json.load(open('data/crops.json')); _N=[(x[0],x[1],d[0]) for x in _c['c'] for d in x[5]]; CROPS=len(_N)
CROPNEAR=sum(math.hypot((x+1.854)*70,(y-51.4286)*111.3)<15 for x,y,_ in _N); CROPY=[int(d[-4:]) for _,_,d in _N]
import customs
from head import head as HEAD_, seen, crumbs, NOSCRIPT, SLUG
LIST='<link rel="preload" as="fetch" href="data/list.json" crossorigin>\n'   # the light list of places, asked for as the page opens. tools/stamp.py marks it, so that a copy on the phone is used at once
def page(name,key,title,desc,body,scripts=('js/read.js',),extra=''):
    for a,v in (('@ANC@','{:,}'.format(len(json.load(open('data/ancient.json'))))),('@CROPS@',CROPS),('@CROPNEAR@',CROPNEAR),('@CY0@',min(CROPY)),('@CY1@',max(CROPY))): body=body.replace(a,str(v))
    body=re.sub(r'index\.html#p-([\w-]+)"',lambda m:f'places/{SLUG[m[1]]}/" data-p="{m[1]}"',body)  # the page for a place; js/nav.js opens it on the map when it is tapped
    st,sd=seen(name,title,desc)
    open(name,'w').write('''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>'''+st+'''</title>
<meta name="description" content="'''+sd+'''">
<meta name="theme-color" content="#0d100f">
'''+HEAD_(name,title,desc)+crumbs(name,title)+'''
<link href="css/base.css" rel="stylesheet">
<link href="css/read.css" rel="stylesheet">
'''+(LIST if name in ('places.html','plan.html','trip.html','themes.html') else '')+extra+'''</head>
<body class="page" data-page="'''+key+'''">
<main>
'''+body+'''
</main>
'''+NOSCRIPT+'''
<script src="js/pics.js"></script>
<script src="js/ui.js"></script>
<script src="js/nav.js"></script>
'''+''.join('<script src="%s"></script>\n'%x for x in scripts)+'''</body>
</html>
''')
def more(*links): return '<div class="wrap"><p class="onward">'+' '.join('<a href="%s">%s</a>'%l for l in links)+'</p></div>'
def sec(eye,h2,lede,inner): return f'<section class="view"><div class="wrap">{'<div class="eyebrow">'+eye+'</div>' if eye else ''}<h1>{h2}</h1>'+(f'<p class="lede">{lede}</p>' if lede else '')+inner+'</div></section>'

# The ferryman's own page (James, 27 December 2026). His piece was written by the method in tools/readers/. James passed it on 28 December, and the words about the coin paying for safe passage are his: change only what he asks for.
ferryman='''<section class="ferry tell" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in"><div class="eyebrow">Seen a ghost?</div><h1>The ferryman</h1>
<div class="fy-lede"><p>He's old, with a tangled white beard and eyes that burn, and he poles a boat the colour of rust across the dark water. The dead come down to the bank in a crowd, as many as the leaves that fall at the first frost of autumn. They beg to be taken first, and they hold out their hands towards the far side.</p>
<p>He takes some of them, and he drives the rest back from the water's edge. The fare is one small coin, and he carries nobody who comes without it. The Greeks buried their dead with a coin in the mouth, to pay for safe passage to the other side.</p>
<p>The ones he drove back never crossed. They are the ghosts, and they've wandered a long way from the water since. He hasn't forgotten them, though. He means to come back for every one, and so if you've seen one of them, he wants to hear where.</p></div>
<p class="fy-go"><img class="coin" src="img/coin.svg" width="120" height="120" alt=""><a class="btn" href="diary.html#tell">Tell the ferryman what you saw</a></p>
<p class="fy-else">For anything else, <button type="button" class="fm">write to the ferryman</button>.</p>
<div class="fy-q"><a href="ghost-guide.html">What to do if you see a ghost</a><a href="account.html">Your Haunted Isles</a></div></div></section>'''
page('sightings.html','diary','Seen a ghost? Tell the ferryman','If you have seen a ghost in Britain or Ireland, tell the ferryman of The Haunted Isles where it was and what happened.',ferryman,('js/ferry.js',),extra='<link href="css/ferry.css" rel="stylesheet">\n<script>if(/^#(diary|write)$/.test(location.hash))location.replace("diary.html"+(location.hash==="#write"?"#write":""))</script>\n')
guide='''<div class="sect"><h3>While it is happening</h3>
<ol class="steps">
<li><b>Look at your watch.</b> Say the time out loud if someone is with you.</li>
<li><b>Look for something to measure it by.</b> A doorway, a tree or a fence post beside it will tell you afterwards how tall it was and how far away.</li>
<li><b>Take a picture, then put the phone down.</b> Pictures in the dark come out badly, and you will remember more by watching.</li>
<li><b>Notice the ordinary things.</b> Whether the dog heard it, whether the lights dipped, how cold it was, which way the wind blew.</li>
</ol></div>
<div class="sect"><h3>What people say it is</h3>
<ul class="causes">
<li><b>The visitor in the bedroom.</b> You wake and can't move. There is a weight on your chest and someone is in the room. Doctors call it sleep paralysis. In Newfoundland it is the Old Hag, and the mare in nightmare was a spirit that sat on sleepers. The medical name describes what the body is doing. People who have been through it still disagree about who was in the room.</li>
<li><b>The grey figure at the edge of your eye.</b> In 1998 an engineer called Vic Tandy wrote about a ghost in a laboratory where he used to work. He had felt watched, broken into a sweat and seen something grey beside him. He traced it to a new extractor fan that was humming too low to hear. He later measured the same hum in a cellar in Coventry where visitors had been seeing a face.</li>
<li><b>The recording in the walls.</b> Some ghosts do the same thing every time and never notice you. In the 1960s and 1970s writers began to suggest that stone takes in what happens near it and plays it back. No one has found how that could work. It fits the Roman soldiers at York very well.</li>
<li><b>The one who throws things.</b> Poltergeists tend to turn up in a house with a troubled child in it. Some investigators say the child is doing it. Others say the child is doing it without touching anything.</li>
<li><b>The dead.</b> This is the oldest answer and still the commonest one people give. Someone has something left to do, or doesn't know they have died, or has come to say goodbye.</li>
<li><b>Something that was never human.</b> Black dogs, hounds in the sky, the hag, the little people in red caps. These belong to places, and they were here before the houses were.</li>
</ul></div>
<div class="sect"><h3>Who to tell</h3>
<ul class="srcs">
<li><b><a href="https://www.spr.ac.uk/">The Society for Psychical Research</a></b> Collecting and looking into accounts since 1882.</li>
<li><b><a href="https://www.assap.ac.uk/">ASSAP</a></b> The Association for the Scientific Study of Anomalous Phenomena. It trains investigators and will talk to people who are worried by what is happening at home.</li>
<li><b>Your local archive or history society</b> They may know who lived in the house, and whether anyone has seen it before you.</li>
<li><b>If you are frightened at home</b> Tell someone you trust, and don't sit up with it alone. If you think a person may have got in, ring the police. If it goes on and you aren't sleeping, see your GP. Many churches also have someone who will come and pray in a house.</li>
</ul></div>'''
page('ghost-guide.html','diary','What to do if you see a ghost','What to do if you see a ghost: what to look for, what to write down, what it might be and who to tell.',sec('','What to do if you see a ghost','It\'ll probably be over in a few seconds, and you could spend years afterwards wondering what you saw. So if you can keep your nerve, there are a few things worth doing while it\'s still there.',guide)+more(('sightings.html','Tell the ferryman'),('diary.html','Write in your ghost diary')))
diary='''<section id="diary"><p class="dy-back"><a href="account.html">&larr; Your Haunted Isles</a></p><div class="dy-head"><div id="dybook"></div><div class="dy-do"><p id="dynone" hidden>There's nothing in it yet. Write about something you've seen, or make notes on a road trip, and you'll find them here.</p><p class="dy-q" id="dyform"><button type="button" class="dbtn" id="dynew">Write in the diary</button><a href="ghost-guide.html">What to do if you see a ghost</a></p></div></div>
<form class="dy-page dy-write" id="notes" autocomplete="off" hidden>
<h3 id="n-date"></h3>
<p class="dy-line" id="n-line" hidden>It's kept in your ghost diary as you write. When it's all down, send it to the ferryman.</p>
<div id="n-scan"></div>
<label for="n-what">What happened?</label><textarea id="n-what" rows="7"></textarea>
<label for="n-where">Where were you?</label><input id="n-where" type="text">
<div class="ph" id="n-pics"></div>
<label class="dy-add" id="n-add">Add a picture<input type="file" accept="image/*" multiple></label>
<details id="n-more"><summary>Add more details</summary>
<label for="n-when">What was the date and time?</label><input id="n-when" type="text">
<label for="n-who">Who else was there, and what did they notice?</label><textarea id="n-who" rows="2"></textarea>
<label for="n-like">What did you see, hear, smell or feel?</label><textarea id="n-like" rows="2"></textarea>
<label for="n-story">Had you heard any stories about the place?</label><textarea id="n-story" rows="2"></textarea></details>
<div class="dy-sent" id="n-sent" hidden role="status"><img class="coin" src="img/coin.svg" width="120" height="120" alt=""><div><h4>The ferryman has it.</h4><p>It's in your ghost diary as well.</p></div></div>
<p class="dy-done"><button type="submit" class="ok">Done</button><button type="button" id="n-tell">Send it to the ferryman</button><button type="button" id="n-share">Send it to someone</button><span id="n-msg" role="status"></span></p>
<div class="dy-tell" id="n-send" hidden><h4>Send it to the ferryman</h4><label for="t-name">Your name, if you'd like it used</label><input id="t-name" type="text" maxlength="80" autocomplete="given-name"><label class="dy-tick"><input type="checkbox" id="t-show"><span>If it's chosen, this can go on the site</span></label><p class="dy-done"><button type="button" class="ok" id="t-go">Send it</button><button type="button" id="t-no">Not now</button><span id="t-msg" role="status"></span></p></div>
</form>
<div id="dylist"></div></section>'''
page('diary.html','diary','Ghost diary','Your notes and pictures from haunted road trips, and what you have written about anything you have seen.',sec('','Ghost diary','',diary),('js/trips.js','js/diary.js','js/account.js','js/veil-reading.js','js/seen.js'),extra='<meta name="robots" content="noindex">\n')


# Patterns: the words are in content/patterns.html, the look in css/patterns.css, the diagrams in js/patterns.js. The dots on its two maps are worked out here
def _patmap():
    f=lambda x,y: [round((x+10.7)*math.cos(math.radians(55))*20,1),round((61-y)*20,1)]
    P={os.path.basename(g)[:-5]:json.load(open(g,encoding='utf8')) for g in sorted(glob.glob('content/places/*.json'))}
    green='ackergill balgonie comlongon dunstaffnage fyvie huntingtower mey stirling tulloch wemyss'.split()
    return json.dumps(dict(all=[f(x['lon'],x['lat']) for x in list(P.values())+json.load(open('content/ancient.json',encoding='utf8'))],green=[f(P[i]['lon'],P[i]['lat'])+[P[i]['n'],i] for i in green],crops=[f(x[0],x[1])+[len(x[5])] for x in _c['c']],av=f(-1.854,51.4286)),separators=(',',':')).replace('<','\\u003c')
page('patterns.html','patterns','Patterns','The ghosts of England, Scotland, Wales and Ireland, and what they have in common: some are waiting for somebody, some are still at work, and some of them know that you are there. Then strange lights, green ladies and crop circles.',open('content/patterns.html',encoding='utf8').read().replace('@MAPD@',_patmap())+more(('index.html','Open the map'),('plan.html','Plan a road trip')),('js/coach.js','js/patterns.js',),extra='<link href="css/patterns.css" rel="stylesheet">\n')

# The hidden land: the way in to every subject that isn't one place (James, 29 December 2026). Everything on it is in content/hidden-land.json, so a new subject is one more entry under "on" (ADDING.md, "The hidden land")
def hidden():
    d=json.load(open('content/hidden-land.json',encoding='utf8')); e=lambda t: html.escape(t,quote=True); P=lambda L: ''.join(f'<p>{e(x)}</p>' for x in L)
    card=lambda o: f'<li><a href="{o["to"]}"><img loading="lazy" src="img/{o["f"]}_t.jpg" width="84" height="84" alt=""><span><b>{e(o["n"])}</b><span>{e(o["t"])}</span></span></a></li>'
    lev=''.join(f'<section class="hl-lv" id="{l["id"]}"><div class="hl-in"><h2>{e(l["h"])}</h2>{P(l["text"])}<ul class="hl-on">{"".join(map(card,l["on"]))}</ul></div></section>' for l in d['levels'])
    src=''.join('<li>'+(f'<a href="{u}" rel="noopener">{e(n)}</a>' if u else e(n))+'</li>' for n,u in d['src']+[['The pictures: '+n if not i else n,u] for i,(n,u) in enumerate(d['pics'])])
    return f'<canvas id="hl-c" aria-hidden="true"></canvas><div class="hl"><header class="hl-top"><h1>The hidden land</h1>{P(d["open"])}</header>{lev}<footer class="hl-end"><p><a class="btn go" href="index.html">Open the map</a></p><details><summary>Sources and pictures</summary><ul>{src}</ul></details></footer></div>'
page('hidden-land.html','hidden','The hidden land','Ley lines, old roads, secret geometry, fairies, lost lands and lights in the sky: what people have found in England, Scotland, Wales and Ireland, and where.',hidden(),('js/hidden.js',),extra='<link href="css/hidden.css" rel="stylesheet">\n')

def _cta(x): h=x.get("href") or ''; return 'Fireside tale' if x.get('story') or h.startswith('story-') else 'See more old pictures' if h=='pictures.html' else 'See it on the map'
# the cards draw these pictures 236 by 170 from the top, so they get a small copy of their own (_f), made here the first time
def _small(f):
    p=f'img/{f}_f.jpg'
    if not os.path.exists(p):
        from PIL import Image
        im=Image.open(f'img/{f}.jpg').convert('RGB'); w,h=im.size; h=min(h,round(w*.86)); W=min(560,w); im.crop((0,0,w,h)).resize((W,round(h*W/w)),Image.LANCZOS).save(p,quality=70)
    return p
def _file(x): return f'<li><a href="{x.get("href") or ("story-"+x["story"]+".html" if x.get("story") else "index.html#p-"+x["place"])}"><img loading="lazy" src="{_small(x["f"])}" alt="{x["alt"]}"><span class="fd">{x["when"]} &middot; {x["where"]}</span><b>{x["title"]}</b><span>{x["line"]}</span><span class="fgo">{_cta(x)}</span></a></li>'
FILES='<div class="wrap"><h2 class="ab-h">From the files</h2><ul class="files">\n'+'\n'.join(_file(x) for x in json.load(open('content/files.json',encoding='utf8')) if x.get('shelf',1))+'\n</ul>'
about='''<section class="ab ab-top"><div class="wrap ab-in">
<figure class="ab-pic"><img src="img/ab_wood_s.webp" fetchpriority="high" alt="Wistman's Wood on Dartmoor: stunted oaks and boulders covered in moss" width="1280" height="960"><i class="mist"></i><figcaption class="cred">Wistman's Wood. Photo: <a href="https://commons.wikimedia.org/wiki/File:Wistman%27s_Wood_in_winter.jpg" rel="noopener">alex jane from london, uk</a>, CC BY-SA 2.0</figcaption></figure>
<div class="ab-t"><h1>The Haunted <em>Isles</em></h1>
<p class="by">A homage to <a href="https://openlibrary.org/works/OL2679442W" rel="noopener"><i>The Secret Country</i></a> by Janet and Colin Bord. By James Easley.</p>
<p>The Haunted Isles is a map of the stranger side of these islands.</p>
<p>When I was a boy I was given a book called <i>The Secret Country</i>, by Janet and Colin Bord. It had giants and dragons in it, witches and ghosts, lights in the sky, secret passages, and stones that wouldn't stay where they'd been put, all of them somewhere in Britain. I'd pore over it, working out where they were. I grew up in Dover, where we spent our days exploring the old forts and tunnels in the hills above the town, so I knew a bit about strange otherworldly landscapes.</p>
<p>I've never quite lost the habit of looking at a hill, or a pub, or a bend in the road, and wondering what's supposed to have happened there. This site is my attempt to find out.</p>
</div></div></section>
<section class="ab">
'''+FILES+'''
<a class="ab-fire" href="stories.html"><img loading="lazy" src="img/fireside.webp" alt=""><span><b>Fireside tales</b><i class="btn">Come and sit by the fire</i></span></a>
<h2 class="ab-h">Second sight</h2><p>Hold your phone up and look through it. The ley lines and the old roads run off across the ground in front of you, and whatever is said to haunt the place is standing where people saw it.</p><p><a href="veil.html">Use your second sight</a></p>
<h2 class="ab-h" id="contact">Get in touch</h2><p>Everything that's sent to the site goes to the ferryman. If you've seen a ghost, or you know a story that ought to be on the map, or something here is wrong, tell him.</p><p><a href="sightings.html">Go to the ferryman</a></p>
<div class="ab-go"><a class="btn go" href="index.html">Open the map</a></div>
<div class="acc">
<details><summary>About James Easley</summary><div><p>James Easley spends his working life helping businesses make sense of themselves and much of his spare time doing things that probably make less sense to other people. Growing up on the edge of Dover, he developed a fascination with things that sit just outside the ordinary.</p><p>He's a strategist who loves frameworks but is fascinated by outliers, someone who seeks clarity and order, yet is drawn to ambiguity, complexity and the unknown.</p><p>He is the author of <a href="https://strangeadvantages.com" rel="noopener">Strange Advantages</a>, a book about how the things that make us different are often the things that make us valuable. He is also on <a href="https://www.linkedin.com/in/jameseasley001" rel="noopener">LinkedIn</a>.</p></div></details>
<details><summary>Before you go</summary><div><p>Opening times change, so check first. Some of these places are people's homes and some are fast roads. Stay out of the first and don't stop on the second. Shut gates, leave the stones alone, and take your candles home.</p></div></details>
<details><summary>Where the stories come from</summary><div>
<p><b>The stories.</b> Published accounts, from chronicles and pamphlets to local newspapers. Each place has its own links.</p>
<p><b>Shorter hauntings.</b> Places on Wikipedia's lists of reportedly haunted locations.</p>
<p><b>Ancient sites.</b> @ANC@ stone circles, standing stones, tombs, holy wells, forts, brochs, mounds and hill figures, from Wikidata and the article linked on each one. Many are on private land.</p>
<p><b>Ley lines.</b> Lines published by Alfred Watkins, John Michell, Paul Devereux and others.</p>
<p><b>Roman roads.</b> Their courses are from <a href="https://itiner-e.org">Itiner-e</a> (de Soto, Pazout, Brughmans and others, 2025), with its British roads corrected by Tristan Hotham, and used under CC BY 4.0.</p>
<p><b>Crop circles.</b> @CROPS@ reports from the Crop Circle Connector archive, gathered by <a href="https://github.com/digitaleuan/gce_predictor">DigitalEuan</a> and used under the MIT licence.</p>
<p><b>Lights in the sky.</b> Reports to the <a href="https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/ufos/">Ministry of Defence</a>, the American centre NUFORC and the French office GEIPAN.</p>
<p><b>The map.</b> OpenFreeMap, drawn from OpenStreetMap. The towns and villages in the search are from <a href="https://www.geonames.org">GeoNames</a>, under CC BY 4.0.</p>
<p><b>The sounds.</b> Made by James Easley for <a href="https://strangeadvantages.com">Strange Advantages</a>. The recordings in the fireside tales are credited at the end of each one.</p></div></details>
<details><summary>Who took the pictures <small id="crn"></small></summary><div><input type="search" id="crq" placeholder="Find a picture or a photographer" aria-label="Find a picture or a photographer"><ul id="credits" class="crl"></ul></div></details>
<p class="legal"><a href="privacy.html">Privacy and terms</a></p></div></div></section>'''
page('about.html','about','About','Ghosts, strange lights and old stones in England, Scotland, Wales and Ireland.',about)
legal=sec('','Privacy and terms','Last changed on 30 December 2026.','''
<div class="sect"><h3>Who runs the site</h3>
<p>The Haunted Isles is run by James Easley, in Kent, England. It is free to use. To get in touch about anything on this page, or anything on the site, <button type="button" class="fm">write to the ferryman</button>.</p></div>
<div class="sect"><h3>What the site knows about you</h3>
<p>Very little. You don't need an account, and the site uses no cookies, no analytics and no tracking.</p>
<p><b>Where you are.</b> If you press Near me, your phone or browser asks whether to share your location. If you agree, it is used on your own device to put the nearest places first. It is not sent to the site and it is not kept.</p>
<p><b>If you use Second sight.</b> That is the page that uses your camera. Your phone asks about motion, the camera and your location, and you can say no to any of them. What the camera sees, and which way you are pointing it, are used on your phone and never leave it. A picture is only made if you press Save the picture, and then it is yours. Your exact location stays on your phone as well. To draw the hills, though, the page asks a public map of heights, kept by Amazon Web Services, for the squares around you, and OpenFreeMap for the lanes and railways in them, so those two services can tell roughly which area you are looking at. The far hills come from this site in big squares, about 15 miles across, so GitHub, which hosts it, can tell which of those you are in. If you switch on Ancient sites, it asks Historic England for the ones near you, which tells them roughly where you are too. Your choices are remembered on your phone, and so is the place where you put a ghost of your own. The site is never told where that is.</p>
<p><b>What is kept on your device.</b> Your browser remembers whether you turned the sound off, and that you have seen the cover on this visit. It also keeps copies of pages, pictures and sounds, and the shape of the land wherever you have used Second sight, so that the site still works when the signal drops. If you keep a trip for when there's no signal, the same is kept for its stops before you go. All of this stays on your device, and clearing your browser's site data removes it.</p>
<p><b>Favourites, road trips and your ghost diary.</b> These are kept in your browser, which may clear them if you don't come back to the site for a while. A free account keeps them safe. If you send somebody a trip, its name, its date, its stops and who is going are all in the link, so anybody who has the link can read them. Your diary is not in it.</p>
<p><b>If you have a free account.</b> You get one by giving your email address, and you sign in with a code that the ferryman emails to you, so there is no password. The site keeps your email address, your favourites, your trips and the words in your ghost diary, so that you can have them on more than one device. Nobody else can read them through the site. Pictures you add to the diary stay on the device you added them on. You can delete your account, and everything in it, from the account page at any time.</p>
<p><b>If you keep your mark from the almanac.</b> Looking up the night you were born keeps nothing. If you then press Create an account and save it, or Save my mark, your account keeps the date, the time if you gave one, and the town you gave the almanac, so that the almanac can go by them wherever you sign in. Nobody else can see them through the site, and nobody under 16 is asked. Press Take my mark off, on the almanac, to remove all of it.</p>
<p><b>If you send an invitation.</b> Your friend's address is used to send that one email and is not added to any list. A scrambled code made from it is kept for 90 days, to stop anybody being sent too many. If they ask for no more, that code is kept so that no more are sent. They see your name and the note you wrote, and a reply from them goes to your email address.</p>
<p><b>News by email.</b> If you tick the box for it, the ferryman emails you every month or so with new ghost stories and events. The site keeps a record of when you ticked it and what the box said. If you give a county, it is used to tell you what is near you. An email may carry a message from a sponsor, and your address is never given to them or to anybody else. You can turn the emails off on Your Haunted Isles at any time.</p>
<p><b>If you write down something you saw.</b> It goes in your ghost diary, and nobody else sees it unless you send it to them.</p>
<p><b>If you send it to the ferryman.</b> What you wrote goes to James, with your name if you gave one, and whether you said that it could go on the site. Only a few are chosen. If yours is, James writes to you first, and you can change your mind afterwards and have it taken down. Pictures stay in your diary unless he asks you for one. Deleting your account deletes what you sent from the site. It reaches James as an email as well, so <button type="button" class="fm">write to the ferryman</button> if you want that deleted too.</p>
<p><b>If you write to the ferryman.</b> Your email goes to James, and your address is used to write back to you and for nothing else. If you send a sighting or a picture, James will ask you before any of it goes on the site, and he will leave your name out if you would rather. Your email address is never shown. You can change your mind later and have it taken down. Emails are kept only for as long as they are needed, and you can ask for yours to be deleted.</p>
<p>Please only send pictures that you took yourself or have permission to share, and ask anybody who can be recognised in them first.</p></div>
<div class="sect"><h3>Why your details are kept, and for how long</h3>
<p>The law says there has to be a good reason for keeping anything about you, and that you should be told what it is.</p>
<p><b>Your account.</b> Your email address, favourites, trips, diary and mark are kept because you've asked the site to look after them, and it can't do that without them. The law calls that a contract. They're kept until you take them off or delete your account. If you ask for a code and never use it, your email address is still kept, and you can <button type="button" class="fm">write to the ferryman</button> to have it taken off.</p>
<p><b>News by email.</b> You only get it because you've said yes, which the law calls consent. You can say no again whenever you like. The record of when you said yes or no is kept until you delete your account.</p>
<p><b>What you send to the ferryman.</b> This is consent as well, because it's up to you whether to send it. It's kept until you ask for it to be deleted.</p>
<p><b>Stopping people from being pestered.</b> Each time the site sends a code or an invitation, it keeps a scrambled version of the email address, and for a code it does the same with the internet address of the device that asked. That's how it counts them, so that nobody can use the site to fill up somebody else's inbox. The law calls that a legitimate interest, and you have the right to object to it. The scrambled versions are deleted after about 90 days.</p></div>
<div class="sect"><h3>Other companies</h3>
<p>Like every website, this one is delivered by other services, and each of them sees the internet address of your device when it sends you something. They are GitHub, which hosts the site; Supabase, which keeps the accounts, in London; Resend, which sends the emails; Cloudflare, which looks after the site's address and passes on the emails sent to the ferryman; Google, whose Gmail he reads them in; jsDelivr, for the software that signs you in; OpenFreeMap, for the map itself; and, on the camera page only, Amazon Web Services, for the heights of the ground, and Historic England, for its list of ancient sites.</p>
<p><b>Outside the UK.</b> Accounts are stored in London. Most of these companies are American, though, so some of what they handle leaves the UK. Resend, for one, does most of its work in the United States, so your email address goes there when the ferryman writes to you. Resend and Supabase have both signed up to the terms that UK law asks for when that happens. They're in <a href="https://resend.com/legal/dpa">Resend's agreement</a> and <a href="https://supabase.com/legal/customer-resources/data-processing-addendum">Supabase's agreement</a>.</p>
<p><b>If you give the almanac your town.</b> It's kept on your phone or computer, and in your account as well if you've kept your mark. The almanac asks the Norwegian weather service, MET Norway, what the weather is there, so they see roughly where the town is and the internet address of your device. Press Change on the almanac to take it off.</p>
<p>Some stories play a recording from Wikimedia Commons or a film from YouTube, and some pages link to other websites. Those services have their own privacy policies. The YouTube films load only when you press play.</p></div>
<div class="sect"><h3>Your rights</h3>
<p>UK data protection law gives you the right to ask what is held about you, to have a copy of it, and to have it corrected or deleted. You can also ask for it not to be used in a certain way, and change your mind about anything you've said yes to. Unless you have an account or have written to the ferryman, the site holds nothing that identifies you. To ask about any of it, <button type="button" class="fm">write to the ferryman</button>. If you aren't happy with the answer, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk">ico.org.uk</a>.</p></div>
<div class="sect"><h3>Using the site</h3>
<p><b>Visiting places.</b> The visiting notes were right when they were written, and opening times, prices and access change, so check before you travel. The camera page points straight at a place and does not know about roads, walls, water or edges, so stand still while you look at it and keep to the paths. Many of the places are on private land or are people's homes, and some are on roads, cliffs, moors and water. A place being on the map does not mean you may go there. You visit at your own risk, and nothing here is advice about safety or the law.</p>
<p><b>The stories.</b> They are told as people have told them. Care has been taken over names, dates and sources, but mistakes are possible, and nothing on the site should be relied on as a statement of fact about a living person.</p>
<p><b>Whose work it is.</b> The words, the design and the sounds are &copy; James Easley unless a credit says otherwise. The pictures, recordings and films belong to the people credited beside them and on the About page, and are used under the licences named there. You are welcome to share links to any page. Please ask before copying the words or the sounds anywhere else.</p>
<p><b>If something here is yours.</b> If a picture, a recording or a story is yours and you would like it credited differently or taken down, <button type="button" class="fm">write to the ferryman</button> and it will be put right.</p>
<p><b>Changes.</b> The site and this page may change at any time. English law applies to these terms.</p></div>''')
page('privacy.html','privacy','Privacy and terms','How The Haunted Isles treats your privacy, and the terms for using it.',legal)


from places import shorter,seasonal   # written in, so that nothing moves; js/places.js draws the list itself
import isles
from places import _a as _li,pic as _pic,BY as _BY
_SC='<div class="sect listhead"><div class="rowhead"><h3>The scariest</h3><a href="scariest.html">See them all</a></div><ol class="reel" id="r-scary">'+''.join(_li(p,_pic(p['im'])+f'<span class="sh"></span><span class="tx"><b>{html.escape(p["n"],quote=False)}</b><small>{html.escape(p["pl"],quote=False)}</small><small>{html.escape(p["tag"],quote=False)}</small></span>') for p in (_BY[x] for x in ('vaults','greyfriars','wistman','stiperstones','fyvie','darkentry','hellfire','knockma','chislehurst')))+'</ol></div>'
import themes
_TILES='<div class="sect listhead"><h3>By theme</h3><ul class="tiles">'+''.join(f'<li><a href="themes/{t["id"]}/">{_pic(_BY[t["img"]]["im"])}<span class="sh"></span><span class="tx"><b>{html.escape(t["n"])}</b><small>{len(t["P"])} places</small></span></a></li>' for t in themes.all_() if not t.get('near'))+'</ul><p class="p-all"><a class="btn" href="themes.html">Suggested trips for a town or a coast</a></p></div>'
_N=len(_BY)
places='''<div id="all"><div class="pf" id="pf"><div class="pf-row"><label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="Name, county or ghost" autocomplete="off"><button type="button" id="pfb" aria-expanded="false" aria-controls="pfp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span>Filter</span></button></div>
<div id="pfp" class="pf-p" hidden><div class="fchips" id="pk" role="group" aria-label="Kind of place"><button type="button" data-k="all" aria-pressed="true">All</button><button type="button" data-k="haunt" aria-pressed="false">Hauntings</button><button type="button" data-k="folk" aria-pressed="false">Folklore</button><button type="button" data-k="stones" aria-pressed="false">Stones</button><button type="button" data-k="strange" aria-pressed="false">Strange places</button><button type="button" data-k="fav" aria-pressed="false">Favourites</button></div>
<div class="r"><label><span>Country</span><select id="pn"><option value="">Every country</option>'''+''.join(f'<option>{x}</option>' for x in sorted({p['nat'] for p in _BY.values()}))+'''</select></label><label><span>Order</span><select id="ps"><option value="co">By county</option><option value="az">A to Z</option><option value="north">North to south</option></select></label></div></div></div>
<p class="pback" id="pback" hidden><a href="places.html">&larr; Places</a></p><div id="cohit" hidden></div>
<div id="themes">'''+seasonal()+customs.soon()+_SC+isles.html()+_TILES+f'''<p class="p-all"><a class="btn go" href="places/" data-every="1">See all {_N} places</a></p></div>'''+f'''<div id="plist" hidden><p class="count" id="pcount" aria-live="polite" data-all="{_N} places">{_N} places</p><p class="count" id="favin" hidden>You haven't got an account yet, so your favourites could disappear. <a href="account.html">Get a free one</a> to keep them.</p><div class="co-list" id="cocards" hidden></div><ul class="cards" id="cards"></ul>
<div id="owrap" hidden><h3 style="margin-top:34px">Other old stones and places</h3><ul class="cards" id="ocards"></ul></div><div id="hwrap"><h3 style="margin-top:34px">More hauntings</h3><ul class="srcs" id="hlist">'''+shorter()+'''</ul></div></div></div>'''
page('places.html','places','Places','Haunted houses, stone circles and strange places across England, Scotland, Wales and Ireland, and what people have seen there.',sec('','Places','',places),('js/trips.js','js/account.js','js/featured.js','js/coins.js','js/places.js'),'<link href="css/coins.css" rel="stylesheet">\n')
# the page for an address that isn't there. The live site shows it by itself, and draft/worker.js does the same. It can be asked for from any depth, so everything on it starts from the top
_plain=sec('','There\'s no page here','The link may be an old one, or a letter may be wrong.','<p class="onward"><a href="index.html">Go to the map</a> <a href="places.html">See every place</a></p>').replace('class="view"','class="view plain"',1)
_gef='''<div class="gef" id="gef"><canvas id="gc" tabindex="0" role="button" aria-label="Something behind the wall"></canvas><div class="g-head" id="ghead" aria-live="polite"><h1 id="gh" tabindex="-1">There's no page here</h1><p id="gp"></p><div class="g-end" id="gend" hidden><a class="btn" href="index.html">Go to the map</a><a class="t" href="places/gef-the-talking-mongoose/" data-p="dalby">Who was that?</a><button class="t" id="gagain" type="button">Do it again</button></div></div><p id="gsay" aria-live="polite"></p></div>'''
page('404.html','','Page not found','There is no page at this address.',_plain+_gef,('js/gef.js',),'<link href="css/gef.css" rel="stylesheet">\n<script>document.documentElement.classList.add("gef-on","hunt")</script>\n')
_s=open('404.html',encoding='utf8').read(); _s=re.sub(r'<link rel="canonical"[^>]*>\n','',_s).replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/">\n<meta name="robots" content="noindex">',1); open('404.html','w',encoding='utf8').write(_s)
import themes
plan='''<section class="view"><div class="wrap" id="home">
<div class="tr-top"><div><h1>Haunted road trips</h1><p class="lede">Set off late, so that you're driving home in the dark, and take somebody who doesn't frighten easily. Keep to the old roads if you can. And if there's somebody standing at the side of one, think twice before you stop.</p></div>
<section id="mine" hidden><h2 class="mine-h">Your trips</h2><div class="mine" id="last"></div><div class="oths"><ul id="oth"></ul><p class="pl-quiet"><button type="button" id="allmine" hidden></button><span id="signup">You haven\'t got an account yet, so your trips could disappear. <a href="account.html">Get a free one</a> to keep them.</span></p></div></section>
<section class="own" id="own"><h2 id="ownh">Start your own trip</h2><form class="f" id="ownf" role="search"><label class="vh" for="oq">Where do you want to go?</label><input id="oq" type="search" placeholder="A town, a county or a ghost" autocomplete="off" enterkeyhint="go"><button class="own-go">Start</button></form><p class="pl-quiet"><button type="button" data-s="near">Near me</button><button type="button" data-s="map">Choose on the map</button><button type="button" data-s="fav">Favourites</button></p><script>/* somebody quick: what they press before js/plan.js is ready is kept, and done the moment it is. Before this the page loaded again and lost their town */
(function(){var o=document.getElementById("own"),g=o.querySelector(".own-go");function h(e){var f=e.type==="submit",b=f?0:e.target.closest("[data-s]");if(f)e.preventDefault();else if(!b)return;window.HI_ASKED=f?["find",document.getElementById("oq").value.trim()]:[b.dataset.s,""];if(f)g.textContent="One moment";else b.style.opacity=.5}o.addEventListener("submit",h);o.addEventListener("click",h);window.HI_THERE=function(){o.removeEventListener("submit",h);o.removeEventListener("click",h);g.textContent="Start";o.querySelectorAll("[data-s]").forEach(function(b){b.style.opacity=""});var a=window.HI_ASKED;window.HI_ASKED=null;return a}})()</script></section></div>
<div class="th-h"><h2>Suggested trips</h2><div class="fchips"><button type="button" id="thnear">Near me</button></div></div><p class="th-sub">We've put together some suggestions. As far as we know, everybody who went has come back.</p><p class="count" id="thnote" role="status" hidden></p>
'''+themes.front(True)+customs.soon()+'''<div class="th-h"><h2>Themes</h2></div><p class="th-sub">One kind of haunting, wherever in these islands it turns up.</p>
'''+themes.front(False)+'''<p class="th-find"><a class="btn" href="themes.html">See them all</a></p>
<p class="cred pl-cred">The Drummer of Tedworth, from <a href="https://commons.wikimedia.org/wiki/File:Devil_and_Drum_from_Saducismus_Triumphatus.png" rel="noopener">Joseph Glanvill</a>'s Saducismus Triumphatus, 1681. The werewolf, from a German woodcut of 1722.</p></div>
<div class="wrap" id="choose" hidden><p class="th-back"><a href="plan.html" id="chback">&larr; Trips</a></p>
<div class="th-two"><div class="ch-l"><h2 class="ch-h">Choose your places</h2><p class="ch-onto" id="onto" hidden></p><div class="ch-top"><form id="pf" role="search"><label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="A town, a county or a ghost" autocomplete="off" enterkeyhint="search"></form><div class="fchips" id="src" role="group" aria-label="Ways to choose"><button type="button" data-s="find" aria-pressed="true">Search</button><button type="button" data-s="near" aria-pressed="false">Near me</button><button type="button" data-s="map" aria-pressed="false">Map</button><button type="button" data-s="themes" aria-pressed="false">Suggestions</button><button type="button" data-s="fav" aria-pressed="false">Favourites</button></div></div>
<div id="pmapbox" hidden><div id="map" role="region" aria-label="A map of haunted places"></div><div class="pk-card" id="pkcard" aria-live="polite" hidden></div></div>
<p class="count" id="addnote" aria-live="polite" hidden></p><ul class="pl-add" id="add"></ul><ul class="th-rows" id="thlist"></ul><p class="pl-quiet"><button type="button" id="moreb" hidden>Show more</button><a href="themes.html" id="thmore" hidden>Find one by place or by time</a></p></div>
<div class="th-r"><div id="side"></div></div></div></div></section>'''
TRIPCSS='<link href="css/trip.css" rel="stylesheet">\n'
THCSS=TRIPCSS+'<link href="css/themes.css" rel="stylesheet">\n'
page('plan.html','trips','Haunted road trips','Choose haunted houses, stones and strange places in England, Scotland, Wales and Ireland, put them in order and send the trip to whoever is coming with you.',plan,('js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/light.js','js/threads.js','js/tripmap.js','js/panel.js','js/themelist.js','js/pickmap.js','js/plan.js'),THCSS+'<link rel="preload" as="image" href="img/trips_top.jpg" fetchpriority="high">\n')
_T=themes.all_()
page('themes.html','themes','Suggested trips and themes','Haunted places grouped for a road trip: coasts, towns, haunted roads, barrow-wights, holy wells and more, near you or anywhere in Britain and Ireland.','''<section class="view"><div class="wrap"><p class="th-back"><a href="plan.html">&larr; Trips</a></p><div class="fi"><div class="fi-l"><h1>Suggestions</h1><form id="ff" role="search"><label class="vh" for="fq">A town, or a word</label><input id="fq" type="search" placeholder="A town, or a word such as witches" autocomplete="off" enterkeyhint="search"></form>
<div class="fchips" id="fch" role="group" aria-label="Show only"><button type="button" data-f="near" aria-pressed="false">Near me</button><button type="button" data-f="afternoon" aria-pressed="false">An afternoon</button><button type="button" data-f="weekend" aria-pressed="false">A weekend</button><button type="button" data-f="bed" aria-pressed="false">With a bed for the night</button><button type="button" data-f="foot" aria-pressed="false">On foot</button></div>
<div class="fi-c"><p class="count" id="fnote" aria-live="polite"></p><div class="seg" id="seg" role="group" aria-label="Show as"><button type="button" data-v="list" aria-pressed="true">List</button><button type="button" data-v="map" aria-pressed="false">Map</button></div></div>
<div id="flist"><h2 class="gh">Suggested trips</h2>'''+themes.rows(t for t in _T if t.get('near'))+'<h2 class="gh">Themes, all over the country</h2>'+themes.rows(t for t in _T if not t.get('near'))+'''</div></div><div class="fi-m" id="fmap"><div id="fm" role="region" aria-label="The themes on a map"></div></div></div></div></section>''',('js/trips.js','js/account.js','js/threads.js','js/tripmap.js','js/panel.js','js/themelist.js','js/themes.js'),THCSS)
# the trails are gone, and an old link to one goes to the theme that took its place (WENT, in js/pics.js)
open('trails.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>Themes | The Haunted Isles</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="1; url=themes.html"><script src="js/pics.js"></script><script>location.replace(WENT["t-"+location.hash.slice(1)]||"themes.html")</script></head><body><p><a href="themes.html">Themes</a></p></body></html>
''')
page('account.html','account','Your Haunted Isles','Your favourites, road trips and ghost diary on The Haunted Isles, and a free account to keep them safe on any phone or computer.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin"></div></section>',('js/trips.js','js/diary.js','js/account.js','js/coins.js','js/veil-reading.js','js/heavens.js','js/mark.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet"><link href="css/coins.css" rel="stylesheet">\n')
page('no-more.html','','No more invitations','No more invitations from the ferryman.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin" data-stop="1"></div></section>',('js/account.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet">\n')
page('trip.html','trip','A haunted road trip','A road trip round haunted and strange places in England, Scotland, Wales and Ireland.','<article class="trip" id="trip"></article>',('js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/threads.js','js/tripmap.js','js/keep.js','js/trip.js'),'<meta name="robots" content="noindex">\n'+TRIPCSS)
import feasts
_C=json.load(open('content/calendar.json')); CAL=[(e['month'],e['day'],e['label'],e['kind'],e['link'],e['text']) for e in _C]
_FE={}   # what each night is called in the middle of the wheel: tools/feasts.py
for e in _C: _FE.setdefault((e['month'],e['day']),[]).append(e)
_FE={k:feasts.wheel(v) for k,v in _FE.items()}
import json as J,unicodedata,html
g=J.load(open('data/guide.json')); PI={p['id'] for p in g['places']}; KIND={p['id']:p['k'] for p in g['places']}; HN={h[2] for h in g['haunts']}; WHO={**{'h:'+h[2]:(h[2],h[7]) for h in g['haunts']},**{p['id']:(p['n'],p['pl']) for p in g['places']}}   # every card is headed with the place's own name, and says where it is under it
slug=lambda n: re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n.lower())).strip('-')
MN='January February March April May June July August September October November December'.split()
KN=dict(back='Said to return',sun='Sunrises and gatherings',was='On this date')
KO={**KN,'old':'The old days'}
CUST={}   # an old custom's own page, at the top of its month
for c in customs.all_(): CUST.setdefault(int(c['event']['day'][5:7]),''); CUST[int(c['event']['day'][5:7])]+=customs.card(c)
out=''
for m,mn in enumerate(MN,1):
    out+=f'<section class="month" id="{mn.lower()}" data-m="{m}"><h3>{mn}</h3>{CUST.get(m,"")}<ul class="cal">'
    for _,d,l,k,i,t in sorted((e for e in CAL if e[0]==m),key=lambda e:e[1] or 0):
        if i.startswith('h:'): assert i[2:] in HN,i; u='h-'+slug(i[2:])
        else: assert i in PI,i; u='p-'+i
        out+=f'<li data-d="{d}" data-k="{k}"{" data-h" if d and k in ("back","was") and KIND.get(i)=="haunt" else ""}{f' data-f="{html.escape(_FE[m,d])}"' if _FE[m,d] else ''}><a href="index.html#{u}"><span class="cd">{html.escape(l,False)}<i>{KN[k]}</i></span><b>{html.escape(WHO[i][0],False)}</b><small>{html.escape(WHO[i][1],False)}</small><span>{html.escape(t,False)}</span></a></li>'
    out+='</ul></section>'
jump='<div id="year" hidden></div>'+customs.soon()+'<div id="ctop"></div><div class="gbar" id="cbar"><div class="fchips" id="mjump" role="group" aria-label="Month"><button type="button" data-m="0" aria-pressed="false">All year</button>'+''.join(f'<button type="button" data-m="{j}" aria-pressed="false">{x}</button>' for j,x in enumerate(MN,1))+'</div><div class="gsel"><select id="ck" aria-label="Kind of date" style="grid-column:1/-1"><option value="">Every kind of date</option>'+''.join(f'<option value="{k}">{v}</option>' for k,v in KO.items())+'</select></div></div><p class="count" id="ccount" role="status"></p>'
# The almanac took the calendar's place (James, 28 December 2026). The wheel and the list are the calendar's, and the old address passes people on
import almanac
_P={p['id']:p for p in g['places']}; almanac.data(SLUG,_P)
# The painting is asked for before the scripts have come: which of the four it'll be, from the height of the sun over the middle of the islands. Near a change of light, or when snow was on its way, it's left to js/sky.js
_EARLY='''<script>try{if(!/[?&](on|hr|wx)=/.test(location.search)&&!/snow|sleet/.test(localStorage.getItem("hi-wx")||"")){var n=new Date,d=(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate())-Date.UTC(n.getUTCFullYear(),0,1))/864e5,c=-.409*Math.cos((d+10)*.01721),h=(n.getUTCHours()+n.getUTCMinutes()/60-12.15)*.2618,a=Math.asin(Math.sin(.93)*Math.sin(c)+Math.cos(.93)*Math.cos(c)*Math.cos(h))*57.3,s=a>3?"day":a<-10?"night":a>-5&&a<-1?(h<0?"dawn":"dusk"):"";if(s)["sky","land","mid","near"].forEach(function(l){var i=new Image;if(l=="sky")i.fetchPriority="high";i.src="img/alm/"+s+"_"+l+".webp"})}}catch(e){}</script>'''
alm='<section class="alm" id="alm"><canvas id="sky" aria-hidden="true"></canvas>'+_EARLY+'<div class="al-hd"><small id="al-when">The haunted isles</small><h1 id="al-date">The almanac</h1><a id="al-mine" href="#born" aria-label="Your mark" hidden></a></div></section>'+almanac.marks()+'''<section class="view al"><div class="wrap al-top"><p id="lede">What tonight is, by the moon and by the old days of the year, and what comes back on it.</p>
<div id="al-old"></div><div id="signs" role="img" aria-label=""></div><p id="al-sky"></p>
<form id="al-town" hidden><label for="al-q">Give the almanac your town or your county, and it'll go by the light and the weather where you are.</label><input id="al-q" type="text" autocomplete="off" placeholder="A town, a village or a county"><button type="submit" class="btn">Go</button><div id="al-towns"></div><p id="al-err" role="status"></p></form><p id="al-at" hidden>The sun, the moon and the weather over <b></b> <button type="button">Change</button></p>
<p id="al-ask" hidden><a href="#born">What was the moon doing on the night you were born?</a></p>
<div class="wheel"><h2>Turn to another night</h2><div id="year" hidden></div><button type="button" class="al-all" id="al-all" hidden></button></div><div id="al-near"></div><div id="al-due"></div><div id="al-wx"></div><div id="al-mark"></div><div id="al-close"></div>
<h2 id="born">The night you were born</h2><form id="al-born"><span><label for="al-bd">What day was it?</label><input id="al-bd" type="date" min="1900-01-01" required></span><span><label for="al-bt">And what time?</label><input id="al-bt" type="time"></span><button type="submit" class="btn">Look it up</button></form><div id="al-bo" aria-live="polite"></div>'''+customs.soon().replace('loading="lazy"','loading="lazy" fetchpriority="low"')+'</div></section><p class="al-src al-credit" id="al-credit" hidden>Weather data from <a href="https://www.met.no/en">MET Norway</a>, whose forecasts cover the whole world.</p><div hidden>'+almanac.days(SLUG,_P)+'<div id="months">'+out+'</div></div>'+more(('index.html','Open the map'),('plan.html','Plan a road trip'))
page('almanac.html','almanac','Tonight\u2019s almanac'.replace('\u2019',"'"),"What tonight is in the haunted isles: the moon and its sign, the weather over you, the old days such as Beltane and Samhain, and the ghosts that come back on this date.",alm,('js/night.js','js/heavens.js','js/mark.js','js/account.js','js/sounds.js','js/sky.js','js/almanac.js','js/year.js'),'\n<link href="css/almanac.css" rel="stylesheet">\n<link rel="later" id="drawnlib" href="js/drawn.js">\n')
open('calendar.html','w',encoding='utf8').write('''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><title>The almanac | The Haunted Isles</title><meta name="robots" content="noindex"><link rel="canonical" href="https://thehauntedisles.co.uk/almanac.html"><script>location.replace("almanac.html"+location.search+location.hash)</script><meta http-equiv="refresh" content="1; url=almanac.html"></head><body><p><a href="almanac.html">The almanac</a></p></body></html>
''')
print('calendar',len(CAL))

_G=[p['g'] for p in json.load(open('data/guide.json'))['places'] if p['g'][0]]; _H=sum(g[2]==5 for g in _G)
_W=['','one','two','three','four','five','six','seven','eight','nine']; _T={2:'twenty',3:'thirty',4:'forty',5:'fifty',6:'sixty',7:'seventy',8:'eighty',9:'ninety'}
_n=_T[_H//10]+('-'+_W[_H%10] if _H%10 else '') if 20<=_H<100 else str(_H)
page('scariest.html','scariest','The scariest places',str(len(_G))+' haunted and strange places in England, Scotland, Wales and Ireland, from the ones that keep to themselves to the ones that mean you harm.','<section class="view scary"><div class="wrap"><h1>How scary is it?</h1><p class="lede">Most of them don\'t want anything from you. They go along the same passage every night, minding their own business, and you could share a house with one for years. Some of them would like the company. Some hide your keys. And there are a few that will follow you home, and '+_n+' that would hurt you if they could.</p><div id="gtop"></div><div class="gbar" id="gbar"><div id="gfaces" class="gfaces" role="group" aria-label="What it is like"></div><div class="gsel"><button type="button" class="gpick" id="gn" aria-haspopup="dialog" aria-expanded="false"></button><button type="button" class="gpick" id="gs" aria-haspopup="dialog" aria-expanded="false"></button></div><div class="gmenu" id="gm" role="dialog" hidden></div></div><div class="gsel"><input id="gq" type="search" placeholder="Search a place or who saw it" aria-label="Search"></div><p class="pcount"><span id="gcount" role="status"></span><button type="button" id="gall" hidden>Show them all</button></p><ul class="glist" id="gl"></ul></div></section>',('js/grades.js','js/gradings.js'))
open('gradings.html','w').write('<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Moved</title><meta http-equiv="refresh" content="0;url=scariest.html"><a href="scariest.html">The scariest places</a>')
