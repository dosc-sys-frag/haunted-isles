"""Writes the pages that are generated: patterns, about, places, trails, calendar, sightings, gradings. Run by build.py."""
import re,os,sys,glob
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import json,math,html
_c=json.load(open('data/crops.json')); _N=[(x[0],x[1],d[0]) for x in _c['c'] for d in x[5]]; CROPS=len(_N)
CROPNEAR=sum(math.hypot((x+1.854)*70,(y-51.4286)*111.3)<15 for x,y,_ in _N); CROPY=[int(d[-4:]) for _,_,d in _N]
TR=len(json.load(open('data/trails.json'))); NUM='Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen'.split()[TR]
from head import head as HEAD_, seen, crumbs, NOSCRIPT, SLUG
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=Spectral:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link href="css/base.css" rel="stylesheet">
<link href="css/read.css" rel="stylesheet">
'''+extra+'''</head>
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

see='''<p class="dy-q"><a class="dbtn" href="diary.html#write"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10.500a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M8.500 3.500v17M14 3.500v6.500l-1.500-1.300L11 10V3.500"/></svg>Write in the diary</a></p>
<div class="sect"><h3>Tell the ferryman</h3>
<p class="lede">If you've seen something, I'd love to hear about it. Tell me where you were, when it was and what happened, and send a picture if you took one.</p>
<p class="fm-go"><button type="button" class="btn fm">Write to the ferryman</button></p>
<p class="lede">I won't put your story on the site without asking you first. If you'd rather I left your name out, just say.</p></div>
<div class="sect" style="margin-top:10px"><h3>While it is happening</h3>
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
page('sightings.html','diary','Seen a ghost?','What to do if you see a ghost: what to look for, what to write down, what it might be and who to tell.',sec('','Seen a ghost?',"If you've seen a ghost, write down what happened while you still remember it. You can keep it in your ghost diary, or send it to the ferryman.",see)+more(('index.html','Open the map'),('pictures.html','Ghosts in pictures')),('js/diary.js',),extra='<script>if(/^#(diary|write)$/.test(location.hash))location.replace("diary.html"+(location.hash==="#write"?"#write":""))</script>\n')
diary='''<section id="diary"><p class="dy-back"><a href="account.html">&larr; Your Haunted Isles</a></p><div class="dy-head"><div id="dybook"></div><div class="dy-do"><p id="dynone" hidden>There's nothing in it yet. Write about something you've seen, or make notes on a road trip, and you'll find them here.</p><p class="dy-q" id="dyform"><button type="button" class="dbtn" id="dynew">Write in the diary</button><a href="sightings.html">What to do if you see a ghost</a></p></div></div>
<form class="dy-page dy-write" id="notes" autocomplete="off" hidden>
<h3 id="n-date"></h3>
<label for="n-what">What happened?</label><textarea id="n-what" rows="7"></textarea>
<label for="n-where">Where were you?</label><input id="n-where" type="text">
<div class="ph" id="n-pics"></div>
<label class="dy-add" id="n-add">Add a picture<input type="file" accept="image/*" multiple></label>
<details id="n-more"><summary>Add more details</summary>
<label for="n-when">What was the date and time?</label><input id="n-when" type="text">
<label for="n-who">Who else was there, and what did they notice?</label><textarea id="n-who" rows="2"></textarea>
<label for="n-like">What did you see, hear, smell or feel?</label><textarea id="n-like" rows="2"></textarea>
<label for="n-story">Had you heard any stories about the place?</label><textarea id="n-story" rows="2"></textarea></details>
<p class="dy-done"><button type="submit" class="ok">Done</button><button type="button" id="n-share">Send it to someone</button><span id="n-msg" role="status"></span></p>
</form>
<div id="dylist"></div></section>'''
page('diary.html','diary','Ghost diary','Your notes and pictures from haunted road trips, and what you have written about anything you have seen.',sec('','Ghost diary','',diary),('js/trips.js','js/diary.js','js/account.js','js/seen.js'),extra='<meta name="robots" content="noindex">\n')


# Patterns: the words are in content/patterns.html, the look in css/patterns.css, the diagrams in js/patterns.js. The dots on its two maps are worked out here
def _patmap():
    f=lambda x,y: [round((x+10.7)*math.cos(math.radians(55))*20,1),round((61-y)*20,1)]
    P={os.path.basename(g)[:-5]:json.load(open(g,encoding='utf8')) for g in sorted(glob.glob('content/places/*.json'))}
    green='ackergill balgonie comlongon dunstaffnage fyvie huntingtower mey stirling tulloch wemyss'.split()
    return json.dumps(dict(all=[f(x['lon'],x['lat']) for x in list(P.values())+json.load(open('content/ancient.json',encoding='utf8'))],green=[f(P[i]['lon'],P[i]['lat'])+[P[i]['n'],i] for i in green],crops=[f(x[0],x[1])+[len(x[5])] for x in _c['c']],av=f(-1.854,51.4286)),separators=(',',':')).replace('<','\\u003c')
page('patterns.html','patterns','Patterns','The ghosts of England, Scotland, Wales and Ireland, and what they have in common: some are waiting for somebody, some are still at work, and some of them know that you are there. Then strange lights, green ladies and crop circles.',open('content/patterns.html',encoding='utf8').read().replace('@MAPD@',_patmap())+more(('index.html','Open the map'),('trails.html','Plan a day out')),('js/coach.js','js/patterns.js',),extra='<link href="css/patterns.css" rel="stylesheet">\n')

def _cta(x): h=x.get("href") or ''; return 'Fireside tale' if x.get('story') or h.startswith('story-') else 'See more old pictures' if h=='pictures.html' else 'See it on the map'
def _file(x): return f'<li><a href="{x.get("href") or ("story-"+x["story"]+".html" if x.get("story") else "index.html#p-"+x["place"])}"><img loading="lazy" src="img/{x["f"]}.jpg" alt="{x["alt"]}"><span class="fd">{x["when"]} &middot; {x["where"]}</span><b>{x["title"]}</b><span>{x["line"]}</span><span class="fgo">{_cta(x)}</span></a></li>'
FILES='<div class="wrap"><h2 class="ab-h">From the files</h2><ul class="files">\n'+'\n'.join(_file(x) for x in json.load(open('content/files.json',encoding='utf8')) if x.get('shelf',1))+'\n</ul>'
about='''<section class="ab ab-top"><div class="wrap ab-in">
<figure class="ab-pic"><img src="img/ab_wood.webp" alt="Wistman's Wood on Dartmoor: stunted oaks and boulders covered in moss" width="1280" height="960"><i class="mist"></i><figcaption class="cred" id="hero-cred"></figcaption></figure>
<div class="ab-t"><h1>The Haunted <em>Isles</em></h1>
<p class="by">A homage to <a href="https://openlibrary.org/works/OL2679442W" rel="noopener"><i>The Secret Country</i></a> by Janet and Colin Bord. By James Easley.</p>
<p>The Haunted Isles is a map of the stranger side of these islands.</p>
<p>When I was a boy I was given a book called <i>The Secret Country</i>, by Janet and Colin Bord. It had giants and dragons in it, witches and ghosts, lights in the sky, secret passages, and stones that wouldn't stay where they'd been put, all of them somewhere in Britain. I'd pore over it, working out where they were. I grew up in Dover, where we spent our days exploring the old forts and tunnels in the hills above the town, so I knew a bit about strange otherworldly landscapes.</p>
<p>I've never quite lost the habit of looking at a hill, or a pub, or a bend in the road, and wondering what's supposed to have happened there. This site is my attempt to find out.</p>
</div></div></section>
<section class="ab">
'''+FILES+'''
<a class="ab-fire" href="stories.html"><img loading="lazy" src="img/fireside.jpg" alt=""><span><b>Fireside tales</b><i class="btn">Come and sit by the fire</i></span></a>
<div class="ab-go"><a class="btn go" href="index.html">Open the map</a><a class="btn" href="sightings.html">Seen a ghost?</a></div>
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
legal=sec('','Privacy and terms','Last changed on 24 December 2026.','''
<div class="sect"><h3>Who runs the site</h3>
<p>The Haunted Isles is run by James Easley, in Kent, England. It is free to use and carries no advertising. To get in touch about anything on this page, or anything on the site, <button type="button" class="fm">write to the ferryman</button>.</p></div>
<div class="sect"><h3>What the site knows about you</h3>
<p>Very little. You don't need an account, and the site uses no cookies, no analytics and no tracking.</p>
<p><b>Where you are.</b> If you press Near me, your phone or browser asks whether to share your location. If you agree, it is used on your own device to put the nearest places first. It is not sent to the site and it is not kept.</p>
<p><b>What is kept on your device.</b> Your browser remembers whether you turned the sound off, and that you have seen the cover on this visit. It also keeps copies of pages, pictures and sounds so that the site still works when the signal drops. All of this stays on your device, and clearing your browser's site data removes it.</p>
<p><b>Favourites, road trips and your ghost diary.</b> These are kept in your browser. If you send somebody a trip, its name, its date, its stops and who is going are all in the link, so anybody who has the link can read them. Your diary is not in it.</p>
<p><b>If you sign in.</b> The site keeps your email address, your favourites, your trips and the words in your ghost diary, so that you can have them on more than one device. Nobody else can read them through the site. Pictures you add to the diary stay on the device you added them on. You can delete your account, and everything in it, from the account page at any time.</p>
<p><b>If you send an invitation.</b> Your friend's address is used to send that one email and is not added to any list. A scrambled code made from it is kept for 90 days, to stop anybody being sent too many. If they ask for no more, that code is kept so that no more are sent. They see your name and the note you wrote, and a reply from them goes to your email address.</p>
<p><b>If you write down something you saw.</b> It goes in your ghost diary, and nobody else sees it unless you send it to them.</p>
<p><b>If you write to the ferryman.</b> Your email goes to James, and your address is used to write back to you and for nothing else. If you send a sighting or a picture, James will ask you before any of it goes on the site, and he will leave your name out if you would rather. Your email address is never shown. You can change your mind later and have it taken down. Emails are kept only for as long as they are needed, and you can ask for yours to be deleted.</p>
<p>Please only send pictures that you took yourself or have permission to share, and ask anybody who can be recognised in them first.</p></div>
<div class="sect"><h3>Other companies</h3>
<p>Like every website, this one is delivered by other services, and each of them sees the internet address of your device when it sends you something. They are GitHub, which hosts the site; Supabase, which keeps the accounts, in London; Resend, which sends the emails; Cloudflare, which looks after the site's address and passes on the emails sent to the ferryman; Google Fonts, for the lettering; jsDelivr, for the map software; and OpenFreeMap, for the map itself.</p>
<p>Some stories play a recording from Wikimedia Commons or a film from YouTube, and some pages link to other websites. Those services have their own privacy policies. The YouTube films load only when you press play.</p></div>
<div class="sect"><h3>Your rights</h3>
<p>UK data protection law gives you the right to ask what is held about you and to have it corrected or deleted. Unless you have signed in or written to the ferryman, the site holds nothing that identifies you. To ask about any of it, <button type="button" class="fm">write to the ferryman</button>. If you aren't happy with the answer, you can complain to the Information Commissioner's Office at <a href="https://ico.org.uk">ico.org.uk</a>.</p></div>
<div class="sect"><h3>Using the site</h3>
<p><b>Visiting places.</b> The visiting notes were right when they were written, and opening times, prices and access change, so check before you travel. Many of the places are on private land or are people's homes, and some are on roads, cliffs, moors and water. A place being on the map does not mean you may go there. You visit at your own risk, and nothing here is advice about safety or the law.</p>
<p><b>The stories.</b> They are told as people have told them. Care has been taken over names, dates and sources, but mistakes are possible, and nothing on the site should be relied on as a statement of fact about a living person.</p>
<p><b>Whose work it is.</b> The words, the design and the sounds are &copy; James Easley unless a credit says otherwise. The pictures, recordings and films belong to the people credited beside them and on the About page, and are used under the licences named there. You are welcome to share links to any page. Please ask before copying the words or the sounds anywhere else.</p>
<p><b>If something here is yours.</b> If a picture, a recording or a story is yours and you would like it credited differently or taken down, <button type="button" class="fm">write to the ferryman</button> and it will be put right.</p>
<p><b>Changes.</b> The site and this page may change at any time. English law applies to these terms.</p></div>''')
page('privacy.html','privacy','Privacy and terms','How The Haunted Isles treats your privacy, and the terms for using it.',legal)


from places import cards,shorter,seasonal   # written in for search engines; js/places.js draws the same again
import isles
from places import _a as _li,pic as _pic,BY as _BY
_SC='<div class="sect listhead"><div class="rowhead"><h3>The scariest</h3><a href="scariest.html">See them all</a></div><ol class="reel" id="r-scary">'+''.join(_li(p,_pic(p['im'])+f'<span class="sh"></span><span class="tx"><b>{html.escape(p["n"],quote=False)}</b><small>{html.escape(p["pl"],quote=False)}</small><small>{html.escape(p["tag"],quote=False)}</small></span>') for p in (_BY[x] for x in ('vaults','greyfriars','wistman','stiperstones','fyvie','darkentry','hellfire','knockma','chislehurst')))+'</ol></div>'
_TH=(('seen','The famous ones','epworth'),('road','Haunted roads','a75'),('stay','Stay the night','lumley'),('heard','Heard, not seen','ethie'),('little','Fairies','knockma'),('witch','Witches','northberwick'),('devil','The Devil','devilsbridge'),('beasts','Big cats, dragons and black dogs','lochness'),('water','Lakes, rivers and coast','whitby'),('sea','Mermaids and seal people','suleskerry'),('sky','Lights in the sky','dechmont'),('sleep','Sleeping kings and knights','stiperstones'),('wells','Holy wells','doonwell'),('dusk','Good at dusk','wayland'))   # its row in js/rows.js, its name, and the place whose picture is on the tile
_IDS={i:[x for x in json.loads(l) if x in _BY] for i,l in re.findall(r'"#r-(\w+)": (\[.*?\])',open('js/rows.js',encoding='utf8').read())}; assert set(_IDS)=={t[0] for t in _TH}, 'a row in js/rows.js has no tile on Places'
_TILES='<div class="sect listhead"><h3>By theme</h3><ul class="tiles">'+''.join(f'<li><a href="places.html#t-{i}">{_pic(_BY[im]["im"])}<span class="sh"></span><span class="tx"><b>{n}</b><small>{len(_IDS[i])} places</small></span></a></li>' for i,n,im in _TH)+'</ul></div>'
_LISTS=''.join(f'<section class="tl" id="s-{i}" data-n="{n}" hidden><ul class="cards" id="r-{i}">{cards([_BY[x] for x in _IDS[i]])}</ul></section>' for i,n,_ in _TH)
_N=len(_BY)
places='''<div id="all"><div class="pf" id="pf"><div class="pf-row"><label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="Name, county or ghost" autocomplete="off"><button type="button" id="pfb" aria-expanded="false" aria-controls="pfp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><span>Filter</span></button></div>
<div id="pfp" class="pf-p" hidden><div class="fchips" id="pk" role="group" aria-label="Kind of place"><button type="button" data-k="all" aria-pressed="true">All</button><button type="button" data-k="haunt" aria-pressed="false">Hauntings</button><button type="button" data-k="folk" aria-pressed="false">Folklore</button><button type="button" data-k="stones" aria-pressed="false">Stones</button><button type="button" data-k="strange" aria-pressed="false">Strange places</button><button type="button" data-k="fav" aria-pressed="false">Favourites</button></div>
<div class="r"><label><span>Country</span><select id="pn"><option value="">Every country</option></select></label><label><span>Order</span><select id="ps"><option value="az">A to Z</option><option value="north">North to south</option></select></label></div></div></div>
<p class="pback" id="pback" hidden><a href="places.html">&larr; Places</a></p><div id="cohit" hidden></div>
<div id="themes">'''+seasonal()+_SC+isles.html()+_TILES+f'''<p class="p-all"><a class="btn go" href="places.html#every">See all {_N} places</a></p></div>'''+_LISTS+f'''<div id="plist" hidden><p class="count" id="pcount" aria-live="polite">{_N} places</p><p class="count" id="favin" hidden><a href="account.html#in">Sign in to have them on your other devices</a></p><ul class="cards" id="cards">'''+cards()+'''</ul>
<div id="owrap" hidden><h3 style="margin-top:34px">Other old stones and places</h3><ul class="cards" id="ocards"></ul></div><div id="hwrap"><h3 style="margin-top:34px">More hauntings</h3><ul class="srcs" id="hlist">'''+shorter()+'''</ul></div></div></div><noscript><style>#plist,.tl{display:block!important}</style></noscript>'''
page('places.html','places','Places','Haunted houses, stone circles and strange places across England, Scotland, Wales and Ireland, and what people have seen there.',sec('','Places','',places),('js/rows.js','js/trips.js','js/account.js','js/featured.js','js/places.js'))
# the page for an address that isn't there. The live site shows it by itself, and draft/worker.js does the same. It can be asked for from any depth, so everything on it starts from the top
_plain=sec('','There\'s no page here','The link may be an old one, or a letter may be wrong.','<p class="onward"><a href="index.html">Go to the map</a> <a href="places.html">See every place</a></p>').replace('class="view"','class="view plain"',1)
_gef='''<div class="gef" id="gef"><canvas id="gc" tabindex="0" role="button" aria-label="Something behind the wall"></canvas><div class="g-head" id="ghead" aria-live="polite"><h1 id="gh" tabindex="-1">There's no page here</h1><p id="gp"></p><div class="g-end" id="gend" hidden><a class="btn" href="index.html">Go to the map</a><a class="t" href="places/gef-the-talking-mongoose/" data-p="dalby">Who was that?</a><button class="t" id="gagain" type="button">Do it again</button></div></div><p id="gsay" aria-live="polite"></p></div>'''
page('404.html','','Page not found','There is no page at this address.',_plain+_gef,('js/gef.js',),'<link href="css/gef.css" rel="stylesheet">\n<script>document.documentElement.classList.add("gef-on","hunt")</script>\n')
_s=open('404.html',encoding='utf8').read(); _s=re.sub(r'<link rel="canonical"[^>]*>\n','',_s).replace('<meta charset="utf-8">','<meta charset="utf-8">\n<base href="/">\n<meta name="robots" content="noindex">',1); open('404.html','w',encoding='utf8').write(_s)
def trails():
    e=lambda x:html.escape(str(x),quote=True).replace('&#x27;',"'"); by={x['id']:x for x in json.load(open('data/guide.json'))['places']}; J=['<button type="button" data-t="" aria-pressed="true">All</button>']; O=[]
    for t in json.load(open('data/trails.json')):
        st=[by[x] for x in t['stops']]; im=by[t['lead']].get('im'); c=im and im.get('c')
        mi=sum(math.hypot((a['lat']-b['lat'])*69.1,(a['lon']-b['lon'])*69.1*math.cos(math.radians((a['lat']+b['lat'])/2))) for a,b in zip(st,st[1:])); mi*=1.3; mi=max(1,round(mi)) if mi<20 else 5*round(mi/5)
        pt=[f"{x['lat']},{x['lon']}" for x in st]; d='https://www.google.com/maps/dir/?api=1&amp;origin='+pt[0]+'&amp;destination='+pt[-1]+('&amp;waypoints='+'%7C'.join(pt[1:-1]) if len(pt)>2 else '')
        J.append(f'<button type="button" data-t="{t["id"]}" aria-pressed="false">'+e(re.sub('^Kent: the haunted ','Kent ',t['n']) if t['n'].startswith('Kent') else t['n'].split(':')[0])+'</button>')
        O.append(f'<article class="trail" id="{t["id"]}"><div class="top">'+(f'<img loading="lazy" src="img/{im["f"]}.webp" alt="{e(im.get("a") or by[t["lead"]]["n"])}"'+f' style="object-position:{im["p"] if im["h"] > im["w"] and im.get("p") else im.get("p", "50% 50%").split()[0] + {"reculver": " 6%", "dunluce": " 22%"}.get(im["f"], " 32%")}"'+'>' if im else '')+f'<div><h3>{e(t["n"])}</h3></div></div><div class="in"><ul class="facts"><li>{e(t["how"])}</li><li>{len(st)} stops</li><li>About {mi} mile{"s" if mi>1 else ""}</li><li>Best time: {e(t["when"])}</li></ul><p>{e(t["intro"])}</p><ol class="tstops">'
          +''.join(f'<li><a href="index.html#t-{t["id"]}/p-{x["id"]}">'+(f'<img loading="lazy" src="img/{x["im"]["f"]}_t.jpg" alt="">' if x.get('im') else f'<span class="ph"><i class="glyph {x["k"]}"></i></span>')+f'<span><b>{e(x["n"])}</b><small>{e(x["tag"])}</small><small>{e(x["visit"])}</small></span></a></li>' for x in st)
          +f'</ol><p class="tip">{e(t["tip"])}</p><div class="acts"><a class="warm" href="plan.html#from={t["id"]}" data-from="{t["id"]}">Make this a road trip</a><a href="index.html#t-{t["id"]}">See it on the map</a><a href="{d}" rel="noopener">Directions</a></div>'
          +(f'<p class="cred" style="margin:12px 0 0">Top photo: <a href="{e(c["u"])}" rel="noopener">{e("Unknown author" if c["a"]=="Unknown" else c["a"])}</a>, {e(c["l"])}</p>' if c else '')+'</div></article>')
    return '<div id="ttop"></div><div class="gbar" id="tbar"><div class="fchips" id="tjump" role="group" aria-label="Trail">'+''.join(J)+'</div></div><div id="trails">'+''.join(O)+'</div>'
page('trails.html','trails','Trails','Ghost-hunting days out in Kent, Wiltshire, Edinburgh, London, Dartmoor and Cornwall, the Boyne Valley and the Antrim coast.',sec('','Trails','Edinburgh can be done on foot in an afternoon, provided you save the graveyard until it is dark. Dartmoor and Cornwall take a weekend. In Kent you can meet the girl on Blue Bell Hill and still be in Pluckley, with its twelve ghosts, in time for a drink.',trails()),('js/trips.js','js/account.js','js/trails.js'))
plan='''<section id="mine" hidden><h3 id="mineh">Road trips</h3><ul class="pl-mine" id="minelist"></ul><p class="pl-quiet"><button type="button" id="allmine" hidden></button><span id="signup"><a href="account.html#in">Sign in to have them on your other devices</a></span></p></section>
<section id="pick"><h3 id="picktitle" hidden></h3><p class="count pl-onto" id="onto"></p><p class="pl-quiet pl-swap"><button type="button" id="swap" hidden>Add to a different trip</button></p><div class="fchips" id="src" role="group" aria-label="Ways to choose"><button type="button" data-s="themes" aria-pressed="true">Interests</button><button type="button" data-s="find" aria-pressed="false">Search</button><button type="button" data-s="near" aria-pressed="false" hidden>Nearby</button><button type="button" data-s="trail" aria-pressed="false">Trails</button><button type="button" data-s="fav" aria-pressed="false">Favourites</button></div>
<label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="A town, a county or a ghost" autocomplete="off" hidden>
<div class="pl-in" id="inside" hidden><button type="button" id="back">&larr; All interests</button><h3 id="inname"></h3></div>
<p class="count" id="addnote" aria-live="polite" hidden></p><ul class="pl-themes" id="themes"></ul><ul class="pl-add" id="add"></ul></section>
<section id="yours" hidden><h3 id="yname"></h3><p class="count" id="pcount" aria-live="polite"></p><p class="pl-quiet"><button type="button" id="sort" hidden>Put them in the shortest order</button></p><ol class="pl-stops" id="stops"></ol>
<p class="pl-quiet"><button type="button" id="another">Add more places</button></p><p class="pl-new"><button type="button" class="btn" id="clear">Start another trip</button></p>
<details class="pl-det"><summary>Name, date and who's going</summary>
<div class="pl-form"><label for="pn">Name</label><input id="pn" type="text" maxlength="60" autocomplete="off"><label for="pd">Date</label><input id="pd" type="date" aria-describedby="pdh"><p class="pl-hint" id="pdh">For sunset, the moon, and any ghost due back that night.</p><label for="pw">Who's going</label><input id="pw" type="text" maxlength="60" autocomplete="off"></div></details></section>
<div class="pl-bar" id="bar" hidden><button type="button" id="barsum"></button><button type="button" class="btn go" id="see">See the trip</button></div>
<p class="cred pl-cred">The Drummer of Tedworth, from <a href="https://commons.wikimedia.org/wiki/File:Devil_and_Drum_from_Saducismus_Triumphatus.png" rel="noopener">Joseph Glanvill</a>'s Saducismus Triumphatus, 1681. The werewolf, from a German woodcut of 1722.</p>'''
TRIPCSS='<link href="css/trip.css" rel="stylesheet">\n'
page('plan.html','trips','Haunted road trips','Choose haunted houses, stones and strange places in England, Scotland, Wales and Ireland, put them in order and send the trip to whoever is coming with you.',sec('','Haunted road trips','Pick the places you want to see, put them in order, and send the trip to whoever is coming with you.',plan),('js/rows.js','js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/plan.js'),TRIPCSS)
page('account.html','account','Your Haunted Isles','Your favourites, road trips and ghost diary on The Haunted Isles, and signing in to have them on any phone or computer.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin"></div></section>',('js/trips.js','js/diary.js','js/account.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet">\n')
page('no-more.html','','No more invitations','No more invitations from the ferryman.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin" data-stop="1"></div></section>',('js/account.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet">\n')
page('trip.html','trip','A haunted road trip','A road trip round haunted and strange places in England, Scotland, Wales and Ireland.','<article class="trip" id="trip"></article>',('https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js','js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/threads.js','js/trip.js'),'<meta name="robots" content="noindex">\n<link href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet">\n'+TRIPCSS)
import feasts
_C=json.load(open('content/calendar.json')); CAL=[(e['month'],e['day'],e['label'],e['kind'],e['link'],e['text']) for e in _C]
_FE={}   # what each night is called in the middle of the wheel: tools/feasts.py
for e in _C: _FE.setdefault((e['month'],e['day']),[]).append(e)
_FE={k:feasts.wheel(v) for k,v in _FE.items()}
import json as J,unicodedata,html
g=J.load(open('data/guide.json')); PI={p['id'] for p in g['places']}; HN={h[2] for h in g['haunts']}; WHO={**{'h:'+h[2]:(h[2],h[7]) for h in g['haunts']},**{p['id']:(p['n'],p['pl']) for p in g['places']}}   # every card is headed with the place's own name, and says where it is under it
slug=lambda n: re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n.lower())).strip('-')
MN='January February March April May June July August September October November December'.split()
KN=dict(back='Said to return',sun='Sunrises and gatherings',was='On this date')
import customs
CUST={}   # an old custom's own page, at the top of its month
for c in customs.all_(): CUST.setdefault(int(c['event']['day'][5:7]),''); CUST[int(c['event']['day'][5:7])]+=customs.card(c)
out=''
for m,mn in enumerate(MN,1):
    out+=f'<section class="month" id="{mn.lower()}" data-m="{m}"><h3>{mn}</h3>{CUST.get(m,"")}<ul class="cal">'
    for _,d,l,k,i,t in sorted((e for e in CAL if e[0]==m),key=lambda e:e[1] or 0):
        if i.startswith('h:'): assert i[2:] in HN,i; u='h-'+slug(i[2:])
        else: assert i in PI,i; u='p-'+i
        out+=f'<li data-d="{d}" data-k="{k}"{f' data-f="{html.escape(_FE[m,d])}"' if _FE[m,d] else ''}><a href="index.html#{u}"><span class="cd">{html.escape(l,False)}<i>{KN[k]}</i></span><b>{html.escape(WHO[i][0],False)}</b><small>{html.escape(WHO[i][1],False)}</small><span>{html.escape(t,False)}</span></a></li>'
    out+='</ul></section>'
jump='<div id="year" hidden></div><div id="ctop"></div><div class="gbar" id="cbar"><div class="fchips" id="mjump" role="group" aria-label="Month"><button type="button" data-m="0" aria-pressed="false">All year</button>'+''.join(f'<button type="button" data-m="{j}" aria-pressed="false">{x}</button>' for j,x in enumerate(MN,1))+'</div><div class="gsel"><select id="ck" aria-label="Kind of date" style="grid-column:1/-1"><option value="">Every kind of date</option>'+''.join(f'<option value="{k}">{v}</option>' for k,v in KN.items())+'</select></div></div><p class="count" id="ccount" role="status"></p>'
page('calendar.html','calendar','Calendar','The nights they come back: ghosts, lakes, stones and strange lights through the year in England, Scotland, Wales and Ireland.',sec('','Calendar','The nights when something is said to return, and the dates when things happened.',jump+'<div id="months">'+out+'</div>')+more(('index.html','Open the map'),('trails.html','Plan a day out')),('js/drawn.js','js/night.js','js/year.js','js/calendar.js'))
print('calendar',len(CAL))

_G=[p['g'] for p in json.load(open('data/guide.json'))['places'] if p['g'][0]]; _H=sum(g[2]==5 for g in _G)
_W=['','one','two','three','four','five','six','seven','eight','nine']; _T={2:'twenty',3:'thirty',4:'forty',5:'fifty',6:'sixty',7:'seventy',8:'eighty',9:'ninety'}
_n=_T[_H//10]+('-'+_W[_H%10] if _H%10 else '') if 20<=_H<100 else str(_H)
page('scariest.html','scariest','The scariest places',str(len(_G))+' haunted and strange places in England, Scotland, Wales and Ireland, from the ones that keep to themselves to the ones that mean you harm.','<section class="view scary"><div class="wrap"><h1>How scary is it?</h1><p class="lede">Most of them don\'t want anything from you. They go along the same passage every night, minding their own business, and you could share a house with one for years. Some of them would like the company. Some hide your keys. And there are a few that will follow you home, and '+_n+' that would hurt you if they could.</p><div id="gtop"></div><div class="gbar" id="gbar"><div id="gfaces" class="gfaces" role="group" aria-label="What it is like"></div><div class="gsel"><button type="button" class="gpick" id="gn" aria-haspopup="dialog" aria-expanded="false"></button><button type="button" class="gpick" id="gs" aria-haspopup="dialog" aria-expanded="false"></button></div><div class="gmenu" id="gm" role="dialog" hidden></div></div><div class="gsel"><input id="gq" type="search" placeholder="Search a place or who saw it" aria-label="Search"></div><p class="pcount"><span id="gcount" role="status"></span><button type="button" id="gall" hidden>Show them all</button></p><ul class="glist" id="gl"></ul></div></section>',('js/grades.js','js/gradings.js'))
open('gradings.html','w').write('<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Moved</title><meta http-equiv="refresh" content="0;url=scariest.html"><a href="scariest.html">The scariest places</a>')
