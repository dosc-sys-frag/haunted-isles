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

see='''<p class="dy-q"><a class="dbtn" href="diary.html#write"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.500h10.500a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z"/><path d="M8.500 3.500v17M14 3.500v6.500l-1.500-1.300L11 10V3.500"/></svg>Write in your ghost diary</a></p>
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
diary='''<section id="diary"><p class="dy-back"><a href="account.html">&larr; Your Haunted Isles</a></p><div class="dy-head"><div id="dybook"></div><div class="dy-do"><p id="dynone" hidden>There's nothing in your ghost diary yet. Write about something you've seen, or make notes on a road trip, and you'll find them here.</p><p class="dy-q" id="dyform"><button type="button" class="dbtn" id="dynew">Write in your ghost diary</button><a href="sightings.html">What to do if you see a ghost</a></p></div></div>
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
page('diary.html','diary','Your ghost diary','Your notes and pictures from haunted road trips, and what you have written about anything you have seen.',sec('','Your ghost diary','',diary),('js/trips.js','js/diary.js','js/account.js','js/seen.js'),extra='<meta name="robots" content="noindex">\n')


pat='''<div class="finds">
<div class="find" id="oldfloor"><div class="eyebrow">ghosts</div><h3>They're still walking on the old floor</h3>
<figure class="ex"><img loading="lazy" src="img/treasurer.webp" width="900" height="639" alt="The Treasurer's House in York, where the soldiers came out of the cellar wall" style="object-position:43% 50%"><figcaption>The Treasurer's House in York, where the soldiers came out of the cellar wall. <a href="https://commons.wikimedia.org/wiki/File:The_Treasurer%27s_House1.jpg" target="_blank" rel="noopener">Tom Pennington, CC BY-SA 2.0</a></figcaption></figure>
<p>In 1953 an apprentice in a cellar in <a href="index.html#p-treasurer">York</a> watched Roman soldiers come out of the wall, and he could only see them from the knees up. Then they came to a place where the floor had been dug away, and he saw their feet. They were on the old road underneath.</p>
<p>Colonel Windebank walks under the wall at <a href="index.html#p-deadmanswalk">Merton College</a> in Oxford, and he stops at the knees too. The path has been built up since they shot him there. At <a href="index.html#p-dolphin">the Dolphin</a> in Southampton the floor was lower when Molly was a chambermaid, and now she goes along the hall with her feet out of sight below it. At <a href="index.html#p-bramshill">Bramshill</a> it went the other way. They lowered the floor, and people have been seen going along two feet up in the air.</p></div>
<div class="find" id="dug"><div class="eyebrow">ghosts</div><h3>Then somebody dug</h3>
<figure class="ex"><img loading="lazy" src="img/pt_duntrune.webp" width="500" height="288" alt="Duntrune Castle in Argyll, where a skeleton with no hands was found under a path" style="object-position:48% 50%"><figcaption>Duntrune Castle in Argyll, where a skeleton with no hands was found under a path. <a href="https://commons.wikimedia.org/wiki/File:Duntrune_Castle_-_geograph.org.uk_-_4669295.jpg" target="_blank" rel="noopener">Robert Murray, CC BY-SA 2.0</a></figcaption></figure>
<p>For a long time they said at <a href="index.html#p-duntrune">Duntrune Castle</a> that the ghost who played the pipes had no hands. Then some stones were lifted from a path, and there was a skeleton underneath with its hands cut off.</p>
<p>At <a href="index.html#p-prestbury">Prestbury</a> a rider goes by on misty mornings with an arrow in his back, and men digging up the road there found a skeleton with an arrow between its ribs. In November 1896 the family at <a href="index.html#p-prestonmanor">Preston Manor</a> in Brighton asked their White Lady what she wanted, and she said a Christian burial. In January, workmen who had come about the drains found a woman's bones under the terrace.</p></div>
<div class="find wide" id="wanted"><div class="eyebrow">ghosts</div><h3>What the ghosts wanted</h3>
<p>Some ghosts are after something, and the stories are quite clear about what works. At <a href="index.html#p-chillingham">Chillingham</a> a child cried in the wall of the Pink Room until they opened it and buried the bones that they found there. At <a href="index.html#p-hylton">Hylton</a> the servants made the Cauld Lad a green cloak and hood, and he put them on and went. The airman at <a href="index.html#p-montrose">Montrose</a> stopped coming once his name had been cleared, and at <a href="index.html#p-burtonagnes">Burton Agnes</a> the noise stops whenever Anne Griffith's skull is brought back indoors.</p>
<div class="tally"><div><small>They gave the ghost what it wanted</small><span class="dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i></span><b>10 of 13 went quiet</b></div><div><small>They sent for a priest or a minister</small><span class="dots" aria-hidden="true"><i class="on"></i><i class="on"></i><i class="on"></i><i></i><i></i><i></i><i></i></span><b>3 of 7 went quiet</b></div></div>
<p>Sending for a priest does less well. The one at <a href="index.html#p-bedlay">Bedlay</a> was taken no notice of, the priest whom the King of Romania called in made no difference at <a href="index.html#p-bramshill">Bramshill</a>, and two exorcisms did nothing at <a href="index.html#p-cooneen">Cooneen</a>. At <a href="index.html#p-galdenoch">Galdenoch</a> the ministers were beaten one after another, until a young man called Marshall sang at the ghost all night and outlasted him.</p>
<p>It doesn't always work. The piper at <a href="index.html#p-duntrune">Duntrune</a> was given a Christian burial, and he hasn't stopped. At <a href="index.html#p-grenadier">the Grenadier</a> in London people stick money on the ceiling to pay off a dead officer's debt, and something is still wrong there every September.</p>
<p class="src">Counted from the places on <a href="index.html">the map</a>.</p></div>
<div class="find" id="green"><div class="eyebrow">ghosts</div><h3>The green ladies are all in Scotland</h3>
<figure class="ex"><img loading="lazy" src="img/dunstaffnage.webp" width="900" height="900" alt="Dunstaffnage Castle near Oban, where a green lady laughs at good news and cries at bad" style="object-position:50% 50%"><figcaption>Dunstaffnage Castle near Oban, where a green lady laughs at good news and cries at bad. <a href="https://commons.wikimedia.org/wiki/File:Dunstaffnage_Castle_-_geograph.org.uk_-_7933659.jpg" target="_blank" rel="noopener">Raibeart MacAoidh, CC BY-SA 2.0</a></figcaption></figure>
<p>There are ten of them on the map, and every one is in Scotland. Several were young women who died in a fall from a high place: Lady Fanny from her window at <a href="index.html#p-mey">Mey</a>, Marion Carruthers from the tower at <a href="index.html#p-comlongon">Comlongon</a>, Helen Gunn from the battlements at <a href="index.html#p-ackergill">Ackergill</a>.</p>
<p>The one at <a href="index.html#p-dunstaffnage">Dunstaffnage</a> may be something older. She laughs when good news is coming to the family and cries when it's bad, and a book of 1900 calls her the Ell-maid and says that she's more of a fairy than a ghost.</p>
<p class="src">J. G. Campbell, <a href="https://www.gutenberg.org/ebooks/61730">Superstitions of the Highlands and Islands of Scotland</a>.</p></div>
<div class="find" id="fleetwood"><div class="eyebrow">strange lights</div><h3>Once one person has seen it</h3>
<figure class="ex"><img loading="lazy" src="img/pt_wyre.webp" width="500" height="354" alt="Sunset over the river Wyre at Fleetwood" style="object-position:50% 40%"><figcaption>Sunset over the river Wyre at Fleetwood. <a href="https://commons.wikimedia.org/wiki/File:Sunset_over_the_Wyre_-_geograph.org.uk_-_1576975.jpg" target="_blank" rel="noopener">Alan Murray-Rust, CC BY-SA 2.0</a></figcaption></figure>
<p>At seven o'clock on the evening of 1 March 2001, four red lights came low over a house in Fleetwood without making a sound. The woman who reported them said she'd seen the same lights three weeks before. Five minutes later somebody else in the town saw five orange ones, which crossed from east to west and then went off quickly over the sea. The next night there were three red lights in a triangle, with another one beside them. A week after that there were two very bright ones, with smaller lights all round them.</p>
<p>It happens in other towns too. The Ministry of Defence kept a list of what people reported between 1997 and 2009, and the reports often come in little runs. Somebody sees something, and then there's another call from the same town that night, or a day or two later. Fifteen miles away it's an ordinary week.</p>
<p>Count it across the whole list, leaving out the people who rang twice, and a report from a town makes another from the same town much more likely for the next few days.</p>
<div class="bars"><div class="bar"><span>The same day</span><span class="tr"><i style="width:100%"></i></span><span class="v">15 times</span></div><div class="bar"><span>The next day</span><span class="tr"><i style="width:29%"></i></span><span class="v">4 times</span></div><div class="bar"><span>Two or three days on</span><span class="tr"><i style="width:19%"></i></span><span class="v">3 times</span></div><div class="bar"><span>Four to seven days on</span><span class="tr"><i style="width:11%"></i></span><span class="v">1.6 times</span></div></div>
<p class="note">How many times as many reports came from the same town as you would expect by chance.</p>
<p>In Fleetwood it may have started earlier than anybody noticed. On 20 January somebody there had watched five orange lights change places with each other, and then go slowly out to sea.</p>
<p class="src"><a href="https://www.gov.uk/government/publications/ufo-reports-in-the-uk">Ministry of Defence reports, 1997 to 2009</a>, and <a href="https://github.com/planetsig/ufo-reports">National UFO Reporting Center reports</a>.</p></div>
<div class="find" id="circles"><div class="eyebrow">strange lights</div><h3>Lights near the old stones</h3>
<figure class="ex"><img loading="lazy" src="img/nineladies.webp" width="900" height="600" alt="The Nine Ladies, a stone circle on Stanton Moor in Derbyshire" style="object-position:50% 50%"><figcaption>The Nine Ladies, a stone circle on Stanton Moor in Derbyshire. <a href="https://commons.wikimedia.org/wiki/File:Nine_Ladies_02.jpg" target="_blank" rel="noopener">PaleCloudedWhite, CC BY-SA 4.0</a></figcaption></figure>
<p>Just after midnight on 18 April 2005, somebody in Matlock saw a white light coming down out of the sky. Then there were beams of light turning round and round, shining up from the ground. Two silver things in the shape of a letter H had gone over the town one morning in 1997, and in 2000 three more were seen spinning in the air at Rowsley, a few miles up the road. On the moor above Rowsley there's a ring of stones called the <a href="index.html#p-nineladies">Nine Ladies</a>.</p>
<p>Towns that are near a stone circle send in about a quarter more of these reports than other towns of the same size. Whitby does, and so do Wells, Flint and Hathersage. It may only be that the stones are on high ground, where it gets properly dark and there's a lot of sky to look at.</p>
<p>The same sum was done in America with the old burial mounds, and there was nothing. The mounds haven't the name that stone circles have, though. People go up to the Nine Ladies half expecting something, and that may be all it is.</p>
<p class="src"><a href="https://www.gov.uk/government/publications/ufo-reports-in-the-uk">Ministry of Defence reports, 1997 to 2009</a>, and <a href="https://github.com/planetsig/ufo-reports">National UFO Reporting Center reports</a>, to 2014.</p></div>
<div class="find wide" id="saucers"><div class="eyebrow">strange lights</div><h3>Flying saucer towns</h3>
<p>Roswell in New Mexico has been known for flying saucers since 1947. Between 1998 and 2013 people there reported 20 strange things in the sky, and a town of that size would usually send in about seven. Gulf Breeze in Florida, which had its own famous photographs in 1987, sent in 42 where 11 would be usual. Sedona in Arizona sent 47 against 6.</p>
<div class="bars pairs"><div class="bar"><span>Sedona, seen</span><span class="tr"><i style="width:75%"></i></span><span class="v">47</span></div><div class="bar l"><span>usual for its size</span><span class="tr"><i style="width:10%"></i></span><span class="v">6</span></div><div class="bar"><span>Gulf Breeze, seen</span><span class="tr"><i style="width:67%"></i></span><span class="v">42</span></div><div class="bar l"><span>usual for its size</span><span class="tr"><i style="width:17%"></i></span><span class="v">11</span></div><div class="bar"><span>Roswell, seen</span><span class="tr"><i style="width:32%"></i></span><span class="v">20</span></div><div class="bar l"><span>usual for its size</span><span class="tr"><i style="width:11%"></i></span><span class="v">7</span></div><div class="bar"><span>Salem, seen</span><span class="tr"><i style="width:33%"></i></span><span class="v">21</span></div><div class="bar l"><span>usual for its size</span><span class="tr"><i style="width:98%"></i></span><span class="v">62</span></div><div class="bar"><span>Amityville, seen</span><span class="tr"><i style="width:40%"></i></span><span class="v">25</span></div><div class="bar l"><span>usual for its size</span><span class="tr"><i style="width:100%"></i></span><span class="v">63</span></div></div>
<p>A name for ghosts does nothing of the kind. Salem, which hanged its witches, sent in 21 against 62, and Amityville sent 25 against 63. It's the same in Britain, where the towns round a well-known haunted house see no more lights than anywhere else.</p>
<p>So people see what a place is known for. Or the lights came first, and the name came afterwards.</p>
<p class="src"><a href="https://github.com/planetsig/ufo-reports">National UFO Reporting Center reports</a>, 1998 to 2013, without the hoaxes and the ones that were probably lanterns or meteors. What is usual is worked out from how many people live in a town and round it. Roswell and Sedona have a great many visitors, and they aren't counted.</p></div>
<div class="find" id="leys"><div class="eyebrow">ley lines</div><h3>What Alfred Watkins saw on the map</h3>
<figure class="ex"><img loading="lazy" src="img/stmichael.webp" width="900" height="640" alt="St Michael's Mount in Cornwall in about 1900. The St Michael's Line runs through it" style="object-position:74% 50%"><figcaption>St Michael's Mount in Cornwall in about 1900. The St Michael's Line runs through it. <a href="https://commons.wikimedia.org/wiki/File:England-Saint-Michaels-Mount-1900-1.jpg" target="_blank" rel="noopener">Public domain</a></figcaption></figure>
<p>On 30 June 1921 Alfred Watkins, who had made his living from beer and photography in Hereford, was looking at a map when he saw that the old places were in rows. Hillforts, mounds, standing stones and churches ran in straight lines from one hilltop to the next. He called the lines leys and thought they were the tracks of prehistoric traders. He went out on his bicycle and in his car to check, and took photographs.</p>
<p>In the 1960s John Michell and others said that something flowed along them. Dowsers have followed the St Michael's Line from Cornwall to Norfolk and drawn two currents winding round it, one male and one female.</p>
<p>In 2010 the mathematician Matt Parker drew lines just as straight through the sites of old Woolworths shops. There are so many ancient places in Britain that a ruler will find some in a row wherever it is put down. A few lines were certainly meant, such as the row of cairns at Kilmartin and the Dorset Cursus.</p>
<p class="src"><a href="index.html">The map</a> has more than eighty lines on it. Tap any of them for the places along it.</p></div>
<div class="find" id="ruler"><div class="eyebrow">ley lines</div><h3>An experiment with a ruler</h3>
<figure class="ex"><img loading="lazy" src="img/pt_trippet.webp" width="900" height="598" alt="The Trippet Stones on Bodmin Moor, said to be girls who danced on the Sabbath" style="object-position:50% 40%"><figcaption>The Trippet Stones on Bodmin Moor, said to be girls who danced on the Sabbath. <a href="https://commons.wikimedia.org/wiki/File:Trippet_Stones_-_geograph.org.uk_-_3273960.jpg" target="_blank" rel="noopener">Sandy Gerrard, CC BY-SA 2.0</a></figcaption></figure>
<p>In 1927 Alfred Watkins wrote down how to find a ley, so that anybody could do it with a map and a ruler. Look for the old things, he said: the stones, the circles, the burial mounds. Four of them have to stand in a row. A holy well only counts at the end of the line, because that was where the old tracks were going.</p>
<p>As an experiment, we laid his rules over nearly three thousand ancient places in Britain and Ireland to see what would come up.</p>
<p><a href="index.html#l-exp-bodmin">One line</a> starts at a holy well on the edge of Bodmin Moor. It crosses the moor to the stone circle at Leskernick, then runs on to the Trippet Stones, who were girls turned to stone for dancing on the Sabbath. Twenty miles from where it began, it comes to another holy well.</p>
<p><a href="index.html#l-exp-stdavids">Another</a> starts on St Davids Head, at the tomb called Coetan Arthur. For eight miles there is nothing on it. Then it meets three more tombs, one after another, in less than three miles. After that there is nothing again for twelve miles, until a single stone at Mynydd Crwn, standing exactly on the line.</p>
<p class="src">Watkins, <a href="https://archive.org/details/leyhuntersmanual0000alfr">The Ley Hunter's Manual</a>. The places are where Historic England and Cadw have them. The Trippet Stones are in <a href="https://en.wikipedia.org/wiki/Trippet_stones">Wikipedia</a>.</p></div>
<div class="find"><div class="eyebrow">crop circles</div><h3>Down in the night, between May and August</h3>
<figure class="ex"><img loading="lazy" src="img/x_mowing.jpg" width="643" height="900" alt="The Mowing-Devil, a pamphlet of 1678" style="object-position:50% 100%"><figcaption>The Mowing-Devil, a pamphlet of 1678. <a href="https://commons.wikimedia.org/wiki/File:Diablefaucheur.jpg" target="_blank" rel="noopener">Public domain</a></figcaption></figure>
<p>The first pattern in the corn may be the one in a pamphlet of 1678, when the Devil was said to have mown a Hertfordshire field in rings. The modern ones began in the 1970s. They come when the crop is tall enough to hold a shape, and many of them are within a short drive of Avebury and Silbury Hill.</p>
<p>Of @CROPS@ reported in England between @CY0@ and @CY1@, @CROPNEAR@ were within 15 kilometres of the stones at Avebury. More than eight in ten came in June, July or August.</p>
<p>In 1991 Doug Bower and Dave Chorley said they had been making them with a plank and a rope, and showed how. Teams now make them for advertisers. The ones that nobody has claimed still draw people from all over the world to stand in a field in Wiltshire at dawn.</p>
<p class="src">Crop Circle Connector archive, as gathered by DigitalEuan. It is thin for the years from 1999 to 2009. <a href="index.html">The map</a> shows all of them when you zoom in.</p></div>
<div class="find wide"><div class="eyebrow">where they live</div><h3>Four in five are in a castle, a big house or an inn</h3>
<figure class="ex"><img loading="lazy" src="img/glamis.webp" width="900" height="600" alt="Glamis Castle in Angus, one of the haunted castles" style="object-position:52% 50%"><figcaption>Glamis Castle in Angus, one of the haunted castles. <a href="https://commons.wikimedia.org/wiki/File:Angus_-_Glamis_Castle_-_2025-09-26_01-18-20_001.JPG" target="_blank" rel="noopener">Worldfootage, CC BY-SA 4.0</a></figcaption></figure>
<p>These are the kinds of place on Wikipedia's lists of haunted Britain and Ireland. Old buildings with staff have someone there at night to see things, and someone to pass it on.</p>
<div class="bars" id="typebars"></div>
<p class="src">193 places, December 2026.</p></div>
<div class="find"><div class="eyebrow">the French files</div><h3>What the unexplained ones have in common</h3>
<p>France has had an official office for things seen in the sky since 1977. It has explained nearly 2,300 cases, and 106 have beaten it. The ones it couldn't explain were much more often a solid shape than a light, and much more often left a mark on a person, a machine or the ground. They were closer, they made a sound more often, and more of them had been seen by two or more people.</p>
<p class="src">Published files of GEIPAN, part of the French space agency.</p></div>
<div class="find"><div class="eyebrow">999</div><h3>People do ring the police</h3>
<p>Between 2019 and 2024 the police in Northern Ireland logged 81 calls that mentioned ghosts, 104 that mentioned demons and six that mentioned poltergeists. Where the notes have been published, many of the callers were ill or very frightened.</p>
<p class="src">Freedom of Information disclosures.</p></div>
<div class="find wide"><div class="eyebrow">witches and ghosts</div><h3>Scotland's haunted castles stand in witch country</h3>
<figure class="ex"><img loading="lazy" src="img/x_nbwitches.jpg" width="900" height="722" alt="The North Berwick witches before the King, from Newes from Scotland, 1591" style="object-position:50% 50%"><figcaption>The North Berwick witches before the King, from Newes from Scotland, 1591. <a href="https://commons.wikimedia.org/wiki/File:North_Berwick_witches.jpg" target="_blank" rel="noopener">Public domain</a></figcaption></figure>
<p>Between 1563 and 1736 more than 3,000 people in Scotland were accused of witchcraft, and the Survey of Scottish Witchcraft knows where nearly all of them lived. Put them on the same map as the country's castles and the haunted ones stand out.</p>
<div class="pair"><div><span class="bigfig">32</span><small>accused witches lived within 10 km of the typical haunted castle</small></div><div><span class="bigfig">6</span><small>lived within 10 km of the typical castle with no ghost</small></div></div>
<p>The accusations came in waves, in 1597, 1629, 1649 and 1661. Whole parishes turned on their neighbours and then stopped. The bars show the number accused in each ten years.</p>
<div class="bars" id="wdec"></div>
<p class="src">816 castles, 37 of them listed as haunted. More people live near some castles than others, and the link still holds when that is allowed for. Haddington's count includes people recorded only by county.</p></div>
</div>'''
page('patterns.html','patterns','Patterns','Witches and haunted castles, lights over stone circles, ley lines, crop circles and calls to the police about ghosts.',sec('','Patterns','',pat)+more(('index.html','Open the map'),('trails.html','Plan a day out')))

def _cta(x): h=x.get("href") or ''; return 'Fireside tale' if x.get('story') or h.startswith('story-') else 'See more old pictures' if h=='pictures.html' else 'See it on the map'
def _file(x): return f'<li><a href="{x.get("href") or ("story-"+x["story"]+".html" if x.get("story") else "index.html#p-"+x["place"])}"><img loading="lazy" src="img/{x["f"]}.jpg" alt="{x["alt"]}"><span class="fd">{x["when"]} &middot; {x["where"]}</span><b>{x["title"]}</b><span>{x["line"]}</span><span class="fgo">{_cta(x)}</span></a></li>'
FILES='<div class="wrap"><h2 class="ab-h">From the files</h2><ul class="files">\n'+'\n'.join(_file(x) for x in json.load(open('content/files.json',encoding='utf8')) if x.get('shelf',1))+'\n</ul>'
about='''<section class="ab ab-top"><div class="wrap ab-in">
<figure class="ab-pic"><img src="img/ab_wood.webp" alt="Wistman's Wood on Dartmoor: stunted oaks and boulders covered in moss" width="1280" height="960"><i class="mist"></i><figcaption class="cred" id="hero-cred"></figcaption></figure>
<div class="ab-t"><h1>The Haunted <em>Isles</em></h1>
<p class="by">A homage to <a href="https://openlibrary.org/works/OL2679442W" rel="noopener"><i>The Secret Country</i></a> by Janet and Colin Bord. By James Easley.</p>
<p>The Haunted Isles is a map of the stranger side of Britain and Ireland.</p>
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
page('about.html','about','About','Ghosts, strange lights and old stones in Britain and Ireland.',about)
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


from places import reels,cards,shorter   # written in for search engines; js/places.js draws the same again
_R=reels()
def reel(i,h): return f'<div class="sect listhead"><h3>{h}</h3><ol class="reel" id="{i}">{_R[i]}</ol></div>'
places='''<p class="toscary"><a href="scariest.html">See the scariest places</a></p><div id="all"><div class="tools"><label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="Search a name, a county or a ghost" autocomplete="off">
<div class="fchips" id="pk" role="group" aria-label="Kind of place"><button type="button" data-k="all" aria-pressed="true">All</button><button type="button" data-k="haunt" aria-pressed="false">Hauntings</button><button type="button" data-k="stones" aria-pressed="false">Stones</button><button type="button" data-k="strange" aria-pressed="false">Strange places</button><button type="button" data-k="fav" aria-pressed="false">Favourites</button></div>
<div class="r"><label class="vh" for="pn">Country</label><select id="pn"><option value="">Every country</option></select><label class="vh" for="ps">Sort</label><select id="ps"><option value="az">A to Z</option><option value="north">North to south</option></select></div></div>
<div id="themes">'''+reel('r-seen','The famous ones')+reel('r-dusk','Good at dusk')+reel('r-road','Haunted roads')+reel('r-stay','Stay the night')+reel('r-heard','Heard, not seen')+reel('r-water','Lakes, rivers and coast')+reel('r-sea','Mermaids and seal people')+reel('r-wells','Holy wells')+reel('r-little','Fairies')+reel('r-beasts','Big cats, dragons and black dogs')+reel('r-sky','Lights in the sky')+reel('r-sleep','Sleeping kings and knights')+reel('r-devil','The Devil')+reel('r-witch','Witches')+'''</div><h3 class="allh" id="allh">Every place</h3><p class="count" id="pcount" aria-live="polite">'''+str(len(json.load(open('data/guide.json'))['places']))+''' places</p><p class="count" id="favin" hidden><a href="account.html#in">Sign in to have them on your other devices</a></p><ul class="cards" id="cards">'''+cards()+'''</ul>
<div id="owrap" hidden><h3 style="margin-top:34px">Other old stones and places</h3><ul class="cards" id="ocards"></ul></div><div id="hwrap"><h3 style="margin-top:34px">More hauntings</h3><ul class="srcs" id="hlist">'''+shorter()+'''</ul></div></div>'''
page('places.html','places','Places','Haunted houses, stone circles and strange places across Britain and Ireland, and what people have seen there.',sec('','Places','',places),('js/rows.js','js/trips.js','js/account.js','js/featured.js','js/places.js'))
def trails():
    e=lambda x:html.escape(str(x),quote=True).replace('&#x27;',"'"); by={x['id']:x for x in json.load(open('data/guide.json'))['places']}; J=['<button type="button" data-t="" aria-pressed="true">All</button>']; O=[]
    for t in json.load(open('data/trails.json')):
        st=[by[x] for x in t['stops']]; im=by[t['lead']].get('im'); c=im and im.get('c')
        mi=sum(math.hypot((a['lat']-b['lat'])*69.1,(a['lon']-b['lon'])*69.1*math.cos(math.radians((a['lat']+b['lat'])/2))) for a,b in zip(st,st[1:])); mi*=1.3; mi=max(1,round(mi)) if mi<20 else 5*round(mi/5)
        pt=[f"{x['lat']},{x['lon']}" for x in st]; d='https://www.google.com/maps/dir/?api=1&amp;origin='+pt[0]+'&amp;destination='+pt[-1]+('&amp;waypoints='+'%7C'.join(pt[1:-1]) if len(pt)>2 else '')
        J.append(f'<button type="button" data-t="{t["id"]}" aria-pressed="false">'+e(re.sub('^Kent: the haunted ','Kent ',t['n']) if t['n'].startswith('Kent') else t['n'].split(':')[0])+'</button>')
        O.append(f'<article class="trail" id="{t["id"]}"><div class="top">'+(f'<img loading="lazy" src="img/{im["f"]}.webp" alt="{e(by[t["lead"]]["n"])}"'+f' style="object-position:{im["p"] if im["h"] > im["w"] and im.get("p") else im.get("p", "50% 50%").split()[0] + {"reculver": " 6%", "dunluce": " 22%"}.get(im["f"], " 32%")}"'+'>' if im else '')+f'<div><h3>{e(t["n"])}</h3></div></div><div class="in"><ul class="facts"><li>{e(t["how"])}</li><li>{len(st)} stops</li><li>About {mi} mile{"s" if mi>1 else ""}</li><li>Best time: {e(t["when"])}</li></ul><p>{e(t["intro"])}</p><ol class="tstops">'
          +''.join(f'<li><a href="index.html#t-{t["id"]}/p-{x["id"]}">'+(f'<img loading="lazy" src="img/{x["im"]["f"]}_t.jpg" alt="">' if x.get('im') else f'<span class="ph"><i class="glyph {x["k"]}"></i></span>')+f'<span><b>{e(x["n"])}</b><small>{e(x["tag"])}</small><small>{e(x["visit"])}</small></span></a></li>' for x in st)
          +f'</ol><p class="tip">{e(t["tip"])}</p><div class="acts"><a class="warm" href="plan.html#from={t["id"]}" data-from="{t["id"]}">Make this a road trip</a><a href="index.html#t-{t["id"]}">See it on the map</a><a href="{d}" rel="noopener">Directions</a></div>'
          +(f'<p class="cred" style="margin:12px 0 0">Top photo: <a href="{e(c["u"])}" rel="noopener">{e("Unknown author" if c["a"]=="Unknown" else c["a"])}</a>, {e(c["l"])}</p>' if c else '')+'</div></article>')
    return '<div id="ttop"></div><div class="gbar" id="tbar"><div class="fchips" id="tjump" role="group" aria-label="Trail">'+''.join(J)+'</div></div><div id="trails">'+''.join(O)+'</div>'
page('trails.html','trails','Trails','Ghost-hunting days out in Kent, Wiltshire, Edinburgh, London, Dartmoor and Cornwall, the Boyne Valley and the Antrim coast.',sec('','Trails','Edinburgh can be done on foot in an afternoon, provided you save the graveyard until it is dark. Dartmoor and Cornwall take a weekend. In Kent you can meet the girl on Blue Bell Hill and still be in Pluckley, with its twelve ghosts, in time for a drink.',trails()),('js/trips.js','js/account.js','js/trails.js'))
plan='''<section id="mine" hidden><h3 id="mineh">Your trips</h3><ul class="pl-mine" id="minelist"></ul><p class="pl-quiet"><button type="button" id="allmine" hidden></button><span id="signup"><a href="account.html#in">Sign in to have them on your other devices</a></span></p></section>
<section id="pick"><h3 id="picktitle" hidden></h3><p class="count pl-onto" id="onto"></p><p class="pl-quiet pl-swap"><button type="button" id="swap" hidden>Add to a different trip</button></p><div class="fchips" id="src" role="group" aria-label="Ways to choose"><button type="button" data-s="themes" aria-pressed="true">Interests</button><button type="button" data-s="find" aria-pressed="false">Search</button><button type="button" data-s="near" aria-pressed="false" hidden>Nearby</button><button type="button" data-s="trail" aria-pressed="false">Trails</button><button type="button" data-s="fav" aria-pressed="false">Favourites</button></div>
<label class="vh" for="pq">Search places</label><input id="pq" type="search" placeholder="A town, a county or a ghost" autocomplete="off" hidden>
<div class="pl-in" id="inside" hidden><button type="button" id="back">&larr; All interests</button><h3 id="inname"></h3></div>
<p class="count" id="addnote" aria-live="polite" hidden></p><ul class="pl-themes" id="themes"></ul><ul class="pl-add" id="add"></ul></section>
<section id="yours" hidden><h3 id="yname"></h3><p class="count" id="pcount" aria-live="polite"></p><ol class="pl-stops" id="stops"></ol>
<p class="pl-quiet"><button type="button" id="another">Add more places</button><button type="button" id="sort" hidden>Put them in the shortest order</button></p><p class="pl-new"><button type="button" class="btn" id="clear">Start another trip</button></p>
<details class="pl-det"><summary>Name, date and who's going</summary>
<div class="pl-form"><label for="pn">Name</label><input id="pn" type="text" maxlength="60" autocomplete="off"><label for="pd">Date</label><input id="pd" type="date" aria-describedby="pdh"><p class="pl-hint" id="pdh">For sunset, the moon, and any ghost due back that night.</p><label for="pw">Who's going</label><input id="pw" type="text" maxlength="60" autocomplete="off"></div></details></section>
<div class="pl-bar" id="bar" hidden><button type="button" id="barsum"></button><button type="button" class="btn go" id="see">See the trip</button></div>
<p class="cred pl-cred">The Drummer of Tedworth, from <a href="https://commons.wikimedia.org/wiki/File:Devil_and_Drum_from_Saducismus_Triumphatus.png" rel="noopener">Joseph Glanvill</a>'s Saducismus Triumphatus, 1681. The werewolf, from a German woodcut of 1722.</p>'''
TRIPCSS='<link href="css/trip.css" rel="stylesheet">\n'
page('plan.html','trips','Haunted road trips','Choose haunted houses, stones and strange places in Britain and Ireland, put them in order and send the trip to whoever is coming with you.',sec('','Haunted road trips','Pick the places you want to see, put them in order, and send the trip to whoever is coming with you.',plan),('js/rows.js','js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/plan.js'),TRIPCSS)
page('account.html','account','Your Haunted Isles','Your favourites, road trips and ghost diary on The Haunted Isles, and signing in to have them on any phone or computer.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin"></div></section>',('js/trips.js','js/diary.js','js/account.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet">\n')
page('no-more.html','','No more invitations','No more invitations from the ferryman.','<section class="ferry" id="ferry"><div class="fy-pic" aria-hidden="true"><img src="img/ferry_dark.webp" alt=""><img class="lit" src="img/ferry.webp" alt=""><canvas></canvas></div><div class="fy-in" id="fyin" data-stop="1"></div></section>',('js/account.js','js/ferry.js'),'<meta name="robots" content="noindex">\n<link href="css/ferry.css" rel="stylesheet">\n')
page('trip.html','trip','A haunted road trip','A road trip round haunted and strange places in Britain and Ireland.','<article class="trip" id="trip"></article>',('https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js','js/grades.js','js/trips.js','js/diary.js','js/account.js','js/entry.js','js/order.js','js/threads.js','js/trip.js'),'<meta name="robots" content="noindex">\n<link href="https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet">\n'+TRIPCSS)
CAL=[(e['month'],e['day'],e['label'],e['kind'],e['where'],e['link'],e['text']) for e in json.load(open('content/calendar.json'))]
import json as J,unicodedata,html
g=J.load(open('data/guide.json')); PI={p['id'] for p in g['places']}; HN={h[2] for h in g['haunts']}
slug=lambda n: re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFD',n.lower())).strip('-')
MN='January February March April May June July August September October November December'.split()
KN=dict(back='Said to return',sun='Sunrises and gatherings',was='On this date')
out=''
for m,mn in enumerate(MN,1):
    out+=f'<section class="month" id="{mn.lower()}" data-m="{m}"><h3>{mn}</h3><ul class="cal">'
    for _,d,l,k,n,i,t in sorted((e for e in CAL if e[0]==m),key=lambda e:e[1] or 0):
        if i.startswith('h:'): assert i[2:] in HN,i; u='h-'+slug(i[2:])
        else: assert i in PI,i; u='p-'+i
        out+=f'<li data-d="{d}" data-k="{k}"><a href="index.html#{u}"><span class="cd">{html.escape(l,False)}<i>{KN[k]}</i></span><b>{html.escape(n,False)}</b><span>{html.escape(t,False)}</span></a></li>'
    out+='</ul></section>'
jump='<div id="ctop"></div><div class="gbar" id="cbar"><div class="fchips" id="mjump" role="group" aria-label="Month"><button type="button" data-m="0" aria-pressed="false">All year</button>'+''.join(f'<button type="button" data-m="{j}" aria-pressed="false">{x}</button>' for j,x in enumerate(MN,1))+'</div><div class="gsel"><select id="ck" aria-label="Kind of date" style="grid-column:1/-1"><option value="">Every kind of date</option>'+''.join(f'<option value="{k}">{v}</option>' for k,v in KN.items())+'</select></div></div><p class="count" id="ccount" role="status"></p>'
page('calendar.html','calendar','Calendar','The nights they come back: ghosts, lakes, stones and strange lights through the year in Britain and Ireland.',sec('','Calendar','The nights when something is said to return, and the dates when things happened.',jump+'<div id="months">'+out+'</div>')+more(('index.html','Open the map'),('trails.html','Plan a day out')),('js/calendar.js',))
print('calendar',len(CAL))

GN={0:'Private, leave it be',1:'Easy to visit',2:'Bring a friend',3:'Be gone by dark',4:"Don't go alone",5:'Think again'}
_G=[p['g'] for p in json.load(open('data/guide.json'))['places'] if p['g'][0]]; _H=sum(g[2]==5 for g in _G)
_W=['','one','two','three','four','five','six','seven','eight','nine']; _T={2:'twenty',3:'thirty',4:'forty',5:'fifty',6:'sixty',7:'seventy',8:'eighty',9:'ninety'}
_n=_T[_H//10]+('-'+_W[_H%10] if _H%10 else '') if 20<=_H<100 else str(_H)
page('scariest.html','scariest','The scariest places',str(len(_G))+' haunted and strange places in Britain and Ireland, from the ones that keep to themselves to the ones that mean you harm.','<section class="view scary"><div class="wrap"><h1>How scary is it?</h1><p class="lede">Most of them don\'t want anything from you. They go along the same passage every night, minding their own business, and you could share a house with one for years. Some of them would like the company. Some hide your keys. And there are a few that will follow you home, and '+_n+' that would hurt you if they could.</p><div id="gtop"></div><div class="gbar" id="gbar"><div id="gfaces" class="gfaces" role="group" aria-label="What it is like"></div><div class="gsel"><button type="button" class="gpick" id="gn" aria-haspopup="dialog" aria-expanded="false"></button><button type="button" class="gpick" id="gs" aria-haspopup="dialog" aria-expanded="false"></button></div><div class="gmenu" id="gm" role="dialog" hidden></div></div><div class="gsel"><input id="gq" type="search" placeholder="Search a place or who saw it" aria-label="Search"></div><p class="pcount"><span id="gcount" role="status"></span><button type="button" id="gall" hidden>Show them all</button><small>The more candles are out, the harder the place is to visit.</small></p><ul class="glist" id="gl"></ul></div></section>',('js/grades.js','js/gradings.js'))
open('gradings.html','w').write('<!DOCTYPE html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Moved</title><meta http-equiv="refresh" content="0;url=scariest.html"><a href="scariest.html">The scariest places</a>')
