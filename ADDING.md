# Adding to the map

Everything the site shows is built from `content/`. Change it there, never in `data/guide.json` or the generated pages.

    python3 tools/add.py inbox/DRAFT.json              check it, add it, rebuild, check everything
    python3 tools/add.py inbox/DRAFT.json --dry        the same, and change nothing
    python3 tools/add.py inbox/DRAFT.json --photo x.jpg
    python3 tools/check.py                             check the whole site
    python3 tools/build.py                             rebuild after a change by hand

If any check fails, nothing is changed.

The live site is https://thehauntedisles.co.uk. Where the project stands, and what comes next, is on the project page `claude/START-HERE-haunted-isles.md`.

## Anything new comes in this way

This is the one flow for all of it, whichever chat is doing the work: a place, a short haunting, an old stone, a ley or road and its story, a told story, a Patterns piece, a theme, a calendar date, a picture. Changing the words or the picture of something that's already here counts too. (James, 25 December 2026: "a centralised source".)

1. **Find it and write it.** If a source or a picture library refuses, don't stop: go down the lists under "When a source says no", and start every sitting with `python3 tools/picture.py wanted`, which fetches the pictures that couldn't be had last time. Nothing below applies while it's being written. The skill `haunted-isles-write` has the method, and no check here is to be kept in mind while drafting.
2. **Put it in `content/`.** `tools/add.py` for places, short hauntings, crop circles and dates. By hand for the rest: `ancient.json`, `lines.json`, `stories/`, `themes.json`, and Patterns in `tools/pages.py`.
3. **Run `python3 tools/ready.py ID`.** One command, four parts:
   - builds and checks the whole site
   - says which leys and old roads it stands on, and reminds you of the joins made by hand (the table below)
   - opens its pictures on a phone and on a computer everywhere they are used (the map panel, its own page, a trip, the Places list, the themes, Patterns, tales) and stops on anything cut in the wrong place, squashed, blurred, missing or with a pale strip down one side. It also makes one sheet of all of them. **Open the sheet and look.** Then `--looked`. If a head or a tower is lost, change its numbers in `content/focus.json`, run `tools/focus.py NAME`, and do it again
   - prints the piece in the order a visitor meets it, with four questions
4. **A place's story is written and read the way `tools/readers/README.md` says at the top** (27 December, 20:30): two decisions, a new writer, one reader who reacts, the line under the title tried by itself, the facts last. **For everything else, the two readers, then your own reading.** Two people who have never seen it read it, one after the other: `tools/readers/README.md`. This goes for every kind of thing, a county's opening as well as a haunting. The second one reads after the last change of all. Then read it once yourself, as somebody who knows nothing about it, and answer the questions. Then `--read "what you found"`. See "Reading it afterwards".
5. **For search engines, once the words are finished and not before.** A title and description in `content/search.json` for a full place, a line in `content/alt.json` saying what is in its main picture, and its address in `content/slugs.json` looked at before it's live, because it can't change afterwards. See "Pages for search engines" and "What is in a picture". `check.py` stops without the first two.
6. **Its county.** If the county has a page, the place is on it already: take the still of its map again with `tools/still.py`, and put the place in a group by hand if that county has them. If this is the fifth place in a county, the county is ready for a page of its own. `check.py --brief` names any that are. See "Starting a county".
7. **Push to `draft`.** James looks. It goes live only when he says so, and only what he said. See "Putting something live", below: `draft` holds places that aren't ready.

### The four kinds of place

James, 27 December 2026: "A god or a dragon isn't the same as a haunting, even if it returns." So the question is what it is, and not whether it comes back. In a place's file it's `k`, and `check.py` refuses anything else.

| | `k` | What goes in it |
| --- | --- | --- |
| **Hauntings** | `haunt` | The dead, and whatever else haunts a place: ghosts, phantom armies and coaches, black dogs, noisy spirits in a house. Nobody has to be named as having seen it |
| **Folklore** | `folk` | Giants, dragons, fairies and brownies, mermaids, water-horses, hags, the Devil, gods, saints and heroes such as Arthur. And what people did about them: charms, cures, curses, witches and wise men, holy wells, omens, old customs |
| **Strange places** | `strange` | What nobody can explain and nobody tells as an old tale: lights in the sky, big cats, prints in the snow, people who vanished, odd things that are on record |
| **Stones and tombs** | `stones` | Stone circles, standing stones, barrows and forts, whatever is told about them |

- **Where two fit, go by what the piece is mostly about.** Herne was a dead keeper once, but people mean the horned hunter, so he's folklore. A house where the Devil came to play cards and a girl has walked ever since is a haunting.
- **A county with no hauntings doesn't get one by calling something else a haunting.** Look for the ones that are missing.
- Folklore is only graded if something is said to be met there, the same as everything else.
- The map, its key, Places, the county pages and every count come from this one word. Nothing is listed by hand. The stills of the county maps are the one thing to take again (`tools/still.py`).

### Putting something live

**Don't push `draft` to `main` while `draft` holds anything that James hasn't passed.** Since 27 December 2026 it holds about 400 places that he is going through county by county, and all of them would go. `claude/BRIEF-next-chat.md` says what is waiting.

"Push it live" means the thing being talked about. To send only that:

1. `git worktree add -b live ../live origin/main`, and work there. It is the live site as it stands.
2. Bring over only that change: the words, the pictures, the calendar entries, the scripts and the styles it needs. Never the built pages. Where a script on `draft` relies on something that isn't live, leave that part out. `js/drawn.js` on `main` has only the drawings of places that are live, so add only the ones that are needed.
3. `python3 tools/build.py`, then `python3 tools/check.py --brief`. Look at the number of places it gives: it should have gone up by what you added and nothing else.
4. Look at it on a phone's width, then `git push origin HEAD:main`, and look at the live site.
5. Join `main` back into `draft` with `git merge -s ours origin/main`, so that the next one starts clean, and push `draft`. That keeps `draft` as it is, so everything put live has to be on `draft` first.

When everything on `draft` has been passed, `git push origin draft:main` does the lot.

### If it has a date of its own

James, 26 December 2026: "If there's a date attributed to it, then we obviously need to create the right icons for it, place it on the calendar, and highlight the dates within the actual text in the same way." This goes for anything new, and for an old entry when a date is found for it.

A date of its own is a night when something is said to come back, a sunrise or a gathering, or the day the thing happened. A date that is only passing (when a book came out, when a house was sold) isn't one. All of it is about one place, so a short haunting or an old stone that turns out to have a night is worth writing up as a full place first.

1. **On the calendar.** Add it to `calendar` in the draft, or with a draft of type `calendar`. `kind` is `back` if it is said to return, `sun` for a sunrise or a gathering, `was` if it only happened then. Use `was` for a real person's death, even if they are said to walk. `day` is 0 when there is only a month or the day moves, like Easter: it goes in the list, and not on the wheel or the map. **How to write the label is below, under "What each night is called".**
2. **A drawing.** In `js/drawn.js`, in `D`, under the place's id. **Look at the photograph of the place first, and draw that.** Arthur's Stone was drawn as a slab on three legs, and James said that it "looks really odd and unrecognisable". It shows the thing the story is about, in detail and lit from inside like the others, never a plain symbol: he found flat icons "too crude". Everything in it comes from the entry. It stands on y = 0 with its middle at x = 0, and moves a little. **Draw it for the wheel's moon.** The real moon hangs behind it, up to the right, and the wheel makes the drawing smaller until the moon has its own patch of sky. So:
   - No moon in the drawing, not even a small one in a window or a pale disc in a day sky. If the story needs a sun, a star or a light in the sky, put it on the left or low down.
   - Put the tallest thing on the left or in the middle, and keep the top right open and low. Then the drawing is shown large. A tall, square one that fills its top right corner, like the radar at Luce Bay, comes out about a quarter smaller.
   - Where it suits the place, let bare branches, tree tops or birds reach up to the top right with no sky painted behind them, and add the id to `OPEN` at the end of `js/drawn.js`. They cross the face of the moon, as at Carhampton, and it looks like one picture. James likes those best.
   - Look at it on the wheel, on its night, before it's finished. `ready.py` makes that picture.

   **The colours are one palette, Candlelight** (James, 28 December 2026: they looked "like a children's colouring book"; "let's go candlelight"): browns, old cream, gold and a dark red. `tone` in `js/drawn.js` changes every colour as it is drawn, so nothing has to be matched by hand. What you do have to get right is light and dark: two things side by side need to differ in how light they are, and not only in colour, because a red and a green of the same strength both come out brown. Don't go round `tone`, and don't use a picture file in a drawing. The lights on the wheel's rim, the moon and the map's own colours are not part of it: James loves the lights as they are. On the map the icon has a pale gold edge and an orange glow so that it stands out.

   Then say in `TILE` which part makes the small icon, and check that it can be told apart at 20 wide. Every place has its own, because the same picture two nights running "looks odd". `scene` and `ground` at the top of `D` make the sky and the earth. **The small icon has to be filled right to its foot,** with nothing jammed against an edge: `python3 tools/icons.py` puts them all on one sheet and names any with a dark strip.
3. **The date in the words.** The site lights it wherever the story says it ("19 May", "New Year's Eve", "the first of May"). It glows on that night only. On every other day it is ordinary words, with nothing to tap and no count of the nights left: James, 26 December 2026, "if somebody has to wait, you know, most of a year to get there, it just doesn't make sense". If the story only says "every year on that day", put the date in where it belongs. A new way of saying a date goes in `ALSO` or `ORD` in `js/night.js`.

#### What each night is called

James, 27 December 2026, on finding Halloween written five ways: "I prefer the old words, and I prefer the names of the festivals... So always make sure that we include those if those are the right terms." The names are in `tools/feasts.py`, and `check.py` refuses a label that doesn't follow these.

- **The name of the night, a comma, and the date.** "Halloween, 31 October". If it happened once, the year goes last: "Halloween, 31 October 1590".
- **Use the old name where the place or the story does,** with the everyday one in brackets: "Samhain (Halloween), 31 October", "Beltane (May Day), 1 May", "Childermas (Holy Innocents' Day), 28 December". Samhain, Beltane, Lughnasa and Imbolc are for Ireland and the Gaelic parts of Scotland. Calan Mai and Hen Galan are for Wales. England has May Day and Halloween.
- **The sun's days** are "Winter solstice, about 21 December", because the day moves by one or two.
- **A village's own night** keeps its own name: "Deadman's Day, 20 November", "St Obert's Eve, 10 December".
- **If the name would be wrong for that year or place,** leave it out and put `"plain": 1` in the entry. Nobody in Blairgowrie said Boxing Day in 1730.
- **"Old" means the old calendar,** and nothing older than that. In 1752 eleven days were taken out, and people who wouldn't change went on keeping Christmas on 5 January. Don't call it pagan.
- A date with no feast is only the date: "27 December 1981".

The heading on the card is the place's own name, with where it is underneath, both taken from the place. `where` in the entry isn't shown. "Said to return", "Sunrises and gatherings" or "On this date" always shows. The middle of the wheel takes its name from the same list.

**What goes where.** An exact day puts it on the wheel, on the map on its night, and in the list, and it must have a drawing. A month, or a day that moves, puts it in the list only. The wheel shows two drawings side by side. On a night with three or more they go slowly past, two at a time (`parade` in `js/year.js`). On the ring each place is a light, and they stand one beyond another, so the height of a spike says how much is on that night. James likes that, so keep it. The moon stays in one place and goes through its phases as the wheel turns, stopping on the real one for the night (`wane` in `js/year.js`). It is always the same size, up to the right, and always behind the drawing. The wheel makes each drawing as big as it can be while leaving the moon its patch of sky (`fit` in `js/year.js`), so nothing has to be done by hand. Keep the tallest thing in a new drawing to the left or the middle, with the sky open at the top right, and it will be shown larger. If it has bare branches or birds there and no sky painted behind them, add its id to `OPEN` at the end of `js/drawn.js`, and they will cross the face of the moon.

The site does the rest from those three: the icon on the map on its night, the place on the wheel with that night's moon, the icon on its card, "Tonight" or "On this day in 1913" at the top of the entry, and the date glowing in the story. Nothing is listed by hand anywhere else.

`tools/ready.py ID` stops if any of the three is missing, asks about a date in the words that isn't on the calendar, and makes one picture of the wheel, the map and the words as they'll be on the night. To try any night on any page, end the address in `?on=12-31`, and `?on=off` to stop. Every place with a day has its drawing since 27 December 2026. `content/undrawn.json` now only holds six older places that don't say their date in their words (`words`). Never add to it.

`python3 tools/ready.py` with nothing after it lists whatever is new or changed and not finished, in any chat's work. `check.py` gives the number. It should be nought before anything goes live. The record is `content/ready.json`: it holds a mark of the words and pictures, so a later change opens that piece again by itself.

A new kind of content needs three lines in `everything()` in `tools/ready.py`: its words in the order they're met, its pictures, and the page it opens on. A new page that shows places' pictures goes in `LISTS` there.

### Reading it afterwards

James, 25 December 2026, on the Coining House: the line at the top named Susanne, the middle named her, and the piece ended on the name as if it were news. "Any kind of mystery that was being built throughout is no longer delivered in the payoff because it's been mentioned so many times." And: "every time I impose rules on you, it creates really crappy results."

So this is a reading, not a rule. It asks what the reader was waiting to find out and when they were told. Nothing is counted and nothing fails by itself. Some of the best ones give the ending away in the first line, or say a thing twice on purpose, and those are left alone. Where something was spoiled, take out a few words or move them. The Coining House needed one name taken out of two places. Never rewrite a piece to satisfy the check, and never carry the questions back into the drafting.

The lines at the top were often written after the piece, by summing it up, and that's how they come to give it away. Look there first, then at a last paragraph that explains where the story came from after the story has finished.

### Changing a piece that is already finished

On 25 December 2026 every entry was read afresh. 63 were changed because they gave themselves away or fizzled out, and most of the damage was done by the mending: 24 no longer made sense from one part to the next, about 25 had been squeezed, and 28 new top lines were awkward. None of this is to be kept in mind while writing. It is for a piece that is finished and is being changed.

- **A fault is a reason to look, not an order to fix.** If the change reads worse than the fault did, the piece stays as it was. The counts and warnings from `check.py` are the same.
- Change as little as possible, and leave alone what works.
- If a sentence moves, read the ones on either side of where it was and where it went. "He", "it" and "there" must still point to the right thing.
- Never fold two facts into one sentence to make them fit. Give each its own room, or move one to `visit`.
- Put it beside the version before (`git show HEAD:content/places/ID.json`) and see what was lost or squeezed.
- Read the whole piece again, not just the part that changed.
- Any detail that is added is checked against a source.

**The line at the top** is written last, once the story works. It has to make sense to somebody who hasn't read the story. "Its master was a long way off" didn't: James called it "so awkward and almost nonsensical". Don't pull a small detail out of the middle to avoid giving the ending away. It can give something away if that is what makes you want to read it ("They put her in a bottle under the bridge, and one summer the river dried up"). It doesn't repeat the first sentence of the story. If there is an old line, put the two side by side and keep the old one unless the new one is clearly better.

**Last of all, single words.** "Is not" becomes "isn't" where a person would say it that way. Quotations and old phrases are left alone. The line at the top doesn't mix past and present ("Drivers hit a girl who is not there").

## What is joined to what

| When a place is added | What changes | How |
| --- | --- | --- |
| Map marker, list, search | One more | Built |
| Heat map | One more point, unless it is `stones` | Built |
| Nearby places | Worked out again for every place | Built |
| Temper, place, last seen, seen by | Shown from its `grade` | Built |
| Places page | One more card | Built |
| Calendar, its wheel, the icon on the map and the date lit in the story | Needs a `calendar` entry, a drawing in `js/drawn.js` and the date in the words: see "If it has a date of its own" | Built from those |
| Beyond the veil: its light, its card, its ley lines and the shapes of Secret geometry | It reads the same `data/` files as the map, so whatever changes there changes here (James, 28 December 2026) | Built |
| Beyond the veil: what the ghost looks like, and anything seen in the sky | A haunting needs a line in `content/ghosts.json`, and `check.py` stops without it. A strange thing in the sky needs one in `OF` in `js/veil-sky.js`. A wartime station in its own story can go in `RADIO` in `js/veil.js` | By hand |
| Leys, sun lines, old roads and corpse roads | Every place, short haunting and old stone is measured against every line. A line lists what stands on it, and the place says which lines it is on. `add.py` says which | Built, `tools/lines.py` |
| Themes | `add.py` says which local ones pass within 25 km. The ones that are all over the country are a matter of what the place is about, so read down the list | By hand, `places` in `content/themes.json` |
| The scariest row on the Places page | | By hand, the list beside `_SC` in `tools/pages.py`. Only temper 5, and the darkest pictures first |
| The county's page, its count and its lights, on the page and on the map at the top of Places | One more | Built. The still of the map is by hand, `tools/still.py` |
| What Google shows, and what is in the picture | | By hand, `content/search.json` and `content/alt.json`. `check.py` stops without them |
| Picture and credit | `--photo`, with `credit` in the draft if it is known | Built |
| A shorter haunting at the same spot | `add.py` warns, and it should come out | By hand, `content/haunts.json` |
| Crop circle totals on Patterns and About | Counted from `data/crops.json` | Built |

These do not change when a place is added, because they rest on fixed outside records: haunted castles and accused witches, repeat reports, lights near stone circles, the French files, the police calls. If one of those records is updated, run the comparison again before changing the words.

## When a source says no

James, 25 December 2026: "if one thing stops, try another thing... think around it and cascade it... make sure it doesn't stop, that it carries on, and that by the end of it, if we need to treat a few things individually, that's fine." So a refusal, a paywall or an empty search is never the end of a job. Go down the list, keep the rest of the batch moving, and come back to what is left at the end.

**How to behave when something refuses**

1. If it gives a time to wait, wait that long once. If it refuses again, leave it and take the next step down straight away.
2. Try the same thing another way before giving up on it: a different address for the same file, a page instead of its API, WebFetch or the browser instead of the shell.
3. Carry on with everything that does not need it. Never stop a batch for one source.
4. At the end, go back up the list once for whatever is still missing.
5. Tell James what is left, one line each, with what was tried. Write the same in `looked`.

**For a picture, in this order**

1. An old engraving or photograph from a book out of copyright: Project Gutenberg and the Internet Archive (`content/etchings.json`). In a county history the plate is a page with almost no words on it, next to the pages about the place: count the words on each page in `_djvu.xml`, and fetch it with `/page/n104.jpg` on the end of the book's download address.
2. Geograph, **only through its API and with a key.** Its rules (https://www.geograph.org.uk/help/api) forbid programs reading its pages, and it turns them away. `tools/picture.py near` and `take` used to do that and were switched off on 26 December 2026. James can ask for a free key at https://www.geograph.org.uk/get-api-key.php; the key must never go in this repository. Many of the same photographs are on Wikimedia Commons, which can be used.
3. **Hugging Face, every time, for every place** (James, 26 December: "don't forget hugging face", and 28 December: "always include that in the options for pics"). A place hasn't been looked for until this has been searched, and searched for **what happens in the story** as well as for the name: "man and woman riding on a horse, skeletons" found the picture for the road to Navan when the name of the road found nothing. The same goes for the Wellcome Collection (`https://api.wellcomecollection.org/catalogue/v2/works?query=`) and the National Library of Ireland's old photographs on Flickr Commons. A picture that isn't of the place says so in its caption. `python3 tools/hf.py search "Hadleigh Castle Essex engraving"` searches twelve million out-of-copyright prints and photographs (PD12M) and answers at once, and `get` fetches one. Look here before Wikimedia, most of whose old prints are in it. The descriptions are made by a machine and are often wrong about where a place is, so trust only a name that is printed on the picture, or trace it to its book. `bl` searches the British Library's million book pictures.
4. Wikimedia Commons: its search, or the file named in the place's Wikipedia article (open the article with `?action=raw` on its address and look for `File:` or `image =`). Ask slowly: it refuses in bursts.
5. Other open collections: Openverse and Flickr (Creative Commons only; both want a registered key for more than a few requests), Europeana, the National Library of Scotland, the People's Collection Wales, Hugging Face's public domain sets.
6. If the only good picture belongs to somebody: link to it with "See the photograph". Never copy it.
7. **Not a row of woodcuts.** James, 28 December, on Meath's hauntings: "all are using our house style". Look at a county's row of cards before showing it to him. If most of the first pictures are ours, go back up this list, put a found picture first, and swipe to the woodcut after it.
8. For a place with an entry of its own, **a woodcut drawn for it** (James, 26 December: "I like them enough for you to make this part of a skill"). Only once everything above has been tried, and tried again at the end of the batch, or when the only photograph is a dull one. How to is under "A woodcut of a place's own". For a short old stone or a short haunting, the woodcut of its kind. For a ley or a road, nothing: a hundred lines with the same drawing is worse than none, and the pictures of the places on it do the work.

**Pictures that are still wanted** are kept in `content/wanted.json`, each with the ways to try for it. Wikimedia refuses in bursts and lets up after an hour or so, so nothing is asked of it in bulk: `python3 tools/picture.py wanted` tries each once, twenty seconds apart, stops asking Wikimedia the moment it refuses and leaves the rest for next time. Add to the list whenever a picture can't be had.

Look at every picture before it goes in. A dull one of an empty field is worse than the woodcut (Marden Henge, 25 December).

**For the words, in this order**

1. The oldest account that can be opened: Project Gutenberg, the Internet Archive (add `_djvu.txt`), the county journal, CELT for Irish texts, duchas.ie.
2. The same book somewhere else: HathiTrust, Google Books, Wikisource, the National Library of Scotland. Some sites refuse the shell and open in WebFetch or the browser.
3. A later writer who quotes it at length. Say that it is a retelling.
4. Wikipedia, to find what to look for and for its references. Never the only source of a full entry.
5. The official record: Historic England, Canmore, Coflein, the Irish monuments service.
6. If there is still nothing worth telling, it stays short, or stays off. A short haunting asks readers to write to the ferryman. Nothing is padded and nothing is made up.

What happened on 25 December, for the pattern: Wikimedia refused everything for an hour, so eight pictures came from Geograph by map square instead; Margary's book was members only, so the roads were written from Codrington (1903) on the Internet Archive; the Wikipedia API refused, and the same pages opened with `?action=raw`.

## Leys and old roads

`content/site.json` holds each line as it is drawn (`leys`). `content/lines.json` holds everything else about a line, by its id, and every part is optional:

- `story`: its own paragraphs, shown under the note. Who found or built it, what is told about it, what has been met on it. Written from its sources like everything else. A line with nothing worth saying has none, and shows only its note.
- `more`: further sources, as `["name", "link"]`, listed after the first one.
- `im`: a picture, the same shape as a place's (`f`, `w`, `h`, `c` with `a`, `l`, `u`). A photograph of the road or of something on the line, or an old print. A line with no picture shows none.
- `off`: ids of places the sums put on the line that are not truly on it.

What stands on a line is never written by hand. `tools/lines.py` works it out each time the site is built: within 250 m of a ley, sun line or built line; within 500 m of a Roman road's surveyed course (`content/courses.json`, made by `tools/course.py` from the Itiner-e atlas of Roman roads, CC BY 4.0); within 800 m of a trackway or a road of Tara as drawn; within 200 m of a corpse road. So a new place, short haunting or old stone joins its line by itself, and `add.py` says so.

**Every ley, old road and shape is checked against the real places before it goes in** (James, 30 December 2026, 21:26: it "needs to be a rule for any ley or road or, you know, any of those kind of geometric pieces"). After adding one, or moving a point on one, run `python3 tools/anchors.py ID --why "whose line it is, why it starts and ends where it does, and the source"` (`g-` and the id for a shape). It asks the open map where each named point really is, and keeps the answer in `content/anchors.json`. `check.py` stops when:

- a point is new or has moved and hasn't been looked up, or is more than half a kilometre from the real place. Move it, or run it again with `--say "NAME" "why ours is right, and the source"`. A grid reference from Historic England or a county's record settles most of them
- nobody has written down why it starts and ends where it does
- a place on a ley is more than 650 metres off the straight line, a named place isn't at its own light, or one name is in two spots
- two leys start together and end near each other, and `apart` doesn't say why

**Read the writer's own list of places first.** On 30 December this found eleven points in the wrong spot. Watkins wrote "Breinton Camp" and "Dinedor Cross", and we had the villages. High Cross was four miles out. Put right, the lines were straighter: Harry Bell's went from 510 metres off to 20. **When a light belongs with a shape and isn't on it,** put it in the shape's `beside`, not in `on`. The 123 points marked `old` are from before the rule, and the open map can't settle them: look one up when you touch its line.

**A ley and a side of a shape that nearly match have to match, or say why not** (James, 30 December 2026, on the bluestone line, which started at Pentre Ifan while the Stonehenge Triangle's side started at Carn Menyn, four miles off: "are we out on the places themselves that anchor it?"). `sides()` in `tools/check.py` stops the build when they share one end and finish near each other but not together, or when one named place is in two spots. If two really are different, put the reason in the ley's `apart`. **Before choosing where a line starts, think what we'd say to somebody who wrote in to ask** (20:27: "a good response, balanced response, historically aligned as well, or technically aligned"): whose line it is, the place they themselves named, and what is known now, said in the entry if it's different.

**Every line is drawn through its own places,** one after another, on the map, in the light and on the county pages (James, 28 December 2026: "they really should be locked into the places they're supposed to go to"). So `ll` has a point for each name in `m`, in order from one end to the other, and where one of them is a place on our map it uses that place's own `lon` and `lat`.

## Hollow ways

A layer of their own on the map since 29 December 2026 (James: "could we have a hollow ways layer on the map? It could explain what they are first"). Choosing it opens the list, with what a hollow way is at the top. `content/holloways.json` has each one: `id`, `n`, `pl`, `ll` (its real route, along the ground), `tag`, `text`, `visit`, `src`, and `who` for the people seen on it through the veil. A picture is optional: `im`, the same shape as a place's, with `alt` saying what's in it, `c` for who took it, and `x` for others to swipe to, each with a caption. The credit shows by itself. `riverhollow` is left as it is, with no credit and no caption, and `check.py` stops if one is added. Run `python3 tools/focus.py` after adding one, and look at the square crop. **Somebody has to have recorded that it's sunk,** or the survey has to show it: two lanes with good ghosts, at Buxted and Uplyme, were left out on 29 December 2026 because neither is. **Only ones with a name or a story and a source go in,** and never what the veil finds for itself. A link to one is `index.html#w-shuteslane`.

**How to find more** (29 December 2026, when James asked for Dover and Maidstone, then Kent, then the rest of the country). `tools/hollows/scan.py NAME W S E N` measures every lane and path in a box and lists the ones that sit below the ground on both sides. Run it in a folder outside the repository, because it keeps the maps it fetches. Railway cuttings, forts and quarries come up as well, so nothing goes in from this alone. **In places the survey it uses has no detail,** and a deep lane there doesn't show. `tools/hollows/sharp.py LIST.json OUT.png` draws the government's one-metre survey for a few lanes at a time, England only, and settles it. Ask for a few and wait between them: the bigger service refuses everybody who asks for much. Then the county's heritage record: Kent's list of hollow ways is at https://heritage.kent.gov.uk/ThesaurusTerm/70267, and most of those are buried and can't be walked. `content/hollow-queue.csv` has the lanes in Kent that measured deepest and haven't been looked into. **One that's only finds and dates isn't enough:** two were held back for it (`inbox/held/holloways-kent.json`).

**A lane goes in only if its own name says that it's sunk** (Hollow, Holloway, Hole Lane) or steep (Shute), or it has a source or a story. **No metres in the words.** `tools/hollows/words.py`, run after `entries.py`, says how deep one is in a way that anybody can picture, and what its name means. James, 29 December 2026, 22:44, on the measured ones: "I feel like we've invented something based on The laser scan", and 22:59: "Take the 39 off". The Dark Lanes, gallows, droves, Roman roads and the rest are in `inbox/held/hollow-lanes-39.json`, and each can come back when there's a source or a story. This replaces "a telling name" below. **Six that had a story lost it the same night,** because it was thin or it happened somewhere else: the White Horse Stone, Old Holden Lane, Newton Hollows, Dinah's Hollow and Brockhill are under "More hollow ways" with `s: 1` in `content/holloways.json`, each with a source of its own. Ffordd Bwgan has no source but the scan, so it's in `inbox/held/`.

**The ones measured in one go** (James, 29 December 2026, 13:10: "I want this done en masse now"). `content/hollow-lanes.json` has lanes with a telling name (Hollow, Holloway, Shute, Dark Lane, Hangman's Lane) that the survey shows to be sunk, and no story. Their ids start with `m-` and they have `s: 1`. They're under "More hollow ways" in the list (James, 29 December 2026, 23:00), on the map with the others, and out of "Around here" so that they don't crowd the stories. `tools/hollows/` has the steps, run from a folder outside the repository: `names.py` asks the open map for every road with such a name, `measure.py` measures them, `keep.py` sifts, and `entries.py` writes them. **Every one was looked at on the one-metre survey** and about forty were thrown out: bridges over motorways, natural valleys, and an old railway at Walsingham called Pilgrims Way. Nothing is said that wasn't measured, except about the word in the name. When one gets a story, write it in `content/holloways.json` with an id of its own and take it out of here. **Wales and Scotland** have surveys of their own, read straight from the governments' files by `measure_wales_scotland.py` (it finds the right one by the grid square, and run `scotkeys.py` first, which lists the Scottish files). The names were asked for in Welsh and Scots as well: bwgan, tywyll, porthmyn, loan, loaning. Parts of the Highlands haven't been flown. Ireland hasn't been looked at.

**The words** (James, 29 December 2026, on three of them: "The whole thing's odd in the way that all of these are worded"). Each one is about one thing. If two facts belong together, say why in the words ("The Romans didn't bury people inside their towns"), and leave out any that don't. What we couldn't find out is a note for us and never goes in the entry, least of all at the end. If a lane has nothing to tell, it stays a measured one. **Nobody is named unless a stranger would know who they are, or the words say it** ("Mark Nemglan used to play in the Grundle": "This just sounds mental. Who is he?"). If the name adds nothing, say "boys who played down there".

**Pictures for them** (29 December 2026, "Pictures and credits next"). Read the village's own category page on Wikimedia Commons and open the page of each likely file, which says who took it and where they stood: compare that with the lane on our map, because names are used loosely. The deep gorge that everybody calls Hell Lane is on the Shute's Lane side of Quarry Cross. Commons gives out small previews (`thumb.wikimedia.org`, 960 or 500 wide) when it refuses the originals, and refusing means a wait of ten minutes. A picture of something beside the lane has a caption that says so. Looked for and not found: Old Charlton Road, Thornton Lane (only blue sky and pylons), Brockhill, Dark Lane, Folly Wood, Old Holden Lane, Holloway at Bath, Dinah's Hollow, Ffordd Bwgan. Geograph has pictures of some of them, and that needs James's key.

- **In the veil,** three are shown at most (`pick()` in `js/veil-lanes.js`): these first, wherever they're within 3 km, and then the nearest of what the survey found, and never more than one that no path goes along now.
- **The people on them** (James: "a bit boring showing exactly the same type each time"): drovers with sheep, a funeral, soldiers, somebody with a lantern, pilgrims, only footsteps, or walkers. `PARTY` in `js/veil.js` draws them, and `WHO` in `js/veil-lanes.js` has what's said. No two near each other are the same. What's said is true of old lanes in general. Never say that anybody has seen them on this one.
- **This repository can be read by anyone,** and so can this file, on the site itself. Nothing private about anybody goes in it, or in the message on a commit.

## Secret geometry

The shapes that people have seen in the land, as a layer on the map with its own button beside Old roads (James, 28 December 2026). Live since 28 December, 12:36. What comes next, the hidden star included, is in `claude/BRIEF-ferryman-star.md`. `content/shapes.json` holds them, `tools/shapes.py` works out what stands on each, `js/shapes.js` draws them and writes the card, and `css/shapes.css` is its look. `js/app.js` and `js/light.js` only hand it the map, the tray and the canvas.

- **Every shape has an address,** `index.html#g-choirs`, and so has every light on it, `#g-choirs/stonehenge`. The ids are `choirs`, `serpent`, `zodiac`, `hawksmoor`, `heath`, `hearts`, `glasgow`, `dartmoor`, `lughnasa`, `hebden`, `carningli` and `nuthampstead`. Don't change them once they're live.
- **A straight line is a ley line and never goes here** (James, 28 December 2026: having the Belinus Line in both "feels weird because it's doubling up"). It goes in `content/site.json`, and only shapes come here: a `ring`, a `poly` (a triangle, with `lines` for anything else drawn) or a `path` (a curve that doesn't close, or an oval, as at Hebden Bridge).
- **From far out they're faint while everything is on** (James, 28 December), and come up on zooming in, or straight away when the button is tapped, like the coloured lights. **The icon for tonight only shows while its own kind of place does,** so it isn't there with the shapes alone.
- **The lines are light and never drawn** (James, 28 December: "a bit too vector", "a little bit more softer in places"). `line()` in `js/shapes.js` lays mist along each one and a thread that comes and goes, and nothing on the layer has a hard edge.
- **No names are written on the map.** The card says what everything is (James, same day). From far out a shape that's too small to see is a little ring of light, and it can be tapped.
- **Places on the shape:** `on` names the places that the shape is made of. Every full place within `near` miles is added by itself under "Places nearby", so a new place joins in without being told.
- **A point with no entry of its own** has an id that starts with `x-`, a few words in `x` that make sense read alone, and the id of the nearest story in `near`. When it gets an entry, take the `x-` id off the point and put the place's id in `on`.
- **Say whose idea it was.** Never that the land made it, and never that it's proved.
- **The card has the same three heights as every other** (James, 30 December 2026, 21:26): low, with its name, who saw it and the arrows; up, with its line and "Read about it" clear of the raised button; and full. `lowly()` in `js/shapes.js`.
- **The way back:** a place opened from a shape has the shape's name at the top, and that and the phone's own Back both return to the same light.
- **The ferryman's star isn't on the layer** until somebody has found it. See the next section.

## The hidden land

`hidden-land.html` is the way in to every subject that isn't one place: ley lines, fairies, lost lands, lights in the sky and whatever comes next (James, 29 December 2026: "I want to be able to add content types like ufos and other things. Fairies. Myths. Etc etc"). **Test site only so far.** It's in the menu, straight after Your Haunted Isles (James, 29 December: "Yes to the hidden land menu"). **`js/nav.js` and `tools/head.py` mustn't go live before the page does,** or every page on the live site has a link to nothing: until then take `hidden-land.html` out of both when they're put live.

- **A new subject is one more entry under `on`** in `content/hidden-land.json`: its name, one line that makes sense read alone, a picture (the name of one in `img/` that has a small copy, `_t.jpg`) and where it goes. Then `python3 tools/build.py`. Until it has a guide of its own it goes to a theme, a tale or something on the map.
- **There are four levels,** by where a thing is found: in the sky, on the land, under the hill, below the sea. A new level needs a picture in `PLACE`, in `js/hidden.js`.
- **The pictures behind it** are `img/hl_*.webp`: old engravings and photographs darkened to one night, like the drowned tale's. James asked for "the bigger images in the background" and less movement than a tale: no sound, nothing to press or hold.
- **Modern ideas are told as folklore,** in full, with no line afterwards about archaeologists (James: "it's all brilliant part of the modern day mythos").
- **The ferryman's star and his tale are never mentioned on it.**

## The ferryman's star

A hidden hunt (James, 28 December 2026, 13:15: "absolutely loving the Ferryman style and everything around it"). `js/coins.js` and `css/coins.css` have all of it but the drawing, which is `five()` in `js/shapes.js`.

- **Never move or delete `knucker`, `brigidwell`, `scarborough`, `shovell` or `carabrownie`.** They're the five points. `check.py` stops if one goes. If the words of one change, make sure that its clue in `js/coins.js` still leads there: the site's search has to find it by something in the clue.
- **It's a secret.** Nothing about it goes in a list, a count, a search result, the sitemap, a share picture or an email. It's the ninth shape only for somebody who has turned the coin over.
- **Where the coin lies:** in the space after the last word of a paragraph, whichever has the most room, never the first. It's the same on a place's own page and in the map's panel. James likes how hidden it is, so leave its size and its place alone.
- **Nothing about it is sudden** (James: "a bit harsh", and "a little bit more natural and organic in the way that it does things"). It glints slowly, as if by candlelight, it comes up out of the dark, and it never cuts to black. The back of the coin is the same drawing as the map (4.15 to a degree, round 4.7 west and 53.55 north), so it grows until its isles lie over the real ones and opens from the middle. If `img/coin-back.webp` is drawn again, keep those numbers.
- **The coins are kept with the favourites,** as `coinknucker` and so on, and `coinstar` when it has been turned over, so that they follow an account with no change to the database. `Trips.favIds()` leaves them out. A place's own page doesn't load `js/account.js`, so `carry()` in `js/coins.js` fetches it when somebody signed in picks one up, or the coin would wait on that phone until they opened another page. `tools/try-coins.py` tries all of it on two devices with a made-up account: run it after any change to the coins, the favourites or the account.
- **The button under the star** opens his tale (below).

**The tale it opens** (James, 28 December 2026: "definitely build it the way that you suggested"). `story-aberdyfi.html`, "The bells of Aberdyfi". Live since 28 December 2026, 23:09 ("Push it all live").

- **The man in the poem is the ferryman** (James, 29 December 2026: his secret has to have something to do with him). The end is made up, by us, and the poem isn't: the last six beats (`b9` to `b14`) say that he was Gwyddno, the king of the drowned land, and that he took the pole from the old ferryman. **His name is said once, and after that he's the king.** The lantern lights when he takes the pole (`lit`), he goes out over the sea (`row`), the sea comes up over the lit town (`fill`), it comes back up to him in the boat, sitting still over the place (`over`), and the lights of the town, deep under him, go out one by one until his is the only one (`dark`). The boat is drawn in `js/scene-aberdyfi.js`. **The water, the change from the lantern to the sea, and the lights going out are at their own pace**, and **any change to them is tried at a steady reading scroll, about 115 pixels a second with no stopping**, because a slow fade that waits for a slow fade can lose the king altogether (it did, 30 December) (`pace`), however fast somebody scrolls, and the king goes a little way across from left to right, and fades as the next words come up (`away`). Every gap is the same size. The gaps are in `css/story.css`, under `.secret .beat`.
- **It's a secret as well.** The words are in `content/hidden/aberdyfi.json`, and `hidden()` in `tools/stories.py` writes the page. It isn't in `content/stories/`, so it has no door on the Tales page and none on the other tales, and it isn't in search, the sitemap or any count. It has no share picture, and search engines are asked to leave it alone. The star's button opens it (`to` and `go` in `star()`, `js/coins.js`), and the way back is to the star.
- **The scenery and its own sounds** are in `js/scene-aberdyfi.js`, which only that page loads: `Scenes.deep`, and `Scenes.sounds` for the bells (`toll`), the well and the crying (`weep`). `js/story.js` looks in `Scenes.sounds` first, so another tale can have sounds of its own the same way. There's a low moan over the crying, no two the same shape, and it's never a wail. The bells are rung once. **No bubbles or drips in the well** (James, 28 December, 22:41: "almost childish and comical"): it's a weight of water heaving in stone. At the last line the sea comes up into the man's room and stays there.
- **Holding the door:** the button lies over the door that's drawn, and the scene follows it (`s.hx`, `s.hy`, `s.held`). The water sinks while it's held and comes up when it's let go.
- **The pictures** are `img/ab_*.webp`: old paintings darkened to one night. The page of the poem is the real one, in the Black Book of Carmarthen.

## What About loads

James, 28 December 2026: it "loads really slowly when you first go there". It fetched all of the map's data to fill the list of who took the pictures, which is folded away, and pictures several times bigger than they're drawn. The list is fetched when somebody opens it now (`js/read.js`). The top picture is `img/ab_wood_s.webp`, and each card in "From the files" has a small copy, `img/NAME_f.jpg`, which `tools/pages.py` makes by itself the first time. If a picture on a card is changed, delete its `_f.jpg` and build again.

## The places, and what a page fetches

`data/guide.json` holds everything about every place. **Only the tools read it, and the list of credits on About.** It was over 400 KB before anything could be drawn, and would have doubled with the rest of the counties (29 December 2026). `split()` in `tools/build.py` makes what the pages read, and `js/pics.js` puts it back together:

- **`Guide()`** gives the light list, `data/list.json`: names, positions, kinds, top lines, gradings and the card's picture. Every place in it has `lite` until the rest has come.
- **`await More(p)`** puts the rest of a place on to it (`data/more/<id>.json`): story, visiting note, sources, nearby, credits. Do this before showing anything from it. `Entry.open` and the map do it by themselves.
- **`Later()`** is the second wave (James, 29 December, 13:36): every story (`data/words.json`), then the rest of every place (`data/rest.json`), in the background once the map, Places or Trips is up. After that any place opens at once, with or without a signal. One that's opened before then is fetched by itself, ahead of the rest.
- **`Words(G)`** puts the stories on to the places, for a search.
- **A new field on a place** goes in the list by itself. If it's long and only shows when the place is open, put it in `LONG` in `split()`.
- `check.py` stops if a script fetches the big file.

## How the map loads

James, 29 December 2026, 15:03. It was black for nine seconds on a slow phone. Now:

1. **A picture of the lit isles first** (`img/isles.webp`, and `img/isles_w.webp` for a computer, about 30 and 40 KB). It's laid exactly where the live map will be, on any size of screen, by the sum in `index.html`, and goes when the map is all there or somebody touches it. If where the map opens is changed (`fitBounds()` in `js/app.js`), change that sum as well.
2. **Then the lights and the map,** and then the stones, crop circles and shapes.
3. **Tonight's drawings last** (`js/drawn.js`), and only on a night that has one. The page names the file in `#drawnlib` and `js/night.js` fetches it.
4. **Names are only fetched when they can be seen,** and the list's pictures when the list is opened.

**Take the picture again when a county goes live, or the colours change:** serve the site and run `python3 tools/still.py http://localhost:8140/ isles`. `main` has fewer places, so it needs one of its own: never copy the one on `draft`.

**When the places haven't come after twelve seconds, the map says so** and offers "Try again" (`lost()` in `js/app.js`; 30 December 2026), because the picture of the isles makes it look ready. The message goes by itself if they arrive. Where a browser can't draw a map, `TripMap()` gives back null and the page leaves the empty box out.

## A trip with no signal

James, 29 December 2026, 10:50: "Yes it should". `js/keep.js` puts one line on a saved trip, on a phone: "Keep this trip for when there's no signal (about 3 MB)". Where the phone says it's on wifi it doesn't ask. An iPhone never says.

- **What's kept for each stop:** the skyline and the ground within about 150 metres (0.5 to 1 MB), its page, its story and its pictures. Once for the whole trip: the pages and scripts that the trip and Second sight need.
- **The ground is in a store of its own,** `hi-trip-1`, which `piece()` in `js/veil-ground.js` looks in. If the sum in `corner()` there changes, change `ground()` in `js/keep.js` as well.
- **It's looked for each time the trip is opened,** because a phone can throw it away. If a stop is added, only that one is fetched. When a trip is deleted its ground goes, unless another trip needs it.
- **If Second sight or a trip needs a new file to open,** add it to `common()` in `js/keep.js`, unless the page asks for it with a `?v=` on it, when it's found by itself. Then try it with the phone in flight mode.

## The lettering

The four sets of lettering are our own files, in `fonts/`, since 29 December 2026. They used to come from Google, so a page waited on two other companies' computers before its words looked right. They're named at the top of `css/base.css` (La Belle Aurore, which is only on the Almanac, at the top of `css/almanac.css`). Never link to Google Fonts: `check.py` stops if a page does.

- Spectral and IM Fell English are on every page, so `tools/head.py` asks for them at once. `index.html` and `pictures.html` have the same two lines by hand. `veil.html` doesn't have them, on purpose: they made its Start button half a second later on a slow phone. The rest are fetched when a page has words in them.
- A file with "more" in its name holds rare letters, and is only fetched by a page that has one.
- The version is in the file's name. If a file changes, give it a new name, because phones keep them (`sw.js`).
- A new weight or a new face is another 20 to 50 KB on every page that uses it. Try to do without.

## How heavy a page can be

`tools/heavy.py` has a limit for each kind of page: how big it is, and how much script and style it fetches. `check.py` stops when one is over, and says which. `python3 tools/heavy.py` shows them all. It also stops a picture of more than 800 KB, or a small copy for a card of more than 65. When something is over, look first for what can wait until the page is on the screen. Raise a limit only when it's worth the wait, and tell James what it costs.

## How a trip loads

29 December 2026. A trip was blank for four seconds on a slow phone, and its route wasn't drawn for twelve. Now its name and how many stops, which are in the address, are there straight away. Its places, its nights and its stops are asked for together. Then the map's own software, which is bigger than all the rest. The route is drawn as soon as the map has a shape, and the land comes in under it. Names on every map are in our own letters only, and no icon sheet is fetched (`ground()` in `js/tripmap.js`, `Ground()` in `js/light.js`).

**On Trips, what somebody presses before the page is ready is kept, and done when it is** (the small script inside `#own` in `tools/pages.py`, and the last line of `js/plan.js`). Before that, pressing Start in the first five seconds loaded the page again and lost their town. Do the same for any other form that waits for a script.

## How the almanac loads

29 December 2026. It was black for six seconds on a slow phone, because everything waited for the wheel's drawings. Now:

1. **The date and what tonight is,** as soon as the scripts are in.
2. **The bare sky with its stars** (about 10 KB), fading up. Its foot is dark, because the painting underneath the hills was never meant to be seen.
3. **The land melts in over it** when all three layers are here (`only()` and `build()` in `js/sky.js`). The stars stay where they are.
4. **The wheel's drawings last** (`js/drawn.js`, named in `#drawnlib`), once the land is up or as soon as the wheel is on the screen. Until then the wheel has its lights, its moon and its words, and it turns. The drawings rise into it.

## The galleries on Pictures

`pictures.html` is edited by hand, except for its two galleries, which `galleries()` in `tools/build.py` writes into the page (29 December 2026). They used to be filled in by a script, so everything below them jumped down. Add a picture where it always went, `gal` in `content/site.json` or `content/oldprints.json`, with its width and height, and build. It makes a `.webp` at full size if there isn't one. Never fill in part of a page with a script when it can be written at the build.

## What's fetched ahead

James, 29 December 2026, 13:49: "if someone is on the same page as a likely link out to another section then could that section start loading in the background?" It's all in `js/pics.js`, and it goes in this order:

1. **The page that's open,** with its second wave (`Later()`).
2. **The big card on the screen:** any `a.tale`, for a Fireside tale or an old custom. Its page, its scripts, its first picture and, if sound is on, its sound. **A new card that leads to a section of the site should be an `a.tale`,** and gets this by itself. Don't put more than one or two on a page.
3. **The one page that's most likely next,** six seconds after everything has gone quiet. It's the map, unless the page says otherwise (`js/nav.js`).
4. **Whatever a finger or a mouse is on goes ahead of all of it,** for any link inside the site. A card that opens on the map brings that place's story.

Nothing is fetched ahead when the phone is saving data, or on a very slow line. Don't add lists of pages to fetch just in case: people pay for them, and what they want ends up waiting behind them.

## How the veil loads

James, 29 December 2026: the loading of the veil is "one of my biggest issues", "the skyline and ground should be sooner rather than later as it starts to feel like you're in a place", and "allow for a bad connection due to lack of data or being indoors".

- **The camera starts off, every time** (James, 29 December, 11:40). With it on, the hills aren't drawn, so what there was to see first was hidden. **All the phone's questions still come at Start, the camera's too** (11:45: "tackle this in one hit"): it's asked for and put straight away (`ask_camera()`). A small note by its button comes up when the land has, for somebody who has never used the camera, and when a ghost is within about 120 yards (`noting()`). Never say that the camera is needed to see a ghost. Sacred geometry scan turns it on, because it looks at the picture.
- **Sound comes after the land,** or at once when a ghost is close (`VeilSound.swell()`). Start only gets the phone's leave for it.
- **Going fast** (over about 25 miles an hour, `S.fast`), only the skyline and the lights are kept up. The ground is fetched when they slow down.
- **The order after Start:** motion, then where they are, then the camera. The dots and mist are there at once, then the skyline, the ground at their feet, and what's between. The land comes up from their feet outwards and nothing snaps in.
- **Two positions.** A quick rough one (`roughly()` in `js/veil.js`) brings the skyline and the lights far off. Anything within 300 yards or so, and being led anywhere, waits for the accurate one. `S.rough` is true until it comes.
- **The skyline is ours:** 925 small squares in `img/hills/`, made once by `tools/hills.py` from the same heights as the ground. Nine of them are about 40 to 90 KB, where the far hills used to be nearly 1 MB.
- **It comes in two waves** (29 December 2026). `data/veil.json` has the names, positions and lines, about 65 KB, and Start waits for that. `data/veil-words.json` has what a card says, its picture and the gradings, and is fetched as soon as Start can be pressed. `fill_in()` in `js/veil.js` puts them back into the same places, and fills in a card that's already open. **So anything that Start or the picture needs goes in the first file, and anything that's only read goes in the second** (`veil()` in `tools/build.py`). Whether it's safe to lead somebody to a short haunting or a stone is worked out there as well, in `no`, because it's read from their words.
- **`data/veil.json` is all it needs to know about the places,** made by `tools/build.py`. A new short field on a place goes in by itself. **If the veil needs one of the long ones (`HEAVY` in `veil()`), take it out of that list.** Never make the veil fetch `data/guide.json`.
- **What's been fetched stays on the phone:** the page in the browser's store (`sw.js`, which this page now sets up for itself), and the ground in one of its own (`hi-ground-1`, about 420 pieces, oldest out first).
- **Nothing waits for something that doesn't answer.** It's tried again by itself, and when the signal comes back.
- **Checks:** `python3 tools/test/veil-signal.py`, as well as `tools/test/veil.py`.
- **Going back:** from this page the bar goes back to the page they came from as it was (`js/veil.js`), the same as the arrow.

## The camera test

`veil.html` draws the leys, old roads, shapes and places over what a phone's camera sees (James, 28 December 2026: "It worked really well"). Live since 28 December 2026, and in the middle of a phone's bar. What it says hasn't been through the readers. It reads the same `data/` files as the map, so nothing is added to it by hand.

- **`js/veil.js`:** which way the camera points, the drawing, the card for a tap, being led to a place, and the wisps. `veil.html?to=coldrum` starts by leading somebody to a place, so a page or a trip can link to it. `?at=51.3217,0.3728&face=82` stands somewhere else, and `&figures=1` shows the numbers.
- **On a computer, Second sight has a first page of its own** (James, 30 December 2026, 18:18): `js/veil-desk.js`, fetched only when there's a mouse. Six places to stand, with a picture of what's seen from each (`img/veil_*.webp`, 800 by 500, taken from the page itself with the buttons hidden), a code that opens it on a phone, and everywhere else folded away. It's in the computer's menu, and an iPad held sideways has it too. Links to it from places and the almanac still only show on a phone or a tablet (`.byv`).
- **The real sun and moon are in Second sight** (James, 30 December 2026). The sun reddens as it sinks, the hills cut it off, and the sky stays lit for a while along the land (`heavens` in `js/veil.js`). Today's sunset is marked until it's happened, and then tomorrow's sunrise. Each card has an old belief on it, a dozen each for the sun, its setting and its rising, a different one every day, in `data/sunlore.json`, written by hand (James, 17:24). `warm` is for May to August. Real beliefs only, never what everybody knows, never how to use the screen, and "after sunset" and never "after this". No weather: the old sayings were on them for an hour and moved to the almanac (James, 17:14). `?hr=15.6` tries another hour.
- **A card in Second sight says what they're looking at, and never explains or excuses it.** James, 30 December 2026, on "That's by the shape of the hills, and there may be trees in the way": "It's more explanation and excuse than the writing of what they're seeing!" So nothing about how it was worked out, how good it is or how it was tested. The sunrises and sunsets of the old nights each have words of their own (`sunSays` in `js/veil.js`).
- **`js/veil-ground.js`:** the ground as motes of light, from Terrain Tiles on AWS (free, credited on the first screen). In much of England that's the laser survey, so banks glow gold and ditches violet. Scotland, Ireland and parts of England only have the shape of the hills.
- **`js/veil-scan.js`:** finds shapes in the picture, on the phone. **Every find is tested against chance there and then,** forty times over, and it says "Nothing here" if scattered dots do as well. Don't loosen that: without it, random dots gave a circle 297 times in 300.
- **`js/veil-sound.js`:** James's own engine and night wind. No beat and no loop, except for the drummer boy at Dover, whose drum is heard and not the radio (`drum()`; James, 28 December, 22:50). **No voice that sings or wails, and no note held on and on** (James, 28 December: "too camp. They should be darker and lower and not as loud", and "the constant wail... was wrong").
- **`js/veil-layers.js`:** the switches. Sunken ways are followed in the laser survey as they're needed: many are old lanes, and some are only streams or cuttings, so the card says so. The sun on the old nights is worked out against the real hills. Ancient sites come from Historic England as they're asked for, England only (Open Government Licence). **No old Ordnance Survey maps:** the National Library of Scotland's are free only where nobody earns from them.
- **`js/veil-lanes.js`:** what each hollow really is. The survey only knows that the ground is cut, and in one place it took a main railway for an old lane, with people walking along it (29 December 2026). So every one is looked up on OpenFreeMap, the site's own map, before it's shown. Railways, rivers, main roads, level cuttings that no way goes along (a line that has gone) and deep ones that no way goes along (a fort's ditch, a quarry) are left out. If the map can't be fetched, none are shown. What's left has the lane's own name.
- **Every picture from the camera gets a new `<video>`** (`fresh()` in `js/veil.js`). Safari on iOS 27 paints a second one at about half size in a `<video>` that has already had one, and the page can't tell (James's phone, 29 December 2026, 10:39; WebKit bug 330932). Never put a stream straight into `cam`.
- `?to=coldrum,kitscoty` leads somebody to one place and then on to the next.
- **It never tells somebody what to do in the middle of things** ("It breaks the whole ambience", 28 December, of "Look up while you walk"). The safety line is on the first screen.
- **A ghost is only a sign from far off** (James, 29 December, 11:23). Past 150 metres it's cold mist on the ground that stirs now and then (`sign` in `js/veil.js`). From there it thickens, and by 55 metres it has taken shape (`risen`). It's never drawn much bigger than somebody that far away would be.
- **A thin piece of the wheel** shows under Height, Scan distance and Landscape, in that order (James, 29 December, 16:00), so that people can tell they turn (11:33).
- **Each of the three opens at its own place on the wheel** (James, 29 December, 16:18). They go by the finger coming up and not by a click, because a tap soon after a flick never becomes one.
- **A finger up or down the picture is the height** (`hoist` in `js/veil.js`; James, 29 December, 16:00). Sideways still turns the view, and it's one or the other for as long as the finger is down. It does nothing within 60 metres of a ghost, where everybody is on the ground. In a view opened from a link, or without the phone's sensors, up and down still looks up and down, because nothing else can.
- **A ghost to scan, and the hollow ways, from anywhere:** on the test site's first page only. "Put a ghost in front of me to scan" stands one of the site's own ghosts about six yards off (`lend()`), and the scan isn't kept. The list of hollow ways is at `veil.html#hollows`.
- **A ghost of one's own:** `veil.html?ghost=1` lets somebody put a made-up one in a room, to see one close to. Where it is stays on that phone. **Never write anybody's home, or a place near it, into the site.**
- **Checks:** `python3 tools/test/veil.py` and `node tools/test/scan.js`. Only a real phone can check the compass, the camera, the speed and the sound.
- **Before it goes live,** `privacy.html` has to cover the camera, the compass, and that the heights are asked for by area from Amazon's copy of the public map. The plan is on the project page `claude/BRIEF-phone-camera.md`.

**What the ghost at each place looks like.** `content/ghosts.json` has every haunting by its id, with what a phone shows when it finds it: `lady`, `man`, `clown` (Bearsted Green), `devil` (the Theatre, Shoreditch: the hair and the fireworks are in the accounts), `greylady` (Oxney Bottom: old, bent, a dark grey cloak, a very sad face, and she was fetching water), `drummer` (Dover Castle), `monk`, `child`, `soldier` (with a musket, so not for the last hundred years), `airman`, `operator` (somebody sitting at a wartime radio), `headless`, `half`, `legs`, `rider`, `coach`, `army`, `hound`, `hare`, `thing`, `light` or `unseen`, and a colour after it if people give one (a Green Lady). It goes by what people there say they saw, and never by what would look best. If things are only heard, felt or moved, it's `unseen`: footprints come, and nobody is in them. Give a new haunting its line: `check.py` stops without it. A folklore or strange place can have a line too, if there is somebody to see there, but it doesn't need one. **Somebody who is only met from the road,** where nobody may be led, goes in `PASS` in `js/veil.js` (the Grey Lady): she is drawn where she walks for whoever is going past, with no path. **One made for a place comes apart and gathers again just as the others do** (James, 29 December, 08:32, on the woman at Nan Scott's chamber: "that was perfect in the way that that disassembles, moves, comes together"). Everything it's made of goes by `drift` in `js/veil-ghosts.js`. A face or a cloak that's a picture is cut into soft pieces first (`cut` and `bits`), so nothing on a ghost only fades. And it mustn't gather in the same place in the same pose every time, which gave the clown away as a picture (James, 29 December, 10:54). `P.free` lets the cloud slide off a yard or so and turn round while it's in pieces (`roam`), `P.arms` bends the arms (`pose`), the edges stay soft and the face comes last. **The clown does tricks** (James, 31 December 2026: "needs to gambol and move around a bit like our spirit guide. He could also have some of his cheeky animations"). `ANTIC` in `js/veil-ghosts.js` lists the eleven and how long each takes, `antic` says how he stands at each moment of one, and `acting` chooses. He does two to four, forgets himself for about ten seconds, and gathers somewhere else. While he's being scanned he starts nothing new. Everything bends along him and one end leads, so nothing turns like a stick. `veil.html?at=51.27445,0.57921&face=0&tilt=-4&antic=whizz` does one of them over and over. They're drawn in `js/veil-ghosts.js` as mist that keeps forgetting its shape, and never as a picture (James, 28 December: the first was "a little bit too solid and not amorphous enough"). Nothing said about a hollow way mentions how it was found.

### The veil's own screen, and scanning a ghost

James, 29 December 2026: "can we review the veil camera interface / UI from a ux pov, as it's getting really busy". It had about twenty things to press and they took up a third of the picture.

- **What's on the screen goes by what somebody is doing** (`doing()` in `js/veil.js`, and `m-look`, `m-way`, `m-with` and `m-done` on the body). One round button with everything else behind a sheet was tried first, and James turned it down on 29 December 2026: "the veil is too simplified now. It's not contextual... Prioritize stories and look at it contextually." So:
   - **Looking out:** the layers along the top, Nearest ghost and Sacred geometry scan (James, 29 December, 17:01; it was Scan the land, which gave no clue what it was), and a row for height, scan distance and landscape (how far round them it looks; "Distance" alone was misleading, James, 10:48), whose dial only shows once one of them is tapped (`#dial`: the scale itself slides under the finger, and there's no marker on it, James, 10:22). Zoom is two fingers and has nothing on the screen (James, 09:15). **Nothing is listed over the picture.** The nearest stories were cards along the foot for an hour: "that's just interfering with the overall experience of what we're trying to do here" (09:16). Somebody taps the light they want.
   - **The bar at the foot never goes away and nothing in it moves:** Back, two round buttons, the camera and the sound, with height, landscape and distance over it. Only the words on a round button change. It was taken away while somebody was being led, and James said "As a user I don't know where it's gone" (29 December, 09:37). It's covered only by a card that's open.
   - **On the way:** Nearest ghost becomes Stop. The layers along the top give way to where they're going and how far. Other places' names are quieter, and no name is written over the heading.
   - **With the ghost** (within 60 metres): Sacred geometry scan becomes Scan ghost, in amber, and there are no names of places miles away. **Its story isn't offered until it has been scanned** (`known_()`), in the veil only: the map, the pages and everything else tell the whole story to anybody (James, 09:10).
   - **After the scan:** the tag stays on the ghost and its story comes up by itself. The button is Next ghost.
   - Something new goes in the situation where it's wanted, and not on all of them. Follow phone only shows after somebody has dragged the view. `veil.html?try` shows the test pieces on the live site.
- **Scanning a ghost** (`start_probe()` and `probing()` in `js/veil.js`) takes about three and a half seconds, only counts while the ghost is in the picture, and leaves a tag hanging beside it. A tap on the tag opens the usual card with what the scan said at the top. One that was scanned another time comes with nothing up, and can be scanned again or tapped for its story (James, 29 December, 14:14). A ghost no longer opens its card by itself on arrival. Places with no ghost still do.
- **Only ghosts are held back, and only in the veil** (James, 29 December, 08:30, 09:10 and 09:20). One that hasn't been scanned says that there's some kind of supernatural activity there, near or far, and offers to lead the way. Its story comes with the scan. Stones, folklore, strange places, lines, roads and hollow ways all open and tell everything when they're tapped.
- **A ghost that's scanned or tapped gathers itself, and never jumps** (James, 29 December, 13:02). `Ghosts.wake()` starts from however scattered it is at that moment and has it all there in about two and a half seconds, before the scan ends (`call_` in `js/veil-ghosts.js`).
- **Nothing burns out where a lot of it is in one place** (James, 31 December, 08:08). Light on this picture adds up, so `UP` in `js/veil.js` counts how much stands together before it's drawn, and a crowd gives about as much as one. Only the nearest has its rings. Lines share `room_`, which lets them have less the further off they are. Look at a new layer from Wiltshire, 300 metres up and 82 miles out, before it goes up.
- **The tray that says what's been tapped or scanned has the map's three heights** (James, 31 December, 08:04), and moves the same way as the map's and the spirit guide's: `js/veil-tray.js`. Low is its name above the controls at the foot, up has the first of its words and two buttons, and full is all of it. A tap on an empty bit of the view, or a finger that turns it, only lowers it. It goes away from low, or with its cross. **Only the tray moves:** nothing in it may change its size or place between heights, and the controls at the foot fade and are never taken away (James, 31 December, 08:41: it "all jerks and flicks a bit too much"). Next to a ghost the view moves up, so that the ghost shows above it (`v-lift`). Anything new that needs a tray here goes through `card()`, and not into a box of its own.
- **The tag or the card, never both** (James, 29 December, 12:21). The tag is up for about four seconds after a scan, then the story comes in its place. Shut the story and the picture is clear, as it was before the scan, with nothing beside the ghost and Scan ghost on the button (James, 31 December: "it shouldn't go back to the original scan result"). What it said is on its card, and it can be scanned again.
- **A tap anywhere off a scanned ghost** puts away what the scan said, and the card if it's open (James, 29 December, 08:29).
- **Class, kind and modifiers** (`js/veil-reading.js`). "I like the ghostbusters mythology of classes and modifiers" (James, 29 December, 11:05), so a scan reads "Class 4 full-form seeker", and under it "Free-roaming, hostile". **Class** is 1 to 7, by what there is to see: formless, vapour, partial form, full form, mass form (an army, a rider, a coach), beast, elemental (what was never a person: the thing at Leap Castle has been called that for over a century. It said "never human" until James said "I don't like that category in terms of wording choice", 29 December 2026, 10:43). It comes from how the ghost is drawn. **Kind** is what it does in its own story, and is the third word in `content/ghosts.json`: walker, watcher, worker, lingerer, seeker, herald, repeater, caller, hunter or knocker. A repeater is called an **Echo** on the page (James, 29 December, 10:49: "I don't like repeater"). **Modifiers** are how it moves, which goes with its kind, and how it behaves, which is its temper: solitary, sociable, disruptive, pursuing, hostile. **A new haunting needs a kind,** and `check.py` stops without it.
- **What the scan says of each kind** should sound as if it has found something, and not describe it. James said that the plain lines were "a bit crap" (29 December, 10:58). The plain ones are still used where real people were killed.
- **Ecto** is what it's like, by temper: cold, clinging, spitting, creeping, boiling, or faint where there's no temper (James, 29 December: "Ecto states sound boring", of the first ones). It never says how old or how dry it is: "I don't like aged ecto suggestions. They sound odd" (11:04).
- **Name** is the fourth thing in `content/ghosts.json`, and every haunting has to have it, even if it's `""`, which says "Nobody knows". It's the ghost's own name and it comes from the story. Never a witness's, an owner's or a killer's, and never "the White Lady", which only says what she looks like. "Perhaps" goes in front if the story isn't sure.
- **Where real people were killed by other people** and there are no gradings, there's no class number and no ecto, only what it looks like and what it does.
- **A scan goes into the ghost diary** (James, 29 December, 11:29). "Write it in your ghost diary" on a scanned ghost's card opens `diary.html#scan=ID`, a page with the place, the date and time, what the scan said and a link to its story already on it (`js/seen.js`). It's kept in the entry's own words under "The ghost I scanned", so it goes to their other devices with the rest. Nothing is saved until they write something or press Done, and the same ghost on the same day opens the same page. A ghost that hasn't been scanned, and anything else, opens `#at=ID`, with only the place and time.
- **"Modifiers" is our word** and is never on the page. The row on the card is "Behaviour" (James, 29 December, 11:30).
- **Kept ghosts** are in `hi-favs` as "scan" and the id, like the coins, and are listed in Your Haunted Isles. The database takes only small letters and numbers there, 24 at most, and refuses the whole lot if one is wrong, so a haunting's id is 20 at most (`check.py`). His own ghost and the ones to try out aren't kept.

## Colour and order on a screen

Agreed with James on 25 December 2026, after mock-ups. A screen is for reading the story first, going further second, and going there third.

- **White is for reading.** Nothing that can be tapped is white.
- **Veil in a phone's bar and the lantern are amber on every page,** and don't count as the one warm thing: they're how people get about, and the warm thing is the way onward from what they're reading.
- **One warm thing on a screen** (class `warm`, amber outline on a dark amber tint, never filled solid: James found the solid one too loud). It is the way onward: the Fireside tale card if the place has one, otherwise "Add to a road trip"; "Show the whole line" on a ley or road; "Make this a road trip" on a trail; "See it on the map" on a place's own page.
- **The amber button and Directions sit side by side** under the visiting note (`.gos`), never one on top of the other (James, 28 December: "squashed up").
- **Directions to one place are on foot** (James, 29 December, 14:54: "it should default to on foot, not car"). A road trip's are still by car. In the veil it's on every card that has somewhere to go to, however close, so that people can check where they are, and never on one that it won't lead anybody to.
- **Blue is for everything else that can be tapped** and keeps you on the site or gets you there: Directions, Share, a place on a line.
- **Grey with a small arrow leaves the site:** sources, "Read more about it", the book or person named under an old or a second picture, "Watch" and "Hear it" buttons, tickets. The credit on a photograph, and the long lists of credits on About, Pictures and the tales, are grey with no arrow (James, 26 December).
- **The line under the title is white,** because it is not a link.
- **Order:** the words, then what it leads to (the lines it is on, what is nearby), then the sources. On a short haunting or old stone, the lines and nearby places come straight after the words. On a line, "What is a ley line?" is a closed fold-out below its places.
- **The other pages follow it too** (25 December, 14:30): "Make this a road trip" is the warm one on each trail of the Trails page; on a trip page it is Directions on your own trip and "Keep this trip" on one that was sent to you; "Send me a code" on the sign-in page; the first of the two links at the foot of a page. No button is filled solid, in amber or in blue. The chosen filter is a blue tint with an outline, not solid blue. The title screen has no amber button (James, 25 December, 14:36: "it draws too much attention to it... I want to give them jumping off points"): "Start with" is pale blue, then a link to Places, then one line saying what the site holds. The amber words on the Scariest list are gradings, not buttons, and stay.
- A place opened from a ley or road has "← The line" (or road, or path) at the top and goes back to it.

## Headings, buttons and small messages

James, 29 December 2026, on "Where it's done" over the wassail's places: "horrible language". **A heading names the thing. It never says "it" or "this"** and leaves the reader to work out what, and it has to be right for every page that uses it: a wassail, a Burry Man and a hooden horse all end on "See it for yourself". **A message says what happened and what to do, as a person would,** not what the computer did: "We couldn't find that. Try a town, a county or a ghost", never "Nothing matches", "at this address" or "couldn't be fetched". **The line at the top of a page isn't a list of what's on it.** The same goes for the text shown when a page is shared.

## A person's own page

**Signing in is never hidden behind joining** (James, 29 December 2026: "what happens if someone just wants to login?"). The join panel has "Already have an account? Sign in" under its heading, which swaps to a short form, and the short form has "New here? Get a free account". The menu has "Sign in" by Your Haunted Isles until they're in. Both lead to `account.html#signin`. The same email works on either form.

`account.html` is "Your Haunted Isles": favourites, road trips and the ghost diary, and the home for anything else that is personal, now or later (James, 25 December 2026: "you need your own place where you have favs, ghost diary, ghost hunts and adventures and anything else that's personalised now or in the future"). It shows what is kept on this phone without signing in, and offers signing in at the foot. A new personal thing gets a section there, never a page that only its own button leads to. Anything that keeps something for a person says where it went and links to this page, as the message after the heart does. A link that means "sign in" goes to `account.html#in`.

**Joining (James, 27 December 2026; the whole of it is on the project page `claude/BRIEF-ferryman-and-joining.md`).** Live since 28 December 2026.

- **One free account does everything,** and the only place that asks for an email address is the panel that `js/ferry.js` draws (`panel()`): on `account.html` for anybody who isn't signed in, and alone at `account.html#in`. It leads with what an account gives, and "The fare is your email address and a sliver of your soul" (James, 28 December) comes last, by the coin (`img/coin.svg`). Never ask for an address anywhere else. To send somebody there and bring them back, set `hi-back` to the address to come back to and, if it helps, `hi-why` to one plain sentence saying why they're being asked.
- **Favourites, trips and the diary still work without an account,** and wherever they do, the page says so and links to `account.html`: the message after the heart (`Trips.kept()`, in full the first time on a visit), the line on a trip, "Your trips" on the planner, and the foot of the diary. **Say what could happen and what to do about it, never where a thing is stored:** "You haven't got an account yet, so this trip could disappear. Get a free one to keep it" (`Trips.lose()`). James, 29 December 2026, on "Only on this phone": it "sounds like inhuman ai speak". The words phone and device only go where they matter, as in a trip that works with no signal.
- **A slip in an email address is asked about before anything is sent** ("Did you mean sam@gmail.com?"; James, 30 December 2026). `meant()` in `js/ferry.js` has the list of addresses that a lot of people have, and only asks when one letter is out.
- **The privacy page says why each thing is kept, for how long, and what leaves the UK** (30 December 2026). If a new thing is kept about somebody, or a new company is used, it goes in both of those parts of `tools/pages.py`.
- **Under "Your Haunted Isles" the menu counts what they have** ("3 favourites, 1 trip, 2 diary notes"), or says "Save favourites and plan trips" to somebody with nothing yet (James, 29 December 2026). `kept()` in `js/nav.js`. A new personal thing that can be counted goes in there too.
- **Somebody with nothing kept sees no empty sections** before they join. Somebody who has signed in on the device before (`hi-owner`) is only asked to sign in.
- **News by email is a box that is never ticked beforehand.** Only a tick changes it: an empty box at sign-in must never turn it off for somebody who already gets it. The table `news` keeps the choice, and `news_log` every yes and no with the words of the box, so if the words change, change `NEWS` in `js/ferry.js` and nothing else. No mention of sponsors in the box (James); the privacy page says that an email may carry one.
- **The ferryman's page is `sightings.html`** ("Seen a ghost?" in the menu). His piece is in `tools/pages.py` and James has passed it. He is "he" on every page, and the site never says who he is beyond that piece. The advice that used to be there is on `ghost-guide.html`.
- **Telling him** is done from a page of the ghost diary (`diary.html#tell`, `js/seen.js`): "Send it to the ferryman" puts the words in the table `reports`, five a day at most from a person, with a name if they gave one and whether it may go on the site. Nothing is ever shown by itself, and being sent is only a chance of being chosen. Permissions are labels and boxes on the form, never in the words about him.

## Files

A file card is the paper card first used on the About page: a picture or a recording, a red line with its date and place, its name, and one line saying what it is. James likes it as "a secret file" and wants it used sparingly (23 December 2026): "it can't just be splattered everywhere as a new style".

This is a guide and James has said not to apply it rigidly. Use judgement.

- **For something the reader can open, look at or play that comes from the time or from an archive:** a memo, a pamphlet, a telegram, a tape, a film, an old photograph, a sketch. Not for ordinary text or a modern photograph of the place.
- **Usually one** in a story's part or on a place's page.
- **No invented secrecy.** No stamps or markings the thing never had.
- **A drawn copy says so** in its line, as the Flannan telegram does.
- **`site` is a link of its own under the visiting note**, for tickets or the people who run it: `"site": ["Tickets from Nightingale Cider", "https://…"]`. Only where a visitor needs it.
- **If the words talk about a photograph, a film or a recording, show it beside them.** In the place's file, `ex` holds a second picture and `hear` a recording (`src` and `alt` to play it there, or `to: ["Hear it", "link"]`). `by` is a few of the words it belongs to, and it goes straight after that paragraph. `to` on a picture adds a button, such as "Watch the film". **A photograph that belongs to somebody, with no licence, is not copied here:** use `hear` with `to: ["See the photograph", "link"]` to the owner's page (James, 24 December 2026).
- They are all listed in `content/files.json`. That one list writes the shelf on the About page (`"shelf": 0` keeps one off it), the card inside a told story (`"file": "<id>"` on an `img`, `audio`, `video` or `link` block) and the card under a place's story (`place` in the list). Where the card uses the place's own extra picture, the card replaces it and carries its credit. Add a file there and nowhere else.
- Left as ordinary pictures on purpose: the Pendle drawing (from an 1849 novel, not from the trials), the Landseer painting in Edge Hill, and the gallery on `pictures.html`, which has its own layout.

## Asking people for more

Every shorter haunting ends by asking anybody who knows more to write to the ferryman. `ask` in `content/haunts.json` finishes the sentence "If you know any more about ..., or something has happened to you there, I'd love to hear about it", such as "the grey lady of Saltoun Hall". It has to make sense by itself. Leave it out and the name of the place is used. The email opens with the place as its subject.

## Old engravings

`content/etchings.json` lists one old engraving or drawing for each place that has one: the picture (`img/e_<place>.jpg`, on the same paper tone), what it shows, who made it, when, and the book it is from. The road trips use them on the cover, at the stops and in the diary, and the ancient sites and short hauntings show theirs on the map as well. `place` can be the id of any of those. A few ancient sites have an old photograph instead, and `by` says so. Check that it is the right place: the first search found the wrong Prestbury, the wrong Newark and Salisbury labelled as Old Sarum. All of them are out of copyright, taken from Project Gutenberg's copies of old illustrated books. Only add one that shows the place itself, or say plainly in `cap` what it shows, and only by somebody who died at least 70 years ago or whose name is lost.

## Credit

Credit whoever made or told it, with a link, for every story, picture, sound and film. Go out of your way to find them.

- **A missing credit never keeps something out.** Some of the best things have no link and no name. They go in, and the page says the maker or source is not known.
- Where something is missing, write in `looked` where it was searched for, such as "reverse image search, Commons, the parish site". The tool asks for that line and nothing more.
- A source with no link is `["Told by a reader in Deal", ""]`.
- `check.py` lists every gap under "credit", so they can be tried again later.
- When the owner is known and has not agreed, link to it or use their own player instead of copying it.

## Everything is written from its source

**A place's story goes to the one reader in `tools/readers/react.md`, and its top line to another with `top-line.md`. Every other new or rewritten piece goes to the two readers in `tools/readers/`**, the second of them after the last change. This is the first rule and it covers the whole site: hauntings, strange places, ancient sites, crop circles, ley lines, told stories, picture captions, the calendar, trails and the short lines on the map.

- Open the source and write from it. Never reword what is already on the site, and never write from memory or from another entry's summary.
- Get as near to the first telling as can be reached. If the only thing that can be reached is a retelling, say so in `looked`.
- A changed entry lists the accounts it was written from in `src`, not the page it used to rest on. On 22 December 2026, 136 of the 183 places rested on Wikipedia alone, and that is the thing to put right.
- If no account can be found that adds anything, leave the entry as it is. Do not rephrase it for the sake of it.

## The words

**The rules for the words are in the project page `claude/WRITING-BRIEF-haunted-isles.md`. Start there.** It covers the place entries, the told stories and everything else that is written, and it has James's keeps, his rejects and a worked example.

The earlier voice rules that stood here (about 60% storyteller, the tone of another book, nothing said twice, paragraphs of different lengths) were dropped by James on 23 December 2026. Writing to them produced "a list of step by step facts and chopped up sentences". Do not bring them back.

The method, in short. The brief has it in full.

1. Read the accounts, the oldest and closest that can be reached, and the people's own words where they survive.
2. Find the centre: the thing in these accounts that is actually interesting. Each piece has its own. It decides what goes in, what is left out and the order.
3. Draft freely, as if telling it to one person, in spoken English. A few scenes, stayed in.
4. Put it down and read it as a reader. Then a cold reader who sees only the draft.
5. Three passes, each followed by a rewrite: the shape, the sentences, then an honest verdict. The brief and the skill `haunted-isles-write` have the questions.
6. End checks: one word overused, every detail traced to an account, an ending that is something that happened, said plainly.
7. Show James in the chat. Nothing in the telling goes live until he says so.

What does not change:

- Nothing invented. A real person gets only what a source says. No thoughts, words or feelings added.
- Where accounts disagree, tell the version in the person's own words and give the other as "in another telling". "People say" is fine.
- The tale and other explanations stand side by side. Nobody is told what is real.
- The site never talks about itself, its research or its evidence.
- No humour in the place entries.
- Headings and labels say plainly what is there: "Haunted roads", not "On the road". No strapline under them.
- Short lines (map lines, trails, captions, page openings) are fine as they are so long as they are explanatory, make plain practical sense and are never meta.
- Wrong facts (names, dates, visiting details) are corrected as they are found, and James gets a short list afterwards.

The checker still points at short closers, clipped drafts and stock phrases. Treat what it says as a hint to look, not a pass mark.

## The gradings

**Last seen.** The latest date a source gives, said the way you would say it: "In the 1970s", "Some time before 1946, when she wrote it down". If people still see it, say who: "Guests still report her" (this needs a claim that says so). "No single date", "Only in the story" and "Never" are notes for the file, and the row is left off the page. Where it is "Never" there is no ghost story, so "Seen by" is left off the page as well (James, 25 December: "If there's no ghost story then seen by shouldn't show").

**Seen by.** One whole phrase that makes sense to somebody who hasn't read the entry: who they were, and what they were doing or where they were. "Harry Martindale, an apprentice who was working up a ladder in the cellar", never "One man, up a ladder". If they heard it or felt it, say that. Never clip it down to a label (James, 24 December: "make it sound like human language, not like some weird chopped up thing"). Up to about 105 letters.

**Square pictures on trips.** `content/focus.json` says which part of each picture to keep when it is cut square, as [across, down] in per cent. `tools/focus.py` guesses for a new picture; look at it, and put it right by hand if a tower or a face is cut off.

**Temper**

| | |
| --- | --- |
| 1 | Keeps to itself. It takes no notice of anyone |
| 2 | Wants company. It asks, waits, looks for someone or helps |
| 3 | Plays tricks. It throws, hides, teases |
| 4 | Follows you. It watches, comes after people, takes hold |
| 5 | Means you harm. In the story somebody is hurt, taken or killed by it |
| 0 | None. Used where the harm was done by people to people, such as the witch trials |

**Place** (what the reader sees is a small picture and these words)

| | |
| --- | --- |
| 0 | Private. Look from outside. A home, offices, a farm, or shut, and nobody is taken round |
| 5 | Dangerous ground. Tides, cliffs, a fast road, or a mountain that kills people |
| 4 | A long way from anybody. A walk of a mile or more over open country, or a boat |
| 3 | Stay the night. A hotel, or an inn with rooms |
| 2 | Ticket or tour. The part with the story in it needs one |
| 1 | Open to everyone. All the rest: walk up, walk in, or a free museum |

It comes from the visiting note and never from how frightening the story is. If two fit, the one higher up this table wins. A private house where people are shown round by booking is 2. (James, 26 December 2026: candles and "Bring a friend" "don't convey what we're trying to say".)

"Last seen" shows at the top beside the face. The page puts "Last seen" in front of a date by itself, leaves "People still report it" alone, and keeps anything after a comma for lower down (`seen` in `js/grades.js`). So put the date first and the explanation after the comma.

The six wordings and pictures are also in the trip invitation email: `PLACE` in `supabase/functions/ferryman/mail.ts` and `email/place0.png` to `place5.png`. If one changes, change it there too and deploy the function again. The old `email/candles*.png` stay, because emails already sent use them.

**Nothing is graded where there is no ghost and nothing is said to haunt the place** (James, 25 December 2026: "if the thing doesn't have a ghost and it's not haunted, then it shouldn't have that"). An old stone, a well or a ruin that only has its history gets `"last": "Never"`, an empty `by` and both numbers at 0, so no face, no picture of the place and no "seen by" are shown and it stays off the gradings list. `check.py` stops anything else. A legend counts as a story (a giant buried sitting up, a king turned to stone), and those are graded as before with "Only in the story".

Nothing is graded where something cruel really happened to real people: witch trials, murders, executions that are the story itself. Leave `last` and `by` empty and both numbers at 0. No face, no picture of the place and no "seen by" are shown, and the place stays off the gradings list.

## A draft

```json
{"type": "place", "id": "gunby", "n": "Gunby Hall", "pl": "near Spilsby, Lincolnshire", "nat": "England",
 "k": "haunt", "era": "1700s", "lat": 53.1785, "lon": 0.1925,
 "tag": "The line under the title",
 "text": ["First paragraph", "Second", "Third"],
 "visit": "Who runs it, whether you pay, what to watch for",
 "grade": {"last": "No single date", "by": "Visitors, beside the pond", "temper": 2, "place": 2},
 "src": [["Name", "https://..."], ["Name", "https://..."]],
 "checked": "2026-12-22",
 "claims": [{"says": "what the source says", "src": "https://..."}],
 "calendar": []}
```

`k` is `haunt`, `folk`, `strange` or `stones`: see "The four kinds of place", above. The others are shorter:

```json
{"type": "haunt", "n": "", "lat": 0, "lon": 0, "line": "10 to 55 words", "src": "https://...", "what": "inn in Kent"}
{"type": "crop", "n": "", "cty": "", "lat": 0, "lon": 0, "date": "21 June 2026", "src": "https://..."}
{"type": "calendar", "month": 12, "day": 24, "label": "Christmas Eve", "kind": "back", "where": "", "link": "gunby", "text": ""}
{"type": "edit", "id": "gunby", "changes": {"visit": "..."}}
```

Two different places less than 300 m apart are stopped as the same place. If they really are two, name the other one in the draft: `"apart": ["id"]`.

`inbox/added/` keeps the drafts that have gone in. `checked` is the day somebody last held the names and dates against the sources. If the text is edited it goes back to empty, and `check.py` counts how many are waiting.

## The light on the map

`js/light.js` draws every marker as a living light over the map. The flat circles in `js/app.js` are still there, invisible, so that taps work: a new kind of marker needs both. Hauntings are blue-green and send wisps to each other, folklore is a deeper blue, strange places are orange and give off embers, stones are gold and slow, ley lines are threads with light running along them. It stops when the page is hidden and holds still for anyone who has asked their phone for less movement.

**From far out the map is cold blue** (James, 27 December 2026: "it looks more like a Christmas tree at the moment than a spooky isle"). Folklore, stones and crop circles are all the same faint blue there. The hauntings keep their own colour and are the brightest, and the strange places are orange counterpoints among them (`KEEP` in `js/light.js`; James, 20:31). The ley lines and old roads are the only other colour. The colours of the kinds come through from zoom 5.9 to 7.4, or straight away when somebody taps a kind (`tint` in `js/light.js`). County maps always show the colours. The place that is open and the featured ghost keep their own. **Don't give a new kind a bright colour from far out,** however many are added.

**Zoomed right out, crowded lights draw in and dim** (James, 27 December 2026: "it's all burning together"). `crowd()` in `js/light.js` counts what is near each light, of the kinds that are showing. It works in full up to zoom 5.2 and has gone by 6.6, so nothing closer in is changed. New places are counted by themselves.

**The credit on a main picture:** a short one sits on the picture, and one of more than 40 letters goes underneath by itself (`by` in `js/entry.js`). "Photo" is left off when the credit starts with Etching, Engraving, Drawn and so on.

**The moon beside Calendar in the menu,** and on More while Calendar is behind it, shows on the days that have something in the calendar (`moon` in `js/nav.js`, from `data/nights.json`). A new date in the calendar is picked up by itself. `?on=12-31` tries another day.

`js/featured.js` holds the featured ghost, one at a time: the line and button on the title screen, the snow there and in the opening of her story, and the paler light on that place on the map. **No snow falls anywhere but the Almanac** (James, 29 December 2026, 22:56: "Take all the falling Christmas snow off of the site now (apart from the almanac obviously)"): `snow` is false in `js/featured.js`. There's none on the map either, and no switch for it (10:29). Change the few lines at its top for the next ghost. It also holds the row for the time of year at the top of Places, with the snow over it. It all goes by itself after its `until` date.

## The Places page

James, 26 December 2026: "the ux patterns and hierarchy on this page is horrible". It had grown to 67 screens, with seventeen rows the same size and four sets of controls on top. It has three faces now, each with an address, so that Back works: the front (search and Filter, the row for the season, the scariest, the counties, the theme tiles, one button), a theme (`places.html#t-road`), and the list of everything (`#every`), which a search or a filter opens as well. `face()` in `js/places.js` decides which one shows. The words of every place are linked from `places/`, for search engines.

**Before adding anything to a page:** say what it's for and what it replaces. One set of controls, next to the thing it controls. Pictures or a map on the first screen, not buttons. A row for the few things that matter most, tiles for the rest. A county's page follows the same idea: nothing lies over the map, the key under it is the filter, and a part of the county is shown from its own heading ("On the map").

**How Places loads** (James, 29 December 2026, 22:35: "Yes to all"). It had grown to 188 KB on the test site, and three-quarters of that was hidden when it opened. It's 34 now.

- The county map and the first county's card are in the page. The other cards have no shape until `data/isles.json` comes (`tools/isles.py` writes it, `fill()` in `js/places.js` draws it).
- The list isn't in the page. `js/places.js` draws it from `data/list.json`, the first screens at once and the rest behind them.
- **"See all" is by county** (James, 29 December 2026, 22:57: "The mockup looks good to me, build it"), with a filter too. On a phone the heading of the county they're in stays under the search box, with "Counties" in it to go to another. On a computer the counties are down the side. A search and Favourites aren't by county, and Filter still has A to Z and North to south. `byCounty()` in `js/places.js`; the counties come from `co` in `data/list.json`.
- The county map, Filter and the search box work before that list has come. What's asked for early is answered when it lands. Keep it so: nothing on the front of Places may wait for `Guide()`.
- **`places/` is a plain page with a link to every place, by county** (`every()` in `tools/places.py`). A place whose last words aren't a county, such as "near Perth", needs its county in `content/county-of.json`, and the build stops until it has one. It's what search engines follow, because most places aren't linked from anywhere else but the map. "See all" points to it, and opens the list instead when scripts run.
- `tools/heavy.py` holds the page to 60 KB. If a new county breaks that, look at what the front of the page sends for it.

## A phone's bar, the lantern and the map

Live since 28 December 2026, 20:35. Built that day, after two rounds of mock-ups (https://claude.ai/artifact/Y1h5QPRG5bd9qUYfcesGpg). James's screen had sixteen things to tap and no first one, and the new button for the camera page had "broken it". A computer is as it was.

- **The page that's held up to look through is called Second sight** (James, 29 December 2026, 17:24), in the bar, its heading, links and the way back. It was Veil, or Beyond the veil. Second sight is an old belief of these islands, and it says what the button does. "See beyond the veil" is the line under the heading, and "Parting the veil" is what it says while it loads. Beside it, a few words change as if things were happening on the other side ("The candles burn blue", "The old roads are waking"), and end on "The veil is open" (James, 31 December 2026). They're in `veil.html` itself, so that they start before the scripts come. The files and the address are still `veil`. A link to it says "Use your second sight".
- **The bar is five places to go:** Map, Almanac, Second sight, Tales, Trips (`MAIN` in `js/nav.js`; the map went first on 29 December 2026, 15:36, on a phone and a computer). Veil is Beyond the veil: amber, in the middle, standing a little above the bar with a ring round it (James, 29 December: "with a circle around it and raised slightly". The day before he'd chosen a level one). A thin line sits over the page they're on, and Veil's ring fills in instead. **Until somebody has opened Beyond the veil once, there's an amber glow behind its button** (James, 29 December 2026, 15:45: "to draw the eye"), on every page. It breathes slowly, and it's gone for good after that (`hi-veiled` on the phone). Trips stays in the bar ("trips is pretty important").
- **Everything else is behind the lantern,** top right on every page: Your Haunted Isles first, then Places, Scariest, Patterns, Pictures, About (`MORE`). James: "I'm fine on them getting a little less notice". It's the same button as More on a computer, and it's inside the bar so that whatever hides the bar hides it. It goes away as somebody scrolls down a page and comes back when they scroll up, except on a tale, where the way back and the sound stay put beside it and so does it.
- **A new page has to leave the top right clear on a phone:** 112px for the lantern and the sound's button. A heading at the very top of a page does it by itself (`main>.view:first-child>.wrap>h1:first-child`). Look at any new page at 320 and 390 wide.
- **The sound's button** sits beside the lantern. While it waits for a tap it says "tap" under its sign, because there's no room for "Tap for sound". On a Fireside tale it's only the sign.
- **Nothing lies over the land on the map.** No Near me button, no list button and no button for the camera. **Near me is a lesser thing** (James: "people don't have location on... I don't"), so it's never the main button anywhere.
- **Finding a place is one thing, the search box** ("search and near me, they're similar actions"). Touch it and `#finder` opens under it: the list of everything (it says what the old button said, "All 951 places" or "12 places around Dover"), Near me, and every county that has a page (`cty` in `data/guide.json`, which `tools/build.py` makes from `content/counties/`, so a new county turns up by itself). Typing shuts it and searches as before.
- **A light touched on a phone brings up a card, not the whole entry** (`openCard()` in `js/app.js`): the picture, the kind, the line under the title, "Read about it", and the small link to the camera if it may lead there. Its arrows go to the next nearest place to that one and the one after, never by where the visitor is. "Read about it" opens the entry, and the way back from there says "Map" and returns to the card. A link to a place, and a place picked from a list, open in full as they always did.
- **Near me holds while they look round it** (James, 28 December, 18:37: zoom in or move about a little, and "it's still near me"). `gone()` in `js/app.js` lets go only when the middle of the map is further off than the furthest of the thirty, or they've zoomed right out.
- **The place that's open has its name over it and a ring where it is** (`pin_()` in `js/app.js`), and the map goes in until the nearest other light stands clear of it (`clear_()`). James, 29 December, with the Theatre lost in the middle of London: "I have no way of telling where this location is at this level of zoom". In the country it goes no closer than it did.
- **The card has three heights, and any flick moves it one step** (James, 30 December 2026, 18:37 to 18:42, and 19:33: "flicking up and flicking down produced different results for different ones"). Low is the name and place just above the bar, up is the card, and full is the whole entry. It's the same for a place, a short haunting and an old stone, wherever the finger starts: the handle, the name, the arrows, the cross, the space under the name, the picture or the words. A whole entry becomes its card again on the way down, and keeps where they'd read to. A ley, a crop circle and a hollow way have no card, so half of the entry is their middle height. It goes away only from low, or with its cross. In full, the words move the card only from their very top, and downwards. `drag()`, `rise_()` and `down_()` in `js/app.js`. **Never add a fourth height, or a kind of thing that moves differently.** The list still shuts with one flick. The shapes of Secret geometry move the same way.
- **Every lowered card has its arrows** (James, 30 December, 19:34: "there should be arrows, even on the collapse state"). `lowArrows()` makes them for what has no card. **Hollow ways, crop circles, short hauntings and old stones have arrows at every height as well** (20:11), to the nearest one and then the next nearest of the same kind (`walkArrows()`).
- **The space under a lowered name** is only there when its last line runs as far as the raised button in the bar (`room()`).
- **What's been chosen stays chosen while they look round.** Moving or zooming the map, or touching an empty bit of it, only lowers the card. The name and the ring stay on the map at any zoom, and the map's own names keep out from under them (`room_()`). Touching the lowered card, or flicking it up, brings the map back to the place if it's out of sight. With the card low, touching another light or an arrow keeps it low and doesn't zoom. "Read about it" doesn't move the map.
- **On a computer** the filters go on to a second row and all of them show, because a mouse can't push a row along.
- **No big filled buttons** ("the read more CTA is massive and needs reducing"). "Read about it" is a blue tint with an outline, like a chosen filter.
- **How the map looks and the sound are one quiet control** (`.fabs`), and the map's credit starts folded into its "i".

## The two controls on the map

The row at the top decides **what** is on the map and in the list. The button on the right decides **how** the map looks (lights or heat map, towns and roads, and mist). A new kind of place goes in the row, never in the panel.

Crop circles come from `data/crops.json`. The archives' own pages are what is worth seeing, so every one that can be tapped has a link that works, and the third value on a report says that its page has photographs. The checker refuses one with no page.

## Introductions

The top of a page never explains the site or tells people how to use it. It opens on people and what happened to them, and stays with one of them: a page that jumps between four stories in four paragraphs reads as nonsense (About did). No grand phrases that need explaining ("these are small islands"). Nothing on a page says what its buttons do. No hedging about what is and isn't explained: give a real case and leave it.

## The list and the place page

The list is always about somewhere, and says where: "Near you" or "Around Edenbridge", nearest first, in miles. Only what can be seen on the map counts, not what is behind the tray. On a place page the story comes first. Share is an icon at the top and Directions sits under the visiting note.

## Themes

A theme is a way into a road trip: a coast, a town, or one kind of haunting anywhere in the country. **A theme is ours and a trip is theirs.** Somebody opens one and takes whichever places they like, and nobody has to use one at all. They took the place of the trails and of "By interest" on 27 December 2026.

- **One file, `content/themes.json`.** `id` (its address, never changed once it's live), `n`, `line`, `open`, `img` (the place whose picture it has) and `places`. If the places can be done together it has `near: 1`, a `time` in words, and `tags` from `afternoon`, `weekend`, `day` and `foot`. `order: 1` means that they're in the order you'd come to them, and the map draws a line between them. `front` puts it on the Trips page, 1 for the large one and 2 to 5 for the small ones. "With a bed for the night" is worked out from the gradings.
- `tools/themes.py` makes the page for each (`themes/<id>/`), "Find a theme" (`themes.html`), the tiles on Places and the themes on a county's page, which are the local ones with two or more of its places. `check.py` stops on a place that isn't there, a missing picture or a missing part.
- **Don't be too neat about it.** James, 27 December: "the way that people think, not the way that is neat and tidy". A stretch of coast with all sorts along it is a theme. So is a town.
- **The opening is particular, and it finishes what it starts.** The first go stopped every story just before the strange part, and both readers said so. Two or three stories told as far as the odd thing is right. The card line says something that the opening doesn't say over again. It goes through the two readers like everything else.
- **When a county is finished, look for its themes**, and put its new places into the ones that are there already.
- **Pink is a theme and amber is a trip**, on every map. The trip's map is `js/tripmap.js`, the same one on the trip's own page, beside the list and on a theme. The trip in hand is `js/panel.js`: a bar and a sheet on a phone, a column on a computer. Choosing on the map is `js/pickmap.js`.
- **Two names on the page** (James, 27 December, 15:19). One with `near` is a **suggested trip**: it can be done in a day or a weekend and taken whole. One without is a **theme**: spread over the country, and picked from. In the files and the addresses they are all themes.
- **Four screens, one job each.** *Trips* (`plan.html`): their trips, each once, the last one large; then starting one; then suggestions. No bar. *A trip* (`trip.html`): "← Trips" at the top, "Saved" beside the miles, Directions the one amber button, the quiet ones beside it (Add places, Name and date, Send, Print), and "Start another trip" and "Delete this trip" at the very end. Deleting is only there. *Building* (`plan.html#choose`): which trip the places are going on is under the heading the whole time, and the button is **Done**, which opens the trip saying that it's saved. *A suggestion* (`themes/<id>/`).
- **One rule for adding, everywhere.** If they have trips kept, the first Add on a page asks which one, a new trip first. So does "Make this a trip". After that the bar says where things go. Which trip it is belongs to that page alone (`Panel.NOW` in `js/panel.js`), so nothing lands on a trip that isn't named on the screen. Before this a place from York went on to a trip in Dover without a word.
- **The arrow at the top of a suggested trip or a theme goes back to where they came from, by its name** (James, 28 December): "← County Meath", "← Places", "← Trips". From the list, or from outside, it's "← Suggestions". It's done in `js/nav.js` for every page with a name in `data-back` or `NAMED`, so a new county needs nothing.
- **Every other arrow at the top does the same** (James, 30 December 2026, on a ghost opened from Your Haunted Isles: "when I went back, it only had places"): a place in the map's panel, a place's own page, a trip, a tale, and Places when it opens on favourites. It names the page they were really on: a place, a tale or a custom by its own heading. `whence()` and `Came()` in `js/nav.js`. A new page with an arrow needs nothing if its link is one of those that `whence()` listens for.
- **The bar at the bottom is about what's on the screen.** On a suggested trip it's the suggestion, with "Make this a trip", until somebody adds one of its places. Then it's their trip, and "Add the other 4" is beside the list. A theme has no bar until then. (James: "Surely it should change contextually based on what is shown?")
- **The picture on a trip's cover is by candlelight** (grey, with amber laid over it, `.tp-cpic` in `css/trip.css`), so that it's the front of the trip and not the same picture that comes again at its stop.
- Old links to trails (`trails.html#edinburgh`, `index.html#t-kentcoast`, `plan.html#from=`) and to the old rows on Places (`places.html#t-road`) go to the theme that took their place: `WENT` in `js/pics.js`.

## The scariest places

`scariest.html` is in the main bar and is built from the gradings. The five faces are the filter. Every graded place shows a slim strip under its opening line, which is not a link.

## Pictures

Each photograph is kept three ways: `.webp` (shown), `.jpg` (the fallback) and `_t.jpg` (the small one, shown behind while the big one arrives). **On a card there's nothing behind** (29 December 2026): the small copies were all fetched before the first real picture, and Places took over nine seconds on a slow phone. A card has a dark colour from its own picture until it comes. A phone gets the 640 copy (`_m.webp`), and a sharp screen on a computer gets the full `.webp`, because a tall card cut from a wide picture was soft there. It's `pic()` in `tools/places.py`, and the same in `js/places.js`: use those for any new card. `js/pics.js` tries a failed picture again by itself, and `sw.js` keeps pictures and sounds on the phone. If a picture is replaced under the same name, raise the number in `sw.js`.

**No picture on a white background** (James, 28 December 2026: "they jump out too much compared to the rest of the site"). Old engravings, drawings and book pages go on cream, all the same shade: `python3 tools/paper.py NAME` as soon as the picture is in `img/`, before `focus.py`. Use `--ink` for black ink on yellow paper. The ink stays dark. Photographs are left alone, unless a thing was photographed on white. `check.py` stops on a picture that looks like ink on white; if it's a photograph with a pale sky, put its name in `photo` in `content/paper.json`.

**Which picture goes first** (James, 26 December): the spookiest or most atmospheric. Mist, dusk, bare trees, stone and ivy, an old black and white. Woods and green are fine. Not a blue sky at noon, a party, a car park or the middle of a town. Where there are several good ones, three to five at most, each with its credit. Never add a poor one for the sake of it.

**Several pictures of one place** (James, 26 December). They're swiped through at the top of the entry, with dots under them and arrows on a computer, and the same when one is opened large. In the place's file, `im` is the first, the one shown everywhere else on the site. `im.x` is a list of the others, each with `f`, `w`, `h`, `c` and `cap`, and `im.cap` is the first one's caption. `content/places/leeds.json` is the one to copy.

- **Three to five at most, counting the first,** and one is fine. The spookiest goes first: mist, dusk, an old print, bare trees. A sunny one goes last, if at all.
- **Each one shows something new:** inside, the thing itself, the way in, the view from where people stand, how it looked long ago. A dull one is worse than none.
- **A caption is a few plain words saying what it shows,** true to the picture. The credit follows by itself, so keep the name short.
- **Old engravings are in the county histories on archive.org.** Look for the pages with almost no words on them, next to the pages about the place.
- A picture that the words talk about stays beside those words, in `ex`.
- Each needs its `.jpg`, `.webp` and `_t.jpg`. When the first one changes, write its line in `content/alt.json` and run `tools/focus.py` with its name.

**Each one fills a square, cropped round its best part** (James, 26 December: "increased each image in size to fit the square frame... adjusted them for the best crop within it. And then ones that didn't work you could keep how you've got them").

- **Choose the crop for every picture, the first one and the others.** `python3 tools/focus.py NAME` guesses, and `content/focus.json` holds it as [across, down] in per cent. Then look at it square and put it right by hand: the building, the face or the stone has to be in it, with nothing important cut in half. Most of the guesses need moving.
- **`"whole": 1` on a picture shows all of it,** over a soft copy of itself. It's for anything with writing on it, a print where the story runs right across (the Henham serpent facing the crowd), and a view so wide that the thing you're looking for would go. If the crop loses what the picture is for, use it. Otherwise fill the square.
- Tapping a picture always shows the whole of it. On a computer's page the frame is wide, so everything there is shown whole.
- A crop makes a small photograph softer. Under about 400 pixels on its short side, look for a bigger copy or leave it out.

The captions share one space, so nothing jumps. The next picture is fetched just before it's wanted. It's `several` in `js/entry.js`, and "several pictures of one place" in `js/ui.js` and `css/base.css`. Short hauntings and old stones still show a second one under their words (`Entry.rest`).

The ghost face and the picture of the place on a place page are information, not links.

## Pages must never arrive empty

- Anything that can be written into the page by `tools/pages.py` is (the themes are). Lists that are too big for that ask for their file with `Get()` from `js/pics.js`, which tries again and says so if it fails. Never use a bare `fetch` for a page's main content.
- `sw.js` always asks the site first and keeps the last good copy for when the connection drops.
- After publishing, open every page on the live site, not only the one that changed.

## Working with James

- He reads it on his phone. Publish as things are finished.
- When he asks a question, answer it and think it through before building anything.
- A change of voice is tried on one or two pieces in the chat before it goes near the rest.
- He looks at everything on an iPhone. Try new layouts at 320 and 390 wide with the longest words that will ever go in them. On 26 December "Lincolnshire" broke in two beside the county map.
- When he changes a rule, change it here in the same turn, and take out the one it replaces.

## Photographs of the ancient sites and short hauntings

`content/photos.json`, one line each: `place` (the site's id), `f` (the file's name, `an_<id>`, kept three ways like any other), `w`, `h`, `c` (who, licence, link) and, where there is more than one, `x`: a list of further ones with a `cap`. Until a real one turns up, a place shows a woodcut of its kind (`img/wood_stones`, `_mound`, `_fort`, `_well`, `_tower`; drawn by `tools/woodcuts/scene.js` and then `cut.py`), with no caption or credit, which is how it is told from the real old pictures. A short haunting that isn't a castle can say which in `wood`. Fifteen have only that: Badshot Lea, Ballinran, Battlegore, Breeny More, Carntierna, Carricknagat, Carrigaphooca, Castletimon, Dún Ailinne, Forteviot, Moytirra East, Slievenaglasha, Sperris Quoit, St Cuan's Well and Portlick Castle.

## Pictures kept ready

- **Drawn woodcuts of places** (no caption): `wood_stones`, `_mound`, `_fort`, `_well`, `_tower`, `_inn`, `_house`, `_church`, `_wood` (a road through a wood), `_bridge`. For a short haunting put the last word in `wood`, as in `"wood": "inn"`. There are four of each, and an orchard on its own: `wood_inn` is the first, then `wood_inn2`, `wood_inn3` and `wood_inn4`. A place with no picture is given one of the four by its id, so neighbours don't all look the same. To choose, look at them and use the number (`"wood": "inn3"`, or `"f": "wood_inn3"` for a place with its own entry). 2 to 4 are: stones, a trilithon, a row, one tall stone; mound, a long kerbed barrow, a dolmen, a small chamber; fort, three hills; well, a well house, a roofed spring, a winding well; tower, a keep, an abbey window, two broken towers; inn, timbered, thatched, a coaching inn; house, a Scottish tower house, a mansion, a gabled manor; church, a spire, a chapel with a Celtic cross, a ruin; wood, a bend, an avenue, a signpost at a fork; bridge, two arches, stone slabs, a packhorse bridge. More are made with `tools/woodcuts/scene.js` and `cut.py`.
- **A caption shows even when there's only one picture** (since 28 December 2026). Before then a single picture showed its credit and dropped its `cap`, so nobody saw "It isn't Crowell Hill". The credit comes straight after it, so don't say the same thing in both.
- **A woodcut of a place's own.** The first two are `wood_combwell` and `wood_burton`, and James liked both.
  - **What to draw:** the odd thing in the story, not only the building. Combwell is the statue that frightened the servants, and Burton is the minister leading a dead neighbour to the church door while two men can't move.
  - **Only what is known.** Read the accounts again for what things looked like, and look up what was standing at the time. At Burton the west doorway is the one part of the church that was there in 1631, so that is what is drawn, and the rest is kept plain. Where the accounts disagree, draw it so that nobody could say which is right. Old photographs that can't be copied can be looked at, not traced.
  - **How:** a new scene in `mapO` in `tools/woodcuts/scene.js` (10 to 17 are there to copy: Combwell, Burton, Charing, Eastry, Woodham Ferrers, Broadwater, the Six Hills and the woe-water), a camera for it, and its moon, name and any light of its own in `cut.py`. In an empty folder, run `node scene.js 12.0 1600`, then `python3 cut.py NAME`. The materials: 1 ground, 2 stone and cloth, 3 and 7 black, 4 roof or yew, 5 white, 8 a pale sheet.
  - **Look at it large, and small, and beside the others.** One pale thing on black, or one dark thing on a light, holds up at 48 wide. Faces that are modelled come out as skulls, so draw a living person's face by hand in `cut.py`. If it looks like another one, change the light or where it's seen from.
  - **Save it three ways** as `img/wood_NAME` (`.jpg` and `.webp` at 960 by 720, `_t.jpg` at 360 by 270). In the place's `im` put `"own": 1`, no `c`, and a caption in `cap` that says what it shows (James, 27 December 2026: it should say what it is, and not just that it was drawn). The page puts "Drawn for The Haunted Isles" after it, so nobody takes it for an old print. `check.py` stops without the caption.
  - **It stays in `content/wanted.json`.** When a good photograph turns up, that goes first and the woodcut moves down into the story.
- **Real old prints on the same parchment** (always with a caption, who made it, when and the book): `content/oldprints.json`. Witches, fairies, a goblin, the devil, a dragon, a giant, a hag and Death. To use one, copy its line into a place's entry in `content/etchings.json`. `tools/woodcuts/lay.py` lays any other old print on the parchment.

**Every caption stands by itself** (James, 24 December). Whoever reads it may not have seen the one beside it, and may not know the story. Say who the people are, where it happened and what story it belongs to. Never "the same witches", "again", "another one" or "there was already a second part", which only make sense to somebody who knows the rest.

## The almanac

`almanac.html` took the calendar's place on 28 December 2026 (James: "Do them all... Let's just get it on and live"). `calendar.html` passes people on, with whatever was on the end of its address.

- **What is where.** `js/almanac.js` finds what belongs to tonight, `js/sky.js` is the moving picture and its weather, `js/heavens.js` works out the sun and the moon, and `tools/almanac.py` writes the old days on the page and `data/almanac.json`. The wheel is still the calendar's: `js/year.js` and `content/calendar.json`.
- **Only what's coming up** (James, 28 December, 14:08 to 14:12: "Otherwise, where's our time and place thing gone?"). The page has the next three old days, and up to five things coming round, nearest first when there's a town or county. **With no town it's never empty:** four ghosts that are out, different every night. The weather's credit is small, at the foot. **The order** (James, 30 December, 17:49 and 17:51): the old days, what else is coming round, the thing that somebody kept, then one heading for where they are, "Out in Sussex tonight", with the first as a big picture. A story that goes with the weather only takes that first place if it's in their county, or within 15 miles of their town, with a small "For a foggy night" on it. There's no weather heading. **Nothing is on it twice.** The full lists are on the page but hidden, because the wheel reads them: never show them again. Turning the wheel to an old day tells it there and then, with nothing to tap through to. Headings aren't labels, such as "Every night with something on it".
- **The night you were born** gives a mark (the week, the sun's sign and that night's moon), the old lore with its sources in a comment, and the ghost that comes back nearest to their birthday. "What's been about in your time" was taken out on 30 December 2026 (James, 23:14: "it's a bit detached from your own details"). Nothing they put in is kept or sent unless they press the button under their mark.
- **Keeping the mark** (James, 30 December: "I prefer the keep this option in the almanac"). It's never asked for on the join form. It's offered **straight under the mark, before anything's said about it**, and names the account on the button (James, 09:03, couldn't find it when it came after a paragraph), and somebody with no account joins and comes straight back to it. Then it's by the date at the top, on Your Haunted Isles, and in the small line about the sky (`yours` in `js/almanac.js`): their birthday and the days before it, the night each month when the moon's the shape she was, when she's in the same sign, and now and then the old belief if they were born at an hour or on a day that lets them see the dead. The drawing and the keeping are in `js/mark.js`, and `mark()` in `js/account.js` keeps it on the account's own record with their town. **Nobody under 16 is offered it.** It says only what's true of that night.
- **The signs in the sky** are `SIGNS` in `js/sky.js`: faint, behind the cloud, never the six-pointed star. **There's no drawn stand-in for the paintings any more.** Until they've come it stays dark.
- **The etchings and the handwriting** go through the filter `etch` (`tools/almanac.py`), which wears them away. The hand is La Belle Aurore. How deep it is changes: a night that's near is firm and one that's weeks off is faint, and so is the sun or the moon when it isn't up (`deep` in `js/almanac.js`). **The words under a scratching say who did it, where and what for,** so that they make sense to somebody who has never heard of it (James, 28 December, 14:46, on "They're carrying straw up to the top of the wheat field").
- **The old days hang off a clog almanac** (`stick` in `js/almanac.js`): a notch for each night, a deeper one for Sunday, the nearest day biggest. **The handwriting is only for the old days** and the name on somebody's birth mark. The things that people kept (`content/marks.json`) each have a photograph of the real thing and ordinary type, so that the two are never mistaken. There are 41, one a day in the order of the file, so keep two that are alike well apart (James, 30 December: "a big bank of them"). `wx` brings one with a kind of weather, and `on` is for one that has its own nights. A new one needs a photograph that can be used, with its credit, saved as `img/alm/mark_<k>.webp`, and a source for every fact (James, 28 December, 14:55 and 15:46).
- **The lantern on the post** is lit when there's a reason for it: fog, thunder, snow after dark, the night of an old day, and about one other night in four. Never in a high wind (James, 28 December, 18:11).
- **Nine nights have something of their own in the picture** (`NIGHT` in `js/sky.js`, chosen by `FX` in `js/almanac.js`; James, 28 December, 18:31): Halloween, St Mark's Eve, Midsummer Eve (fires in Ireland), Beltane Eve, Twelfth Night, wassail, Christmas Eve, New Year's Eve and Bonfire Night. Each comes from what the day itself says. Only after dark, never sudden, and only the big nights.
- **To try the weather and the light:** `almanac.html?try` on the test site has buttons for them. It never shows on the real one.
- **Say what the day is first,** then what people do. Somebody who has never heard of it has to know by the end of the first sentence or two (James, 28 December, 16:58, on the candle burns: "utter gobbledygook").
- **The sky is heavy at every hour, and a little less in snow** (14:56, 16:59 and 17:22). The weather is dimmed to go with it (`FX` in `js/sky.js`). It's darkened in `build()` in `js/sky.js`, not in the painting.
- **An old weather saying comes under the intro, and only when it's going to be right** (James, 30 December, 17:14). Each has what has to be true of the hour, the sky and the forecast (`saying` in `js/almanac.js`), so "Red sky at night" needs a clear sunset and a dry day after it. If none fits, there's none. A new one has to be a real saying with a source, and its line underneath never argues with it.
- **Nothing on this page snaps into place** (James, 30 December, 09:03: "too harsh"). `soft` fades a part in only when what it says has changed, `fade` always does, and `glide` moves the page. Use them for anything new.
- **The intro goes by the night** (James, 30 December, 09:00: "let the night decide"). **An old day** is told straight under the date. **A ghost with a night of its own** comes next: one that comes back on that date or was seen on it, in the calendar's own words, so a calendar line for a haunting with an exact day has to make sense with only its name, place and date above it (`ghost` in `js/almanac.js`). **Every other night** is the night outside, two sentences at most, from the light, the moon and the weather where they are, and what to do about it (`outside`). Each follows its thought to the end: a bit of weather and then an order is "too chopped off" (James, 30 December, 09:39). It replaced a paragraph about the sun, the moon and moon lore, which James wasn't happy with. Where the sun and moon are is now one small line under the signs (`heavens`), and so is what a kept mark has to say. Nothing at the top is said again on the wheel, in What else is coming round or over the weather's story.
- **An old day that leads to a place says what happens there that night** (`say` in `content/olddays.json`), with the link inside the words. Never a bare place name: under Christmas Eve, "South Cadbury: Cadbury Castle" made James ask what the relevance was (30 December 2026).
- **Counties** for the town box are in `data/counties.json`. The box is straight above Out tonight, which becomes Out in Kent tonight, and Not in Kent? Change it is under that list. It has to sit by what it changes: under the wheel it named Kent above a list from Gower and London (James, 30 December 2026: "it's not anywhere near anything to do with Kent!!"). The wheel stays high on the page: "one of the best bits on the site".
- **To look at another night:** `?on=10-31&hr=23.5&wx=snow&town=Galway`. `wx` is fog, thunder, rain, snow, wind, clear or cloud.
- **The old days** are in `content/olddays.json`, and the top of `tools/almanac.py` says what each one has. One gets in if people did something about it at the door, the hearth or in the field, and something was thought to be abroad. It needs a source. It's told as if it's still going on, and it goes by the name it has where the reader is. A new one needs a drawing in `M`. Leave out names from the last century: Mabon, Ostara, Litha.
- **The pictures** are James's: one place at four times of day, and with snow. He painted the day one with snow, and `tools/almanac/snow.py` lit it for the other three. `tools/almanac/cut.py` cuts each into layers. The originals are on the branch `claude/almanac-pictures`.
- **The weather** is MET Norway's, asked for only once a town is given, and kept for half an hour at least. Its credit has to stay. A place that belongs to a kind of weather goes in `WX` in `tools/almanac.py`, once its story has been read, and only if it wouldn't have happened without that weather.
- **A ghost with a night of its own** is left out of "Nearest" on every other night. That comes from the calendar.

## Files and their marks

`tools/build.py` ends by marking every script and style sheet a page asks for with what is in it (`js/nav.js?v=1a2b3c4d`, from `tools/stamp.py`). The mark keeps a page and its scripts together on phones that have an older copy. So: change a script, then run `python3 tools/build.py` before publishing, even if nothing else changed. Never write a `?v=` by hand. `tools/check.py` says if a page is out of step. **The map's software is our own copy** (`js/maplibre-4.7.1.js`, `css/maplibre-4.7.1.css`; James, 27 December), so that the map doesn't wait on another company's server. It has its version in its name and no mark, and phones keep it. To change the version, add the new files under a new name and change the name everywhere it's asked for: `index.html`, `js/`, `tools/`.

## Pages for search engines

- `build.py` writes a page for every place at `places/<address>/` (`tools/places.py`), with the same words as the panel on the map. Never edit those pages by hand.
- `content/slugs.json` holds each place's address. A new place gets one by itself. Never change one that is live, even if the name changes, because other sites link to it.
- `content/search.json` holds the title and description that Google shows for each place. Write them last, when the words are finished, and never think about them while writing. `check.py` stops if a place has none.
  - **Title:** name, county, colon, then a short reason, in about 60 letters: "Combwell, Kent: the statue the servants didn't like". "Ghost" only where there is one. The site's name isn't added.
  - **Description:** one or two sentences, 105 to 165 letters. Say where it is and what happened, and stop before the ending. Everything in it has to be true to the entry.
  - A place with a Fireside tale: the tale has the story's name, and the place's title says where it is, so that the two don't compete.
- `content/dates.json` holds the day each page's words last changed, for the sitemap. `build.py` keeps it. Never set a date by hand.
- `404.html` is the page for a wrong address, made in `tools/pages.py`.
- `content/titles.json` holds the titles (and a few descriptions) that search results show for the other pages. They are not the headings on the page. A new told story needs a line there, or it uses its own title.
- A link to a place in a list goes to its page and carries `data-p`, and `js/nav.js` opens it on the map when it is tapped.

## County pages

`counties/<id>/` is made by `tools/counties.py` from two files in `content/counties/`: `<id>.json` (title, desc, the opening, the groups, the days out and the list of lines) and `<id>.shape.json` (the outline, as map coordinates). Everything but the opening comes from what is on the map. A new place in the county turns up by itself, with the group it is nearest to, and `check.py` says so until its id is put in a group. Short hauntings, old stones and crop circles in the county turn up by themselves as well. New lines have to be added by id. The map is the same one as on the front page (`js/light.js`, `js/mist.js`), so a change to its look there changes both. Everything outside the county is dark and has no lights on it (`cut()` in `js/county.js`). The roads, leys, short hauntings and crop circles are folded away, with their words in the page for search engines. A crop circle has an address of its own on the main map, `index.html#c-<lon>,<lat>`. The address never changes once it is live. A county needs five full places before it gets a page.

**Starting a county** (James, 26 December): one opening paragraph and nothing else written, so that a county can go up without a lot of back and forth. The rest comes later.

**It's an overview of the county, and Galway's is the one to copy.** It starts on something that's true all over the county, what people there believed or what happened to the place, and then says what runs through its stories, so that somebody knows what kind of dead they're going among. **It never tells one story step by step.** Each story gets a phrase or a sentence, enough to make somebody want to open it, and each one shows something new about the first line and doesn't only say it again. It isn't a list either: every sentence has to follow from the one before. This replaces "tells one thing, at its own pace, until it's finished" (James, 27 December, 19:07, on a Galway opening that was one man's story from start to finish: "way too detailed. It should be an overview... set it up and describe the themic parts of the story not the steps"). The openings that are live already stay as they are. It's written with the skill `haunted-isles-write`, from the accounts, through all five passes and both readers, one county at a time. It isn't a shorter version of an entry, and no length is set. One paragraph is the rule. If a second is worth having, as in Galway, it goes under the map, so its first sentence has to make sense without the paragraph above. The first nine were drafted all at once out of the entries, then cut down and patched, and he called them "terrible". The next two, a sentence each, "still read like they've been compressed". The best things in the ones that replaced them came from the accounts and weren't in our entries: the maid in Mary King's Close who was told that she'd have more company than herself, and the people at Cadbury who wished that a railway would go through the hill.

In `content/counties/<id>.json` that is id, n, ends, nat, title, desc, img and `open` with one paragraph. Leave out `groups` and `lines`: the places then go by kind, and the lines are the ones that cross the county. Add the outline (`<id>.shape.json`) and take the still. The rest can be written later. Only counties with five places or more, never a thin page.

**Writing the rest of a county later, only if James asks** (26 December, on Kent): the first paragraph is still the overview, then two stories under the map come together to prove it, so that a reader can see why they're side by side. "Great, okay, that works" was the coach and the Grey Lady, both at Oxney Bottom. Four versions went wrong first: a list of stories in a row, a clever line joining several together ("really abstract"), and two stories joined only by a road.

A county with its two files turns up by itself on the map at the top of Places (`tools/isles.py`, with the outline of the isles in `content/isles.json`), in the names under it, and first in the search there.

A county page shows a still of its map until the live one has loaded. Take it again with `tools/still.py` when a county gets new places.

## Old customs with a page of their own

`content/customs/<id>.json` makes `customs/<id>/` (`tools/customs.py`). Wassail is the first, asked for by James on 27 December 2026, and is the one to copy. It's told like a Fireside tale, with the same engine (`js/story.js`), and ends on the next time it's held and the way to a ticket. It isn't a Fireside tale: those have nothing to sell in them.

- **It belongs to the Calendar** and isn't in the menu. The ways in are a card at the top of its month on the Calendar, a card on each place in `places`, and a card on the county page of `event.place`. With `event.soon`, a few words for the heading, the same card is on Trips, on Places and under the wheel on the Calendar as well, until the day after `event.day`, when it goes by itself (James, 27 December, 16:21). Take `soon` out, or change it, when the next date goes in.
- **The address has no year in it.** The date, times, price and ticket link are all in `event`. The day after `event.day` the page says by itself that it has been, and the ticket line on the first screen goes. Put the new date in when it's announced, and change the place's own words, its visiting note and `content/calendar.json` as well.
- **Anybody who holds the event is named and linked, and the story is ours.** If a page is ever paid for, it says so.
- **Its card answers a finger at once** (James, 27 December: "really unresponsive"). It lights up when it's touched, and `Tales()` in `js/pics.js` fetches the page as the card comes near the screen. The picture sits at the top of the card, with the men's heads clear of the words.
- **It has to be light enough for a phone.** The first version crashed James's. Its scene has a file of its own (`js/orchard.js`): what keeps still is drawn once and laid down whole, glows and fire are pictures made once, and no more than twelve pan sounds play together. Measure a change with the processor slowed four times.
- **What made it heavy, here and in the Fireside tales** (James, 28 December 2026: "starting to give the iPhone processor a lot of grief", and "check the other stories for the same things"). All nine share `js/story.js`, so a new tale gets all of this by itself except the first line.
  - **The wind, and any cave or music under it, is a file.** Run `python3 tools/bed.py` whenever a page's `bed` is new or has changed, and then build. `check.py` says when one is missing. Owls, thunder and wolves are still made live, so they don't repeat.
  - **There's one echo for everything.** There were two, and together they were most of what the sound cost.
  - **It draws twenty pictures a second,** and thirty only while the page is moving, or when a scene says that something is going fast (`quick` in `js/scenes.js`: Oxney's bus and coach).
  - **In the orchard the sky and moon are kept,** and done again only when the moon has moved.
  - **The story's own pictures come with the page,** as `.webp`. Then the list of stories. The map and the rest of the site wait until the last of the story is on the screen, because the Devon picture was waiting behind all of it.
- **A sound or a sight waits for its words.** `[[horn|one of them blew a cow's horn]]` brings `horn` in when those words reach the middle of the screen. The name is one of the beat's own, in `s` or `m`.
- **`"linger": 1`** keeps the picture on the screen after the words have gone up, and `"linger": 2` keeps it a little longer.
- `{"t": "beat"}` is a button that makes a noise and sends off whatever is in the tree.

## The site's icon

The spirit guide, on a phone's home screen and in a browser tab (James, 31 December 2026, 18:14). Home screens had the wailing ghost from 29 December till then, and he's still in `tools/appicon/` as `ghost*.svg`. **The tab's** (James, 31 December 2026: "a favicon that looks like the ghost icon of our spirit guide"): `favicon.svg` is the outline on his button (`button_` in `js/veil-guide.js`), as slim as he is there (08:23), with only the eyes a little bigger. `python3 tools/appicon.py` makes every size from them. Run it only when a drawing changes, then `build.py`, which puts a new mark on the icon's address so that browsers fetch the new one.

## The page at a wrong address

`404.html` is made in `tools/pages.py`; Gef is `js/gef.js` and `css/gef.css`, and his scream is `audio/gef.mp3`, made by `tools/scream.py`. The menu and the links stay hidden until he has come out. Holding the candle over him is enough, without a tap (James, 26 December): he speaks, the boards rattle at once, and he runs on. He comes half a second after "You asked", with no pause. If nobody touches him he rattles and calls after four seconds, and comes out by himself after about twenty. The same hunt is hidden in Gef's own entry (James, 26 December): a hole with eyes in it, straight after "you'd faint", in `js/entry.js`. `js/ui.js` opens it over the page, with a way to close it. Anybody without scripts gets a plain page with the links on it, and anybody whose phone is set to less motion has the links from the start.

## What is in a picture

`content/alt.json` has a line for every place's main picture, saying what is really in it. Search engines and people who can't see the picture read it. Look at the picture before writing it, and don't call it the place if it shows something near by. `check.py` stops at a picture with no line. `tools/build.py` makes the middle-sized copy for the rows (`_m.webp`) by itself.

**The spirit guide in Second sight** (he was an Easter egg until 30 December 2026, 19:30, when James said "it's not an Easter egg. I think it's too cool for that"). His button is `button_` and `summon` in `js/veil-guide.js`, `#gd-call` in `css/veil.css`. The plan to make him a pet is in the project, `claude/BRIEF-spirit-guide-pet.md`. What follows is from when he was a secret. **An Easter egg in Second sight** (James, 30 December 2026, 09:29: "I want him on the live site. For now he's an easter egg. We can loop it all together later"). `js/veil-guide.js`. Hold a finger on the ground in the picture and somebody drowned comes up there. Tap him to send him looking for a coin, one a night at most, or let him go. The round button scans him, with the same tag as any other ghost (`tie` in `js/veil.js`). A ghost that's been scanned can have its fare paid with a coin, and goes across, but never at a place where real people were killed or treated cruelly (the fourth mark in `content/ghosts.json`). He fades when he's left alone for about 80 seconds, and he's never on the screen with another ghost. **It's a secret:** never put it in a list, a count, an email, a share picture or the words on a page. A card only mentions a fare to somebody who has a coin. `veil.html?guide` on the test site explains him and has ghosts to try him on. The coin is kept on the phone, and joining it to the account isn't built. He's called the Sunken Wight. **His file is fetched after somebody has started,** through `#wightlib` in `veil.html`, so it costs nobody a wait. He never has words. His tricks are the list called `HABITS`, and tilting, shaking and stroking are `handled` and `petted`. How he feels about somebody is `mood()`, kept on their phone only. `fetching` is the light he fetches, and `copied` plays back a nod. **When he leads somebody he never leaves the screen** (James, 30 December, 19:52): `lead_` in `go`. If the ghost is out of the picture he waits at the side it's on, pointing, and goes on when they've turned round. He's only ever moved, never put down somewhere else. **After about four turns he's sick** (`sick` in `HABITS`), and spins within nine seconds of each other add up.

**The spirit guide is a pet** (James, 30 December 2026, 21:26: "start building it"). `js/veil-pet.js`, which `js/veil-guide.js` fetches through `#petlib` in `veil.html`. If it never comes, he works as he did before. Five things are inside him (`K.pet`: full, trust, wild, clever, and what he ate), kept in `hi-swimmer` on the phone. `did(k)` is everything that can be done to him, and `DOES` says what each changes. `shares()` turns three of them into eight sorts, and `look()` turns all of it into numbers from nothing up. **He's drawn from those numbers and nothing else, so never add a picture of a stage: add a number.** How he acts changes at once, and how he looks comes after (`chase`). **Limbs are `flesh` and `limb`, never straight lines** (James, 21:41: "I hate things that are like actual sticks that are just stuck on... weighted in the right kind of way, organically and naturally and jointed, and things fade out in the right way and dissipate in the right places and be solid in the right places"). They start broad inside him and end in mist, and the lights in them stay close together or they turn to beads. **Anything he says goes through `say`**, which calls him "it" until he has written his name on the glass, so write "he". Reading a place or a tale leaves its id in `hi-larder` (`Fed` in `js/pics.js`), and he eats those first. On the test site, press ? and then "Try every kind" to make him into anything. His button is at the top left and the compass is at the top right. **His menu opens in the middle, as the compass does** (`turn()` and `items()`; James, 31 December 2026, 07:17), and the ordinary controls at the foot are never swapped for anything (03:42). A new thing to do goes in `items()`, or under Play. What stops a game is in `#pt-chip` beside his button. The ring round his button is how full he is, and it's red when he's in a bad mood (07:19). The rest is in `#pt-sheet`; all of it says things in plain words (James, 22:31: "No one knows what that means"). **His button must always do something,** even when somebody's being led to a ghost. Food has to be caught, held and carried (`holding`). His companion goes its own way (`roam`). The husk's hands are put down on the real ground and stay there (`FEET`). Each sort has its own small noise (`NOISE`), and every noise he makes is pitched by `voice()`. **Messages in Second sight sit just above the foot of the page,** on the ground (22:40). `veil.html?pet=mean` opens on one kind and keeps nothing (`VIEW` in `js/veil-pet.js` has the names).

**The guide's scan, his collection and his account** (James, 30 December 2026, 23:25 to 23:26). Scan, in his menu, runs the light over him and brings up one tray (`ask()`) in the scan's lettering, with a colour for each reading, and the view moves up so that he shows above it. **It has the same three heights as the map's card** and moves the same way (`stand()`; James, 31 December, 03:44). There are no gauges on the page itself, and the big button at the foot never offers to scan him (03:45). **Collection** has the types he's been (`K.pet.own`). Choosing one sets `K.pet.form`, and he stays like that whatever he eats. `diet()` goes by the form, and `fedOn()` is always what he's really eaten. **Anything somebody does with him goes through `save()`, not `keep()`:** it sets `K.at`, which says that he's been looked after, and decides which copy wins on two devices (`guide()` in `js/account.js`, table `guide` in the database). Time going by only uses `keep()`. With no `K.at` he's new and untouched, and he's never sent, counted in the menu or shown on Your Haunted Isles. Naming him is done there (`guide()` in `js/ferry.js`), and he writes the new name on the glass the next time he comes up. Live since 31 December 2026 (James, 03:25: "Push live"). "Try every kind" and the `?pet=` links are on the test site only (`Veil.trial`), and there food comes back in under a minute, where it's twelve minutes on the live one.

**His food goes with where he's fed, and hauntings get into him** (James, 31 December 2026, 07:39 and 08:45 to 08:58). `js/veil-pet.js`, "where he's being fed", and `js/veil-land.js`, fetched once he's up.

- **Eight types:** sea, river, wood, hill, stone, road (towns), haunt and sky (after dark). `Land.at` finds the first four and the towns from OpenFreeMap and the height tiles; stones and hauntings are the site's own, within 450 metres. With no signal it goes by the nearest place on the site (`data/lands.json`).
- **When places are added, run `python3 tools/lands.py`.** It takes a few minutes and isn't part of `build.py`. Without it a new place still works, but it won't be suggested as the next place to go.
- **Out at a place there are five lights:** three of that place's food and two ordinary ones (James, 10:30). That three of them grow something new is said once, after the very first (`grew`; 10:29).
- **Three different places finish a type, one new part from each** (`PARTS`), and three lights from a place give the part. Two places count as different when they're two miles apart. Nothing he's found is ever lost. A place that has already given its part gives food and no new part.
- **Reading** about places can give one part of each type and no more (`READ`).
- **What's kept where:** the names of the places go with him to the account (`parts`). Where they are, to about half a mile, stays on the phone (`hi-been`). The privacy page says so. If either changes, change the page.
- **Two phones on one account** add up: `gather` in `js/account.js`.
- **His companion goes off now and then** (James, 31 December, 12:17: "The pet needs to run or wander off occasionally"). `OFF` says how far, how fast and for how long for each sort, and `leave` starts it: about every one to two minutes, into the distance or right out of the picture, a look round, and back. The beast slips its chain. It doesn't go during Targets or while it's being stroked, and calling Targets fetches it back. A run can have all four feet off the ground, but a leg still never stretches.
- **Down a line and back** (James, 12:43: "If you're near a ley line or road can it run off down it out of sight and come back?"). Where a ley line, old road or hollow way that's showing passes within 250 metres, it goes that way four times in five (`track`, `RUN`), with a light on the line behind it. Nothing is said when it goes (James, 13:14: "We don't need a message saying about where it's gone"). Lines are seen from the height on the dial and he isn't, so it comes down on to the line as it gets there (`PAL.low`), and is drawn bigger far off so that it can be seen (`PAL.big`). The lost child doesn't do it.
- **Getting a light into his mouth is easy** (James, 15:26: "there was a lot of points where it wasn't connecting with it"). Anywhere on his face will do (`gape`, `reach_`), his mouth stays open as it comes, the last bit is drawn in, and letting go close by feeds him. Only when he's full, or hates it, does it have to be held there.
- **Fed when he's full** (James, 31 December, 11:02: "Make them bloated and sluggish if over fed and a bit belchy"). Feed has to be pressed twice. Each light then goes on his belly (`belly`), and the third makes him sick. `heavy()` slows everything he does and has him dozing in place of playing, and he belches with a puff of what he last ate (`belch`). It's mostly gone in a day or two, and doesn't change his type or his temper.
- **At a haunting he can come up once its ghost has been scanned** (`beside_` in `js/veil-guide.js`; James said yes to it, 31 December, 10:38). He stands well to the other side of the picture from the ghost, and moves over if it does. Before the scan he says to scan it first.
- **His companion has a real body** (`BEAST`, `walk`, `beast`, `bird`, `child` in `js/veil-pet.js`). James, 10:40, of the first ones, which were flat and squeezed: they "are cheating their movement by stretching and condensing them". So bones never change length, a foot stays where it's put until it's lifted, it only goes the way it faces, and it turns by walking round. Never scale one to turn it. It can be stroked as well (`palRub`), and each takes it differently. The beast on the chain takes a few strokes to come round.
- **Hauntings** (`omen`, `SPELL`, `WAYS_`): what's seen there (`content/ghosts.json`) says what he turns into for three days: a monster, scared, sad, a pest, silly or marching. He keeps one habit from it (`quirk`). Where somebody real was killed or treated cruelly he only goes quiet.
- **A new part or type** needs its look (`bitOf(kind, 0 to 2)`), its portraits in `img/guide` (kind1, kind2 and kind, calm and cross) and a shape for its food (`FOOD`).
- **To try it:** on the test site, his menu, Scan, "Try every kind", then "Pretend you're out somewhere".
- **Of his never dying,** the words are "He never dies (again)" (James, 09:18). Put "(again)" in wherever the instructions say it.

**Targets, his third game** (James, 31 December 2026; the third go at it, after his note at 08:57: an old rifle range, no rounds, "a bit like a fidget toy"). It's `knock` in `js/veil-pet.js`.

- **It has rounds and an end** (James, 31 December, 11:03: "the round of targets needs to end. Look at this objectively as something isn't right with this one", and "boundaries and constraints create a sense of fun"). Six targets and nine lights. Clear them and the next six are further off, smaller, move more and want better aim (`stock`, and `help` and `astray` in `fire`). From round 3 there are eight lights, and from round 5 seven. Out of lights, what's left drops, and it says how many rounds that was and the best so far (`p().range`), with Play again and Finish. This replaces everything he said about lights that never run out.
- **It ends as soon as the last light has done its work** (James, 31 December, 15:15: "it needs to finish quicker when you're all out of bullets, because you're left wondering what you're doing"). A light in the air counts until it has hit something, landed, or been up for 1.6 seconds. About a third of a second later a card (`#pt-end`, made in `told_`) says "Out of lights", how it went, and Play again or Finish. It doesn't wait for a light to stop rolling, or for the companion to bring one back, and one brought back after the end does nothing (`save_`).
- **The range:** six lit targets (`SET_`), floating, in five rows from 8 to 38 metres off (`ROWS`: how far, lowest, highest). They sway to and fro and stay down once hit. Half have something in them: skull, bottle, bell, crow or turnip lantern. A new one goes in `KIND`, `BITS`, `NOISE_` and `LOOK`.
- **Flicking:** the lights that are left are the count, so there are no numbers on the screen. One leaves as the finger goes and not when it lifts (`drag`, then `fire`), at 34 to 60 metres a second. The line of the flick picks the target and how hard it was settles ties. A flick that's a bit off is put about four fifths right.
- **A hit:** a ping, each row on its own note, and the light comes off the face at an angle, so it can knock down another. The target flips over and falls.
- **It stops by itself** after four minutes with no flick, or one minute once it's over.
- **He can still be stroked** while they play, and now and then he eats a light. His companion saves one missed light in each round (`stray`, `save_`). It used to fetch them all, which made no sense while they never ran out (James, 10:42).

**Incoming, his fifth game** (James, 31 December 2026, 19:08: "He has a bunch of lights in his hands and he throws them at you, and you have to tap those lights as they come towards you, and they get faster and more of them"). It's `js/veil-hurl.js` (`hurl`), fetched like Targets, through `#hurllib`.

- **On the glass, not in the land.** A light goes from his hand, wherever that is on the screen, to a place a thumb can reach. All of them come from in front, so nobody has to spin round.
- **It ends at three hits,** with the card that Targets has (`endcard` in `js/veil-pet.js`, for any game). The best is kept as `hurl` beside `range`.
- **It gets harder with every light:** `lv` goes up by one for every three or four thrown (it was seven, and James found it "too simple for too long", 21:12). `trip` is how long one takes, `wait` is the gap between them, and `wind` is how many go at once, up to four. There's a short breath after every 18.
- **Only the lights are to be tapped.** From about the sixth, one in five or so is something else: a skull first, and then a crow, a toad, a spider or a dead man's hand (James, 21:13: "Can we have a few things other than skulls as well"). Tapping one is a hit, and leaving it alone costs nothing. They're there so that nobody can win by hammering the screen. A new one goes in `ODD`, `LOOK`, `CRY` (its noise), `SPINS`, and the list of what each does on the glass in `draw`. They're solid with a pale edge, so that none could be taken for a light.
- **`WAY` is how each sort throws:** how high, how fast, how often, how far it bends, and how often he only pretends. The thief pretends most.
- **After a hit nothing else counts for 0.8 seconds,** so one volley can't end it. Opening his menu stops the clock.
- **Taps are heard for themselves** (the `pointerdown` at the foot of the file), so two thumbs work, and nothing else on the picture hears them.

**He, she or it** (James, 31 December, 10:29: "needs to be consistent across messaging once allocated"). Write everything about him as "he" and put it through `who()` in `js/veil-guide.js` (`tell_`, `say` and `el` do it for you). It's what they chose with his name, or "it" until he has one. The ferryman is always "he" and doesn't go through it.

**Pictures of the ghosts they've scanned** (James, 31 December, 15:38: "Ghosts we've scanned in the account haunted isle page should really have an image of them"). `show` in `js/veil-reading.js` draws each one with the same code as Second sight, and fetches it (`#ghostlib`) only if there's a ghost to show. `FIT` is how each kind sits in its frame, so a new kind of ghost needs a line there.

**Sick from spinning** (James, 10:33). About three and a half turns, in one go or close together, and he's sick a moment after. After five and a half he won't go round any more. Turning him like a top counts for far less (about seventeen turns, and not twice in two minutes), because a quick stroke can set it off and it had him sick "all the time" (15:30). `wound` has a sign, so he winds up the other way when he goes left. `ailing()` is true while it lasts, and a lean, a step or a finger doesn't stop it.

**His voice** (James, 31 December 2026, 15:42 and 16:13: "a few different noises depending on their mood, temperament and the type of ghost"; the hauntings keep the one breath they have for now). `js/veil-voice.js`, fetched through `#voicelib` when he first comes up. Each part of him has one job: what he's like is the throat (`THROAT`, in four families: warm, threatening, nervy, withered), his mood is the way he uses it (`PHRASE`: content sinks, wanting something rises, cross is short and hard, frightened is broken and shakes), what he's fed on is round it (`ROUND`), and how big he is is how deep it is. `feeling()` in `js/veil-pet.js` says which mood, and `speak()` says when. A new sort needs a `THROAT`, a new type a `ROUND`. Low and set back, never a wail, a loop or a beat. **Something a phone can't play below about 180 needs some of it higher up.** To hear each: his menu, Scan, "Try every kind", "Hear his voice". **When he comes right up and shouts** (James, 31 December, 18:17: "that should vary based on the type of ghost and its behaviour and mood as well"), each sort has its own way of doing it: `LEAP` in `js/veil-guide.js` is how he moves and `SHOUT` in `js/veil-voice.js` is what it sounds like, timed together, so change them together. His mood is the one he was in before they started poking him (`MAD.mood`), and what he's fed on is in the noise. To see them: "See him shout at you", in the same place.

**What Second sight fetches, and when** (James, 31 December 2026, 16:12: "load things in an order that helper make things load quicker based on context"; 17:08: "make sure things continue to load in the background so it's contextual and ready when needed"). `js/veil-later.js` brings things. `ahead()` puts one on the phone without running it, `get()` runs it now and goes in front of everything. `coming_()` in `js/veil.js` and `next()` in `js/veil-pet.js` say what's next, one at a time:
- **Somebody with a guide:** he comes while they're on the first page, once the page has what it needs.
- **Somebody who hasn't met him:** the hills and the ground first, and then him.
- **After him:** his tray, voice and companion. Once he's up and the line's good, the games, the photo and the minecart. Opening Play puts the games first.
- **A slow line:** only him, his tray, voice and companion. **Moving fast, or a phone saving data:** nothing till it's asked for.
- **The sacred geometry scan** (`veil-scan.js` and `veil-eye.js`) comes once the ground's there, or when it's pressed.
- **His button is the page's own** (`knob()` in `js/veil.js`), so it's there before he is. Pressed early, it glows and he comes as soon as he's here.

**A new thing that isn't needed at once** gets a `<link rel="later">` in `veil.html`, a place in `next()`, and its name in `LATER` in `tools/heavy.py`.

**The pet is in five files.** `js/veil-pet.js` has what he's like, his looks, food, menu and jar. `veil-sheet.js` is the tray and the collection, `veil-pal.js` his companion, `veil-range.js` Targets, `veil-name.js` his name on the glass. They share one set of things through `bridge`: in those four, what can change is written `PET_.name`, so there's only ever one of it. If one of them needs something else from `veil-pet.js`, add it to `bridge` and to the list at the top of that file. Never take a copy of something that changes.

**A photograph with him in it** (James, 31 December 2026, 13:51: "take a selfie with it, or be able to take a picture of the environment behind it with it. So strip out all of the other options on the screen and all the other visible artifacts, just the ghost and yourself or the background behind it"). Take a photo, in his menu. `js/veil-photo.js`, fetched through `#photolib` in `veil.html` when it's first pressed. `shooting()` in `js/veil.js` turns the camera round, and puts it back on or off as it was afterwards. While `SHOT` is set, `draw()` draws him and nothing else. `pose()` in `js/veil-guide.js` keeps him where a finger has put him, whatever the phone does, and only lets him do the tricks in `POSES`, which don't take him off the picture. `body.ph-on` hides everything else by default, so a new button needs nothing done to it. The dark sheet over the camera is much thinner here (`TINT`, the same on the screen and in what's saved), and the picture is darkened a little round him so that he shows in daylight. What's saved is what's on the screen, a selfie the way round it was seen, with nothing written on it. It isn't kept or sent anywhere. **Nothing but him is drawn while it's open** (James, 31 December, 17:08: "The camera / selfie is well janky!"): the land isn't, and between one drawing of him and the next the sheet he's on is moved with the finger (`follow()` in `js/veil.js`). `develop()` draws him once at the camera's own sharpness for what's saved. He only sways till he's tapped.

**What Your Haunted Isles says about the guide** (James, 31 December, 14:45: "covers all of the right things in the right way around collection jars, coins, anything else to do with your ghost"). `guide()` in `js/ferry.js`: how he is, the collection, then the jar and the coin by themselves (`store`). A ghost that's been given a coin says so among the ones they've scanned. Anything new that he can have or hold needs a place there, a mention in `privacy.html` (written in `tools/pages.py`), in what deleting the account takes away, and in `wipe` in `js/account.js`. Finding or giving a coin goes through `save()`, so it reaches the account at once, and ghosts helped across (`K.over`) are added up between devices and never lost.

**More than one guide** (James, 31 December, 14:49: "you should be able to save it and have another one if you wanted. So dismiss it, save it, start a new one, and do that from your account section"; this replaces starting again, 12:09, and one guide for each email, 08:54). All of it is in `js/ferry.js`: Start a new guide, at the foot of the card, saves the one that's out (`shelve`) or lets it go, which is asked twice, and leaves a mark (`anew`, `egg`) that `hatch()` in `js/veil-pet.js` makes into a whole guide. Saved guides are under the card, three at most (`MOST`). They're in `K.rest`, each with its card and when it was put away, and no time goes by for them. `K.let` is the ids of the ones let go, so no other phone brings one back. `flock` and `better` in `js/account.js` join two devices up: nobody's guide is ever dropped unless it was let go. The coin and the ghosts helped across belong to the person and not to a guide. `K.reset` is only for guides started again before this. **The test site and the live site share the same accounts,** so the two should have the same `js/account.js`.

**Lights never get away** (James, 31 December, 12:55: "I don't think the light should wriggle away at all"). A light comes to the finger, is caught in half a second, stays with it however fast it's dragged, and stays where it's let go of (`holding`, `drop`). This replaces the harder way of 30 December, 22:29.

**He throws a ball for his companion** (12:55), every minute or two, and sometimes again straight after: `throwing`, `ball` and `after` in `js/veil-pet.js`. Whatever companion he has goes after it, carries it back its own way (`MOUTH`) and gives it to him. `THROW` is how far. To see it: `Guide.habit("throw")` in the console, once the companion has turned up.

**Zoom lets itself go** (James, 31 December, 14:23: "you can get a bit lost there... it shouldn't be too long before it elastically pulls back out"). It stays while a finger's on the screen, and 1.25 seconds after the last one lifts it springs back in about three quarters of a second (`ease_`, `BACK` in js/veil.js). Not while a photo's being lined up.

**The first page of Second sight** has Start straight under the opening, and what else there is to do under it, a small heading to each (`#more` in veil.html, James, 14:32). A new thing to do gets a line there.

**The title screen has nothing to press but the arrow** (James, 14:42 and 14:43). What there is to do is in its words, in glowing orange, and none of it's a link (`.cv-tease b`).

**Corners are round in Second sight** (James, 31 December, 15:18: "just a little bit too boxy for me compared to the rest of the graphic language"). Buttons and cards in the games are 20 to 24px, trays are 18px at the top like the map's card, and the small boxes in them 14px. Only what the scan reads out keeps its square corner marks.

**What to press next** (James, 31 December, 14:10: "the menu needs to pulse again", and of the words by the compass, "it's eating into different real estate"). Each button's words hang straight under it in its own corner, with a wisp going up to it, and only one lot shows at a time. `Veil.point(words)` puts them under the guide's button (`#gd-tip`), `ring_.tell` does the compass's. The guide's button pulses (`.call`) each time he comes up, till his menu's been opened, or for twelve seconds for somebody who has opened it before (`p().menu`). On the test site the words come once a visit.

**The jar is part of Feed, and only shows when it's some use** (James, 31 December, 14:25: "what does the jar actually even do?", and 14:30: "make the amendments"). It keeps lights for later, six at most. It's on the picture when they're out where there's food of its own, when he's full, or when there's something in it and Feed has been pressed (`menu_`). Drag a light to it to save it, tap it to take one out (`takeOut`). A light keeps the place it came from, so it still counts towards a new part when it's eaten at home. One that's been taken out and not eaten goes back by itself (`kept`, `left_`). It isn't in Collection any more, which is only the eight types. **In the minecart, "Tip the phone down"** comes up in the sky at a drop, water or a branch (`hint`; 12:16) until they've done it in time three times (`p().dips`).

**The way back in the collection** (James, 10:26). Set `wayback = [words, what to do]` just before `fill` and the tray gets a back button at the top. The cross still closes it all.

**Presses in his tray** (James, 08:09, of the collection buttons not always working). A finger has to move 13 pixels before it's a pull on the tray, and presses are taken in `trays()` where the finger lifts. The collection shows every type without pulling it up.

**Long names on the glass** (James, 07:56). A name of nine letters or more with a space or hyphen goes on two lines (`halves`).

**The minecart** (James, 30 December 2026, 21:36: "put him on a minecart and he could whiz around like a go-kart on ley lines and old roads and hollow lanes"; 31 December, 09:02: "camera fixed just back behind the cart's head... it feels like the person's on the ride"). `js/veil-cart.js`, which `js/veil-pet.js` fetches through `#cartlib` in `veil.html` when Play is first opened. `js/veil-guide.js` runs it while `FET.at === "cart"`, and nothing else has a turn then.

- **The whole view goes with the cart.** `Veil.ride({ e, n, z, w, k, V })` in `js/veil.js` moves where everything is drawn from, hills and sky as well, and `Veil.ride(null)` gives it back. Anything new that's drawn has to go through `to` and `V`, and it comes along by itself. `V0` is the phone's own direction, and that's what tilting reads.
- **The rides** are in `KINDS`, as pieces laid end to end: how long, how far it turns, how far it climbs, or a loop, a twist or a lip. A ring closes itself. `settle` lays it over the real land. The name is the real line nearest to them, but the rails start where they stand and don't trace the real one, because most of those would be a dull ride.
- **The start is always level, and he's in the cart straight away** (James, 31 December, 15:14: "These aren't right at the start of the game", and "the ghost is off in the distance and the cart is empty like this, and it takes ages for it to get into the cart"). On sloping ground the height of the rails didn't join up where the ring closes, which is just where the cart waits, so it stood on end. `settle` now smooths right round the ring and levels the platform. To try it, make the land slope: `Veil.land.at = (e, n) => .2 * e`. He hops in as the station comes up, about a second in all. For another track he's already sitting in it (`home`). How to play is said once a track is picked, because it covered the list.
- **The stunt ride** (09:03) ends in the air: `leap`, `fly` and `land`. James, 10:38: "It needs to follow them then stop and watch as they sail off and crash. It needs to feel like a physical lift off and landing". So the view runs out behind the cart, swings wide and low, stops, and watches the arc. Every landing breaks the cart up (`crash`, `wreck`) unless it's been rolled (tilt) or turned over (a flick up) and comes down level. Upside down doesn't count. Posts every 50 yards (`mark`) show how far. The best is `K.pet.best.jump`; `best.stunt` is from before it fell at a real speed.
- **Loops and rolls go through hoops of light** with a line down each side (`hoops`; 10:38: "I think it needs an effect at the sides").
- **The end of a round** (10:25: "slow down like at a fair as it goes through the start again, with a clear end of some kind in terms of scenery"): the last 62 metres (`RUN_IN`) are straight, between lanterns, with the brakes on, and it stops at the platform (`station`, `halt`). A flick on the way in goes straight through for another.
- **Tracks go with the place** (11:00: "Execute the themes as you said"). `plan` works out a track for each real line from its name and how much it really bends (`bends`), so it's the same one every time, and throws out any that are too sharp, too steep or run into themselves. `country` gives it the sort of country they're in, from the same `here()` as his food, and `LANDS` says what that means: what stands beside it (`set`, drawn in `sprite`, with sizes in `TALL`) and the one thing to do on it. Sea and river: press down through the water. Woods: duck the branches. Hills: bigger. Towns: a tight double bend between houses. Old stones: through a circle where the rails stay lit. The nearest haunted place stands by the track with its own ghost and its name on a board (`haunt`, `sight`), never one where somebody real was killed or treated cruelly. Bests are kept by line and country (`keep_`). To try one from home: Scan, "Try every kind", "Pretend you're out somewhere", then Minecart.
- **Choosing a track** (10:45): whenever it's at the platform all four are there to press (`tracks`, `change`, `pick`). A track is only ever chosen once.
- **Three, two, one** (13:53: "you should have a 3, 2, 1, go, and then you flick it, rather than the same menu again"): once a track's picked he gets in and it counts (`counting`, `numbers`, `BEAT`, 0.8 seconds each). A flick before Go does nothing.
- **The boost off the line** (13:57: "if you flick just on the go at just the right point, it should give it an extra boost the same way it does in Mario"): in `push`. From a tenth of a second before Go to 0.32 after is a perfect start (33 metres a second), up to 0.6 a good one (25), and any flick sooner loses it for that run and says "Too soon". It's worth about two seconds on Stone Street.
- **The finish** (13:48: "a definite end to the race... like the checkered flag"): `finish` draws the banner, the squares on the ground and a flag each side, `FIN` metres before the platform, or at the lip of the ramp on the stunt ride. The clock stops there (`over_line`) and the brakes come on after it, so the run-in no longer counts and times are about two seconds shorter than they were.
- **The score** (13:48: "more of a recognition or celebration of it... centre and middle at the top"): `cheer` makes the card (`#pt-fin`): one to three lanterns for how many lit rails were caught (half, then 85%), or for the jump (150 yards, then a clean landing), the best, the top speed. `rockets` are the fireworks, he throws his arms up and the crowd jumps. While riding, the clock is in the same place (`read`).
- **The little track** (13:48: "in the bottom left having a mini track and where you are on it, a bit like Mario Kart"): `map_`, just above the buttons, with where he's been, the lit rails still to come, the water and the finish.
- **The landing** (14:09: "you should be able to tilt the phone and almost like style it out... land it properly without smashing it"): `fly`, `touch`, `saving`, `level`. The wind has the cart leaning by the time it comes down (`air.wind`). For the last second and a half it goes with the phone. Within `CLEAN` (17 degrees) it lands in one piece. Up to `TOPPLE` (49) it goes up on two wheels and there's about a second to tilt it back, "Styled it out". Further than that, or left alone, it's a wreck. A gauge shows how far over it is, because from the side nobody can see. A roll or a somersault isn't needed any more to land in one piece, but only that's called a perfect landing.
- **Stopping is one step at a time** (14:09: "if you stop, you might not want to stop playing, you just might want a different track"): on a run the button at the top says "Stop this run" and goes to the platform, with Go again first and the other three under it (`out`, `halt_`, `now_` in js/veil-pet.js). Only there does it say "Finish". After a jump he's already in the cart, and doesn't climb in again.
- **Nobody comes off the rails** (09:44: "I actually don't think it should be about staying in the track. I think it should be about optimising the speed and the experience through moving correctly and flicking at the right time"). Leaning into a corner gains a little speed and not leaning scrapes it off. `heat` finds where a flick is worth most (over a hilltop, out of a corner or a loop, up to the jump), those rails light up, and several in a row raise the top speed (`cap`). A flick at the wrong time gives a little and blocks the next for three quarters of a second. The only way to be thrown out is to land a jump upside down.
- **The view is behind the cart from start to finish,** and never goes back to where the phone's pointing between runs. After a jump it goes dark for a moment and starts again behind the cart (`home`).
- **What's drawn is where the cart was when the view was set,** and only then is it moved on (`run`). Do it the other way about and the cart shudders against the rails.
- **Controls:** a flick up is a push, a flick down or tipping the top of the phone away presses down in a dip, and tilting leans. Holding a side of the screen or the arrow keys lean as well. The side to lean towards lights up first, and the bottom of the screen in a dip.
- **Set to less motion,** it's slower, level and doesn't shake.
- His best on each is `K.pet.best`: seconds for a round, and yards for the jump.

**What he brings back, sending him out, and his card in the account** (James, 31 December 2026, 07:31 to 07:47).

- **Odd things:** just over half of his fetches end in one, out of 24. New ones go in `FINDS` in `js/veil-guide.js`: what to call it, its shape, what's cut out of it, and its lines, in a square of 40 with nothing at the middle. He goes through them all before one comes round again.
- **Over the horizon:** a flick faster than 2,700 pixels a second goes from 72 metres up to 420, and he brings it back from there. It's only lost (`f.over`) if there's a hill in the way or it's gone nearly as far as it can (James, 31 December, 09:06). He chases it till he fades, comes back slowly with nothing, and droops for five seconds (`f.at === "sad"`) before a new light comes.
- **Sent to a ghost:** he goes out to about 27 metres and shrinks, waits, and comes back to about 10 to fetch you (`lead_`).
- **His name on the glass:** once when he's named, then now and again at random, never sooner than seven minutes after the last.
- **His card in the account** (`guide()` in `js/ferry.js`): the picture is really him, one of 13 in `img/guide`, each type calm and cross, and a husk when he's starved. If his looks change in Second sight, those want taking again.

**Anything in the view gets smaller the further off it is, with no smallest size to stop at** (James, 31 December 2026, 09:47, of what he brings back in fetch: "perspective dictates it should be smaller in the distance"). A floor such as `Math.max(5, ...)` on a size is how it goes wrong: past ten yards the thing stays put while he goes on shrinking. Only the light that's waiting to be flicked has one, so that a finger can find it.

**A coin has to explain itself** (James, 31 December 2026, 07:20: "Do we know what paying ghosts fare means as a user?"). Nobody can be expected to have read about the ferryman, so "fare" isn't used in Second sight. It says that ghosts are stuck here because they couldn't pay the ferryman, that he'll find a coin to give to one, and that with it the ghost can cross over. While it crosses there are two short messages, and at the end a tray that says what has happened and stays until it's shut (`finish`; 08:20). **A scanned ghost's own tray sends for a coin** ("Find it a coin", `fetch_coin`; 08:41: "I can't find the coin to give to the clown"), because the guide won't come up beside another ghost. Pick it up and you're back with the ghost it was for. If a mean guide has swallowed it, the tray says so and has "Get the coin back" (`get_back`; 09:22), which brings him up to be stroked. A ghost that has already crossed can be done again on the test site only. It's one a night on the live site, and as many as you like on the test site. The coin is never drawn under the controls.

**Nothing in Second sight clicks on or off** (James, 30 December, 19:54: "they should fade those things in and out"). Words on a button change with `swap` in `js/veil.js`. Anything that appears or goes is in the list at the end of `css/veil.css`, so add a new one there.

**Lettering in Second sight has three voices** (James, 30 December, 21:39: "something that's a bit more ghostly, something that's a bit more digital, something that's a bit more legible and accessible"). **Ghostly,** the old lettering: names, invitations, and what's said of a ghost. **Digital,** the phone's own typewriter lettering, typed out: anything the scan reads. **Plain:** anything that has to be read, such as a story, a message or a button. Go by what the words are.

**The layers in Second sight come out of the compass** (James, 30 December, 20:46: "build the compass version because I absolutely love that"). `ring_` in `js/veil.js`, and the end of `css/veil.css`. A new layer needs a name in the list and a sign in `SIGNS`, and the ring makes room for it. It's at the very top, above his button, because it covers everything in the view (21:08). It glows until somebody has opened it once (`hi-veil-ring2`), and words beside it say what it's for, with a thread of light leading to it. "What to show" was on it for an hour, and James said "most people" wouldn't understand it. On the test site the words come up every time.

**The net in the sky** (James, 30 December 2026, 18:30: "like a map of the sky, a framework"). `net()` in `js/veil.js` works out the sun's way over on each of the five old nights, the threads that join the hours, and tonight's moon. It's worked out on the phone, so there's nothing to keep up. It goes off with "Sun and moon".

**Beyond the veil: where it turns up** (James, 28 December, 22:36: "you may be miles from the location. Maybe we shouldn't have a veil cta under each location"; 22:49: "Do what you recommend"). It's in the middle of a phone's bar, on every page. The only other links to it are where somebody is about to go somewhere: under Near me, on a trip (beside Directions), on the almanac when the nearest haunting is less than two miles from their town, and on About. **No place, ley line or old road has a link to it**, on the map, in its entry or on its own page, so don't put one on a new one. The link says "Look beyond the veil", is small, and has the class `byv`, which hides it on a computer. `veil.html?to=ID,ID` is for trips: the page names the stops, and once it knows where they are it leads to the first stop, or to the nearest if the first is over five miles off. If they're over five miles from all of them, a card says how far the nearest is, with Directions first. Its first page has the site's bar and lantern, and once the camera is on they go (`css/veil.css`).

**Being led to a place** (James, 22:49: "You should be able to click a place in the veil and be led there on a ghost path"). Tap any light, name or ghost and its card opens with "Lead me there" first, in amber. The path is the same pale ghostly light whatever it goes to. Over two miles off, the card has Directions as well. Everything more than about 25 yards away has a light to tap. `tools/build.py` marks the places that it may lead to (`led`): never one that's private or dangerous, or whose visiting note says anything like it, because it points straight there. The short hauntings and old stones have no visiting note, so `NOT` in `js/veil.js` goes by their own words. Where there's no path, the card says why.

**What the scan looks for.** `js/veil-eye.js` finds what stands out in the camera's picture (long edges, roof points, tops against the sky, arches, circles, doorways) and `js/veil-scan.js` tries the old shapes on them. Every shape has a line saying what the lights are, then one of several old things about it, and each of those has to be true or really told. A shape is only kept when nudged copies hardly ever do as well. If nothing holds, the best of what nearly did is shown dimmer, and the card says that it's a faint one. `node tools/test/scan.js` has to say "as it should be".

**What's only on the test site.** "Your own ghost", "Meet the ghosts one by one" and `?figures=1` don't show at thehauntedisles.co.uk (`TRIAL` in `js/veil.js`, which looks at the address). The files are the same in both places. On the live site the places to stand at are only there on a computer, which would have nothing to look at without them.

**Near a ghost** (`js/veil-near.js`) hardly anything happens, on purpose: the light goes down a little, there's thin mist on the floor and dust in the air, and once in a long while a pair of dull eyes. The first go had coloured sparks, wisps and black smoke, and James said that it was "like a disco for Disney". No colours. If in doubt, take away.

**Where they are, and walking up to a ghost.** Steps lead and the GPS only nudges: `jolt()` counts the phone's gentle bobbing as steps, `here()` pulls the guess a little towards each position it's given (hardly at all while they stand still), and `slide()` moves everything past them by that much. Never lay the land out again for a small move: that was a fifth of a second each time, and it's what made Nearest ghost judder. It happens only after 160 yards. A ghost is as big as somebody that far off would be. `?figures=1` on the test site shows how many steps it has counted.

**The white hare** pops about when somebody is with one (`bound()`), and dashes across in front of anybody, unasked, once every three to five minutes (`dash()`).

**The compass, the way there, and the camera off** (James, 28 December). The compass (`rose()`) is painted once and turned; its amber mark is whatever is tapped or being gone to. The way there is one ribbon on the ground, the same width all along, so that distance narrows it to a point. "Camera off" stops the camera and is remembered. No spot on the screen can add up to more than about one good line (`room_()`), or the skyline goes white from far off.

**Things seen in the sky** are in `js/veil-sky.js`. `OF` says which place has which. The shape and the way it goes are what the people in that entry said, and nothing else, but the flying ones all move about well up in the sky (James: "not static"). A new UFO, or any strange thing in the sky, needs its line in `OF`, and one of its own if none of the sixteen fits.

**The ghost in James's own house** is Nan Tally (his choice of name, 28 December). She's invented. She's a hidden thing for showing people: Nearest ghost finds her, or she turns up by herself after twenty seconds, and she wanders about looking for rooms that have moved. `?ghost=1` puts her somewhere, moves her or takes her away. Where she is stays in the phone, and the test site and the live one don't share it. Never write which house.

**On the ground, or in the air, and how big** (James, 28 December, 18:58: "if anything's supposed to be on the ground, it is on the ground and at the right level", and "they scale in and out based on distance"). The top of `js/veil-sky.js` says which is which, and it goes by the story. A new one on the ground uses `stand()`, `wide()` in real metres, and `pool()` for the light or the dark under it. One in the air uses `at()` and `near`. Look at it at three distances, with the slider under "Meet the ghosts one by one". **The path of lights fades to nothing before it gets there** (18:59), and so do the ends of the ley lines and roads. **The two ships** are drawn once (`drawn()`) and swayed: 900s and 1678, so they're different ships.

**The words on the camera's cards are plain** (James, 18:57, on the hollow way: "gobbledygook wording"; 19:00: check the others). Somebody standing in a field reads them once. No Latin, no old spelling and no name that isn't explained, and nothing clever for a last line.

**The hills** (James, 28 December, 19:23: "are we supposed to show hills with this rather than a flat horizon"). With the camera on, the real ones show. With it off, `js/veil-ground.js` draws them from the real heights. Nothing in the sky is drawn below the top of the land (22:27: "The moon can be seen in the ground"), and the path of lights stops where a bank hides it. Whatever stands on the ground takes its height from `soil()`, so it follows the slope, and one in somebody's own house, or tried out with the camera on, stands on a flat floor. **Something behind a hill fades and is never cut off by the top of it** (19:25: "those things look odd when you do that").

**Walking indoors** (19:26) is `js/veil-walk.js`. A phone's position is no use in a house, so three things say how far they've gone: a step that's hard enough to feel, the beat of a soft walk, and the camera's picture getting bigger as they go forward. While the phone only knows where it is to within about 15 metres or worse, it isn't allowed to pull them back. `python3 tools/test/walk.py` tries it with made-up walks. Only a real phone can say if it's right.

**Secret and sacred** (agreed with James, 28 December, 20:41). Sacred geometry is the shapes: the circle, the almond, the triangle, the star. Secret geometry is those shapes hiding somewhere, on the map or in front of the phone. So every button and heading says "Secret geometry", and "sacred geometry" only comes in where the shapes are explained. Never say that everything on the map is sacred: the serpent at Avebury and the Zodiac are pictures.

**A shape that's been found stays** when its words are shut, a little quieter, until another scan (19:31). A tap on it brings the words back, and "Clear the shape" is in there with them. It isn't a button on the screen, because that was "really intrusive" (20:02).

**The buildings that come through the veil** (James, 28 December, 21:56: "Like a building that's so impregnated with history it makes it through the veil"). `js/veil-walls.js`. Ordinary buildings are never drawn. Only a few are, James chooses which, and each piece is as strong as what has happened there. Dover Castle is the first. To add one: write `content/walls/ID.src.json` like Dover's (the outlines' numbers in OpenStreetMap, how high, how strong), run `python3 tools/walls.py ID`, and build. `ID` is the place's own id. Only the heart of it goes in, not every wall and gate: from inside the castle the outer ones were "random stuff in the landscape" and "bits growing out the ground" (22:25). `look()` fades any piece that's mostly hidden by the ground. Look right round from four spots before James sees it. A part that has been pulled down only goes in from a proper plan. Credit OpenStreetMap on `veil.html`.

**When it shows** (James, 29 December, of the castle from two miles off with the picture brought nearer: "How should Dover castle display... with multiple ghosts and visible artefacts (and others that are like this)", and "could it come up as something you visually scan and it draws in at the location?"). `come()` in `js/veil.js`. It goes by how tall the first part in the file is on the screen, about forty dots, and not by the miles. Until then there's one light and one name, the place's own, and none of its ghosts. Then the walls come up out of the ground while they're being looked at, and the ghosts after them. **So the first part in the file has to be the tallest.** It works from where the phone is and which way it points. It can't recognise a building. Every building added this way behaves the same.

**More than one ghost at a big place** (James, 28 December, 21:45). Each has a spot of its own, `spots` in the same file, and only where the story says it was seen. There's one story, and from far off one light on the map. Close in (zoom 12.4 to 13.6, `PART` in `js/light.js`) that light parts into one for each ghost, from the same `spots`, so each is only placed once (22:30: "when you zoom in you should see some separation between them", and a rule for every place with more than one). A tap opens its few words, and `index.html#k-dover-drummer` opens straight on it. Nearest ghost goes round all of them before it looks any further, and each has its own few words on its card, taken from the place's entry. `go` is a stretch of wall that one walks along and back. `up` is how high it stands. One that's underground stands at the way in, because a phone loses its place down there. **Check the ground before choosing a spot** (`Veil.land.at(e, n)`), and keep well back from any drop: the marker for the tunnels at Dover is on the very edge of the cliff, and the first go led people there. `arch` draws a tunnel's mouth behind one. In a small place, such as a pub, there's one ghost and no spots. A ghost behind one of these buildings fades, and is never hidden (`behind()`), and never within about 20 yards of whoever's looking, because a phone can't tell which side of a wall it's on.

**The wartime radio** (James, 28 December, 21:02) is the one from Strange Advantages. It comes in close to the places in `RADIO` in `js/veil.js`: about 120 yards from somebody sitting at one, and about 500 at an airfield or a radar station (James, 22:58, when it carried a mile and a half: "it was playing as if I was there"), and turning the phone tunes it. A place goes on the list only if a wartime station, radar or airfield is in its own story. Give it the word that its Morse spells. The place's own ghost is there as well, if its story has one (21:23). At Dover Castle that's the man in the tunnels, who has a spot of his own, marked `radio`, and the sound comes from there. The three with no ghost in their stories, Rendlesham, Little Rissington and Luce Bay, keep what was seen in the sky and don't get one made up.

**Room to look** (21:00). No ghost comes nearer than about eight feet, the lady in the house stops while she's looked at, and turning round on the spot isn't counted as walking.

**Reading about something from the camera** opens on top of it (`window.open`, with the opener kept), and the way back is "The veil", the same word as the menu (James, 28 December, 18:56), which shuts it. Never send the camera page itself somewhere else: an iPhone asks for everything again.

**Keeping it light.** James, 28 December: "it's killing the processor". So: one filter on the camera and no blend modes over it; the glowing sheet (`#see`) is drawn at about a phone's own size and never at three times it, with only the names sharp, on `#words`; thirty drawings a second; smoke at a quarter size; no layout read in the drawing loop; and `pace()` goes down a step on a phone that can't keep up. **The sound counts too:** it was the biggest part of all, so the wind is a file (`audio/bed_0dd85226.mp3`, which the map uses as well) and nothing plays on and on that's made live. Before adding anything to it, count what it draws and how much of the screen it covers.

**Nothing in a scan is a ruled line.** `soft()` in `js/veil.js` lays soft lights along it, as the ley lines have.

## The sound

**Add this site to your phone** (James, 30 December 2026, 17:55: "creating an icon on someone's desktop on their phone"). It's last in the More menu, and at the foot of the almanac. It's only there on a phone, and not once the site has been opened from its icon. `js/nav.js` shows it, and `js/phone.js` says how, one way for an iPhone and another for Android. If Apple or Google moves a button, change the steps there. The icon itself is `site.webmanifest`.

**One sound for the whole site, and one switch** (James, 28 December 2026, 15:29: "it just literally plays, not based on page, but across the entire thing. And you get a sound thing that you can just turn it off by"). It's at the end of `js/nav.js`, so every page with the menu has it: the button is at the top right on a phone, in the bar on a computer, and in the More menu. The map, the Fireside tales, the stories and the camera page keep a sound of their own, with the same night in it, and use the same switch (`hi-sound`). The almanac adds only its weather.

- It plays once somebody has opened the title screen or pressed a sound button on this visit, never to somebody who has just come in from a search.
- **A steady sound is always a file, never made live.** `NightLoop()` in `js/nav.js` plays one round and round. The wind (`WINDFILE`) is used by the site's own sound, the map, the camera page, the Tales hub and the almanac, and the almanac's rain is `audio/bed_a71d320c.mp3` (`EXTRA` in `tools/bed.py`). Measured on 28 December, as a share of one processor: the site's mix went from 8% to about 3, the hub's from 8 to 2, and the almanac in rain from 19 to about 3, at the same loudness. Owls, thunder, wolves and the ghost are still live, so they never repeat.
- **A recording is made in real time** (`tools/bed.py`). James, 30 December 2026: "The wind sounds off in the background". The first ones were worked out faster than real time, and the gusts, which go by the clock, never happened, so every wind on the site was one flat note for two days. The tool says how much each rises and falls.
- **One wind at a time.** The almanac's weather turns up the site's own (`SiteSound.wind`). It used to play a second one over it.
- **It never starts the same way twice.** `NightOrder()` in `js/nav.js` picks which of the owl, the thunder, the wolves and the ghost is heard first, never either of the last two that were, and spreads out the rest. Before that every press of the button began with the wolves (James, 28 December: "incredibly repetitive"). Anything new with voices in it uses the same.
- **One echo to a page.** Building one stops a slow phone for about a fifth of a second. Start sounds one after another, and never in the same moment as something is drawn or fetched.
- **The Tales hub** (`js/stories.js`) draws twenty pictures a second like the tales, lights the fire first and the owl after, and fetches the tales after five seconds and the map after eleven (James, 28 December: it made things "lag and clash").
- **An iPhone won't let a new page make a sound until it's been tapped.** Nothing in the page's own code can change that. Only keeping one page open and changing what's in it would.
- **Nothing is added under James's mix.** A steady wind was tried on 28 December, because the mix goes nearly silent between gusts, and he had it taken off (16:56): "The original sound was far better."
- **The almanac's rain, wind and thunder are the Far Shore's,** and nothing is mixed in with them. Leave out its chimes, sparkles and music everywhere (James, 28 December, 18:10).

**The guide's ring, the minecart on hills, and the "too fast" message (31 December, late afternoon).** The ring round the guide's button is only red when he's angry or sulking, and never while he's smiling. Something swallowed or stolen gets a sign of its own, not a red ring. **The sign at the top of that ring** (31 December, 18:55) says why he's worth a tap: `sign_` in `js/veil-pet.js`. Only one shows, the first in this order: cross, hungry, something to give back, food waiting, a new part due, wants stroking, and a coin to find (from five in the evening, if he hasn't found tonight's). Amber is something he needs, red is leave him be, green is good news, and the ring goes amber when he's hungry. The words for it come up under him when his menu's opened. For anything new, add it to that list; don't add a second sign.

**The ring round Nearest ghost** (31 December, 19:05): `nearing` in `js/veil.js`, and the end of `css/veil.css`. While somebody's being led it fills from where they set off to where they can scan (60 metres). Its colour is the ghost's temper from its gradings: green for 0 to 2, amber for 3 and 4, red for 5. A ghost marked as one where real people were killed is plain, because it isn't to be made light of, and so are stones and leys. A tick at the top says it's been scanned, and Scan ghost has an eye when it can be. More than five miles off, the button gives the distance for fifteen seconds. In the minecart, tipping the phone back on a climb helps the cart up it, as tipping forward helps it down; the words saying so go once it's been done three times. The track buttons are the width of the score card. "You're moving too fast" needs six seconds of real travel, and is never said during a game, because a phone that's being swung about can report a speed it isn't doing.

**One new part a day** (James, 31 December, 17:30). The guide grows one new part a day at most. Lights are never wasted: a part earned on a day when he's already grown one goes in `q.owed` and comes on a later day, one a day (`owing` and `sprout` in `js/veil-pet.js`; `gather` in `js/account.js` joins two phones' lists).

**The lantern at the top right of a phone** (`.sn-more`) is a child of the page and not of the bar, because an iPhone shakes a fixed thing inside a fixed thing. Whatever hides `.site-nav` has to hide `.sn-more` too.

**Adding the site to a phone** (`js/phone.js`) says where Share is for the version of Safari: three lines from 27, three dots in 26, on the bar before that. It's fetched soon after a page opens. Only one box can be open.

**Saved food** (James, 31 December, 17:34: "there's something there that doesn't quite make sense from a user", and 18:11: "Build the jar that way"). In Your Haunted Isles the jar is beside when the guide was last fed, and not under Collection, which is only what the guide has become. `larder` in `js/ferry.js` puts lights of one kind from one place together and says what feeding them will do. If the rules for growing change in `gain` or `same` (`js/veil-pet.js`), change them there too. Its button goes to `veil.html#feed`: after Start, the guide comes by itself and the jar is out (`sentFor`).

**Where the guide's food is** (James, 31 December, 18:53 to 19:00: "you have to go to a special place to do it", "I don't want to make this neutered"). `js/veil-land.js` decides it from the map: on the beach or the sea wall (55 yards or so), by the river (30), in among trees, near the top of a real hill, or in a town. A phone can be ten yards out by itself, so 30 is as tight as it goes: tighter, and people would edge towards the water to set it off. Nothing makes it easier in flat country. **Safety, also his:** the sea, rivers, woods, hills and old stones only have food in daylight, a haunting only after dark if it's in a town, and they have to have stopped walking (`still_`). **Sky** is about when: a full moon, a meteor shower, and a solstice or an old night (`night` in `js/veil-land.js`), had from anywhere, one part from each sort. The three parts of any other type are from places two miles apart (`NEAR`), and anywhere of that sort will do, on the map or not. `larder` in `js/ferry.js` has the same rules. Some of the food he needs hangs over places on the map that have it (`afar`). `tools/lands.py` says which those are, and is looser.

**The food's signs** are `FOOD` in `js/veil-pet.js`, and the same nine are in `img/guide/food.svg` for Your Haunted Isles. Change both. The jar is drawn the same way, in lines of light (`jarred`).
