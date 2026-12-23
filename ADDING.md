# Adding to the map

Everything the site shows is built from `content/`. Change it there, never in `data/guide.json` or the generated pages.

    python3 tools/add.py inbox/DRAFT.json              check it, add it, rebuild, check everything
    python3 tools/add.py inbox/DRAFT.json --dry        the same, and change nothing
    python3 tools/add.py inbox/DRAFT.json --photo x.jpg
    python3 tools/check.py                             check the whole site
    python3 tools/build.py                             rebuild after a change by hand

If any check fails, nothing is changed.

## What is joined to what

| When a place is added | What changes | How |
| --- | --- | --- |
| Map marker, list, search | One more | Built |
| Heat map | One more point, unless it is `stones` | Built |
| Nearby places | Worked out again for every place | Built |
| Temper, nerve, last seen, seen by | Shown from its `grade` | Built |
| Places page | One more card | Built |
| Calendar | Added if the draft has `calendar` entries | Built |
| Trails | `add.py` says which ones pass within 25 km | By hand, `data/trails.json` |
| Themed rows on the Places page | | By hand, `ROWS` in `js/places.js` |
| Picture and credit | `--photo`, with `credit` in the draft if it is known | Built |
| A shorter haunting at the same spot | `add.py` warns, and it should come out | By hand, `content/haunts.json` |
| Crop circle totals on Patterns and About | Counted from `data/crops.json` | Built |

These do not change when a place is added, because they rest on fixed outside records: haunted castles and accused witches, repeat reports, lights near stone circles, the French files, the police calls. If one of those records is updated, run the comparison again before changing the words.

## Files

| File | Holds |
| --- | --- |
| `content/places/ID.json` | One full story each |
| `content/haunts.json` | Shorter hauntings |
| `content/calendar.json` | Dates. `kind` is `back` (it returns), `sun` (light and gatherings) or `was` (it happened) |
| `content/site.json` | Ley lines, accused witches, pictures page |
| `content/order.json` | The order of the first 182 places |
| `content/ancient.json` | Ancient sites with something written about them. Only these are on the map |
| `content/ancient-queue.csv` | Every ancient site still to be written up, with its record numbers and what it needs |
| `data/crops.json`, `data/trails.json` | Read by the site as they are |

## From finding to publishing

1. **Find.** Start with the gaps: places a long way from a story, or a kind of story there are few of. Look in local papers, folklore collections, council and heritage pages, society journals and Wikipedia. The Paranormal Database does not allow automated collection. Ask first, or leave it.
2. **Check it is new.** The tool refuses anything within 300 m of another place.
3. **Gather two sources or more, from different places.** One can be a retelling. Real people, dates and visiting details need the better one.
4. **List the claims.** Every name, date and visiting fact goes in `claims` with its own link where there is one. The tool points out any year in the story that no claim covers.
5. **Write it.** See below.
6. **Grade it.** See below.
7. **Run `add.py --dry`,** read what it says, then run it for real.
8. **Look at it** on a phone-sized screen, then commit.

## Ancient sites

Nothing goes on the map until there is something to say about it. To add one: take it from the top of `content/ancient-queue.csv` (step 1 first, then 2 and so on), read its source, write two to four plain sentences in `content/ancient.json` with the link, delete its line from the queue, then build and check.

1. Wikipedia article already read. 2. Has an article, still to read. 3. Has an official record (Historic England, Canmore, Cadw). 4. Ireland and Northern Ireland, matched to the state monuments record by position. 5. Nothing matched yet.

Say what it is, how old, what is left to see and what people have said about it. Only what the source says. If a site can't be visited, say so.

## The told stories

**How they are written.** Like somebody telling it to you by a fire and enjoying it. James's model is *The Thief of Always*: the tone and the pace, never its words. Past tense. Perfectly matter-of-fact about impossible things. A little dry, a little funny, and then cold. Sentences run along on *and* and *but*, and the odd short one lands because the ones round it are long. The teller may have an opinion ("A sensible person would have stayed in bed"). The teller is only funny about something that happened: where there is only information, it is short and plain, and there are no made-up general rules ("Colonels have to write things down"). Read it aloud for words said twice (the checker lists some). No reporting ("he describes", "the report says"), no lists of steps, no fragments, no solemn last lines. Real people do and say only what the sources say they did. The button is what somebody listening would ask next (`begin` on the story, `ask` on each part of a `tap` story): "Was it a nightmare?" Sound is on unless somebody turns it off.

`stories.html` and the `story-*.html` pages are built from `content/stories/*.json`. One new one a month. They don't share a format: the way it is told comes from what somebody brought back from the place.

- **scene** is the scenery, drawn in `js/scenes.js`: `forest`, `sea`, `fire` (and `moor`, the fire on James's photograph), `light` (a lighthouse on a rock, with views of the steps, the kitchen, the lamp room and the pegs: `climb`, `kitchen`, `lens`, `pegs`), `church` (a nave in a thunderstorm) and `ridge` (a hill with armies in the air). A new story can have a new one.
- **way** is `scroll` (it moves as you read) or `tap` (one part at a time).
- **beats** are the parts. Each has its words (`b`), the state of the scenery (`s`) and how loud each sound is (`m`). `bed` on the story is a Sound Studio code, played whole. The first three use James's own Far Shore mixes at his levels. The Flannan light and the battle over Edge Hill also sit on his mixes. Claude-written codes sounded thin to him (23 December 2026): do not compose a mix, ask him for one. The battle has layers of its own in `js/story.js` (`drums`, `trumpets`, `muskets`, `cannon`, `horses`, `cries`), played from openly licensed recordings in `audio/eh_*.mp3` and two made sounds. Nothing in it may loop or keep time: the drums are short calls with gaps, the shouting is cut from a different stretch each time (James heard the first version as drum and bass). The guns run as several tracks at once, far to near, each on its own clock, so they never fall into a beat. In stories that turn a page at a time the words fade out and in. `bed` on a part is how much of it is heard. `layers` are the few extra sounds on top, such as the sea or the fire. Keep them few and quiet.
- Pictures, tapes, films and links go inside the words, at the moment they belong to.
- **credits** lists everyone, for everything, with links. Sounds made for the story say so, and are never presented as recordings.
- Nothing is copied unless it is openly licensed. Anything else plays from its owner's own page or is linked.
- `tools/posters.py` draws the picture for the door. `HIDDEN` in `tools/stories.py` keeps the section out of search engines until it is ready.

## Files

A file card is the paper card first used on the About page: a picture of a document, a red line with its date and place, its name, and one line saying what it is. James likes it as "a secret file" and wants it used sparingly (23 December 2026): "it can't just be splattered everywhere as a new style".

- **Only for a real document** that can be opened or looked at: a memo, a pamphlet, a telegram, a statement, a letter, an old photograph from an archive. Never for ordinary text or a modern photograph.
- **One at most** in a story's part or on a place's page.
- **No invented secrecy.** No stamps or markings the document never had.
- **A drawn copy says so** in its line, as the Flannan telegram does.
- They are all listed in `content/files.json`. That one list writes the shelf on the About page, the card inside a told story (`"file": "<id>"` on an `img` block) and the card under a place's story (`place` in the list). Add a file there and nowhere else.

## Credit

Credit whoever made or told it, with a link, for every story, picture, sound and film. Go out of your way to find them.

- **A missing credit never keeps something out.** Some of the best things have no link and no name. They go in, and the page says the maker or source is not known.
- Where something is missing, write in `looked` where it was searched for, such as "reverse image search, Commons, the parish site". The tool asks for that line and nothing more.
- A source with no link is `["Told by a reader in Deal", ""]`.
- `check.py` lists every gap under "credit", so they can be tried again later.
- When the owner is known and has not agreed, link to it or use their own player instead of copying it.

## Everything is written from its source

This is the first rule and it covers the whole site: hauntings, strange places, ancient sites, crop circles, ley lines, told stories, picture captions, the calendar, trails and the short lines on the map.

- Open the source and write from it. Never reword what is already on the site, and never write from memory or from another entry's summary.
- Get as near to the first telling as can be reached. If the only thing that can be reached is a retelling, say so in `looked`.
- A changed entry lists the accounts it was written from in `src`, not the page it used to rest on. On 22 December 2026, 136 of the 183 places rested on Wikipedia alone, and that is the thing to put right.
- If no account can be found that adds anything, leave the entry as it is. Do not rephrase it for the sake of it.

## The words

**From 23 December 2026 the rules for the words are in the project page `claude/WRITING-BRIEF-haunted-isles.md`. Where this section disagrees with it, that page wins.** James found the entries and stories written under this section "a list of step by step facts and chopped up sentences". This section is kept until the new approach has produced a story he keeps, and is then to be rewritten from that page.

### The hauntings voice (settled 22 December 2026; it replaces anything earlier)

About 60% storyteller. Somebody who knows the story is telling it to you, calmly, and doesn't find any of it impossible.

- **No humour.** Not dry, not wry. (The three told stories are allowed some. The hauntings are not, and many of them are about real deaths.)
- **The odd detail does the work, not the sentence.** At Chislehurst it is the trail of flour, and the policeman carving a horse while something made noises behind him. If an entry is flat, the cure is a better detail from an older account, never a more colourful sentence.
- **Write from the accounts, never from what is on the site.** Rewriting an entry copies a copy, and each pass loses something. Go back to the first tellings: local papers, folklore collections, chronicles, the investigator's own report. Wikipedia is where to start looking, not what to write from.
- **Nothing invented.** No weather, thoughts, words or sounds that no account gives. "Strange noises" does not become "something moving about".
- **Where accounts disagree,** use the better source, or give both in a few words ("some say two of the guides, others two friends").
- **Paragraphs come out different lengths,** because the telling hurries in some places and slows down where it gets frightening. One can be a single sentence. If they are all the same size it reads like a form being filled in. The checker lists these.
- **Nothing said twice.** Read it aloud for the same word or the same turn of phrase, inside the entry and against the ones near it.
- No made-up general rules about how people or ghosts behave.
- Past tense for what happened. Place first. Then one thing leads to the next. 120 to 300 words, and thin tales shorter.

**Leave alone what works.** There are two questions, and they are settled in different ways.

- **Is it true to the source? This is a rule.** Open the oldest account that can be reached and compare. Nothing is left alone until that has been done. If the entry says something no account gives, or has gone vague where the account is particular, it needs work.
- **Is it good? This is a judgement, made by ear and from examples, not from a checklist.** Read James's keeps and rejects first (the project doc `claude/VOICE-haunted-isles.md`), then the entry aloud. Writing to a checklist makes entries that pass the checklist and all sound alike.

Questions that help when something feels wrong and it isn't clear why. They are never a pass mark: Is there anything here you'd tell somebody tomorrow? Could this sentence sit in another haunting without anybody noticing? Does it go vague at the moment that matters?

Then: **leave alone**, **light touch** (change the flat sentences only), or **write afresh** from the accounts. If in doubt, the lighter one.

Whoever wrote an entry is the worst judge of it. New and changed entries are read cold by a second reader, who gets the examples and the entry but not the reasons behind it. James's own verdict beats both, and goes into the examples.

### Everything else on the site

- The tale and other explanations stand side by side. Nobody is told what is real.
- A detail that belongs to the tale can stay if somebody tells it that way. "People say" and "in some tellings" are fine.
- A real person gets only what a source says. No thoughts, words or feelings added.
- The site never talks about itself, its research or its evidence.
- No neat closing line. "The water was there first", "He meant it kindly" and "They all saw it" sound deep and say nothing. End on the last thing that happened, in a whole sentence. The checker points out short closers.
- Headings and labels say plainly what is there: "Haunted roads", not "On the road". No strapline under them.
- No stock phrases (legend has it, steeped in, chilling), no dashes as asides, no string of very short sentences.

The tool stops drafts that are too short, too clipped, or that talk about themselves. It points at stock phrases and leaves them to a person.

## The gradings

**Last seen.** The latest date a source gives. Otherwise "No single date", "Only in the story" or "Never". "Still reported" needs a claim that says so.

**Seen by.** Who, in a few words, and whether they were alone.

**Temper**

| | |
| --- | --- |
| 1 | Keeps to itself. It takes no notice of anyone |
| 2 | Wants company. It asks, waits, looks for someone or helps |
| 3 | Plays tricks. It throws, hides, teases |
| 4 | Follows you. It watches, comes after people, takes hold |
| 5 | Means you harm. In the story somebody is hurt, taken or killed by it |
| 0 | None. Used where the harm was done by people to people, such as the witch trials |

**Nerve**

| | |
| --- | --- |
| 1 | Easy to visit. Open, close to a road, fine in daylight. It is about the place and never about the story |
| 2 | Bring a friend |
| 3 | Be gone by dark |
| 4 | Don't go alone. Remote, dark or known for frightening people |
| 5 | Think again. All of that, or real danger on the ground |
| 0 | Private. A home, or shut |

Nothing is graded where something cruel really happened to real people: witch trials, murders, executions that are the story itself. Leave `last` and `by` empty and both numbers at 0. No face, no candles and no "seen by" are shown, and the place stays off the gradings list.

## A draft

```json
{"type": "place", "id": "gunby", "n": "Gunby Hall", "pl": "near Spilsby, Lincolnshire", "nat": "England",
 "k": "haunt", "era": "1700s", "lat": 53.1785, "lon": 0.1925,
 "tag": "The line under the title",
 "text": ["First paragraph", "Second", "Third"],
 "visit": "Who runs it, whether you pay, what to watch for",
 "grade": {"last": "No single date", "by": "Visitors, beside the pond", "temper": 2, "nerve": 2},
 "src": [["Name", "https://..."], ["Name", "https://..."]],
 "checked": "2026-12-22",
 "claims": [{"says": "what the source says", "src": "https://..."}],
 "calendar": []}
```

`k` is `haunt`, `stones` or `strange`. The others are shorter:

```json
{"type": "haunt", "n": "", "lat": 0, "lon": 0, "line": "10 to 55 words", "src": "https://...", "what": "inn in Kent"}
{"type": "crop", "n": "", "cty": "", "lat": 0, "lon": 0, "date": "21 June 2026", "src": "https://..."}
{"type": "calendar", "month": 12, "day": 24, "label": "Christmas Eve", "kind": "back", "where": "", "link": "gunby", "text": ""}
{"type": "edit", "id": "gunby", "changes": {"visit": "..."}}
```

`inbox/added/` keeps the drafts that have gone in. `checked` is the day somebody last held the names and dates against the sources. If the text is edited it goes back to empty, and `check.py` counts how many are waiting.

## The light on the map

`js/light.js` draws every marker as a living light over the map. The flat circles in `js/app.js` are still there, invisible, so that taps work: a new kind of marker needs both. Hauntings are blue-green and send wisps to each other, strange places are orange and give off embers, stones are gold and slow, ley lines are threads with light running along them. It stops when the page is hidden and holds still for anyone who has asked their phone for less movement.

## The two controls on the map

The row at the top decides **what** is on the map and in the list. The button on the right decides **how** the map looks (lights or heat map, towns and roads, mist). A new kind of place goes in the row, never in the panel.

Crop circles come from `data/crops.json`. The archives' own pages are what is worth seeing, so every one that can be tapped has a link that works, and the third value on a report says that its page has photographs. The checker refuses one with no page.

## Introductions

The top of a page never explains the site or tells people how to use it. It opens on people and what happened to them, and stays with one of them: a page that jumps between four stories in four paragraphs reads as nonsense (About did). No grand phrases that need explaining ("these are small islands"). Nothing on a page says what its buttons do. No hedging about what is and isn't explained: give a real case and leave it.

## The list and the place page

The list is always about somewhere, and says where: "Near you" or "Around Edenbridge", nearest first, in miles. Only what can be seen on the map counts, not what is behind the tray. On a place page the story comes first. Share is an icon at the top and Directions sits under the visiting note.

## The scariest places

`scariest.html` is in the main bar and is built from the gradings. The five faces are the filter. Every graded place shows a slim strip under its opening line, which is not a link.

## Pictures

Each photograph is kept three ways: `.webp` (shown), `.jpg` (the fallback) and `_t.jpg` (the small one, shown behind while the big one arrives). `js/pics.js` tries a failed picture again by itself, and `sw.js` keeps pictures and sounds on the phone. If a picture is replaced under the same name, raise the number in `sw.js`.

The ghost face and candles on a place page are information, not links.

## Pages must never arrive empty

- Anything that can be written into the page by `tools/pages.py` is (Trails is). Lists that are too big for that ask for their file with `Get()` from `js/pics.js`, which tries again and says so if it fails. Never use a bare `fetch` for a page's main content.
- `sw.js` always asks the site first and keeps the last good copy for when the connection drops.
- After publishing, open every page on the live site, not only the one that changed.

## Working with James

- He reads it on his phone. Publish as things are finished.
- When he asks a question, answer it and think it through before building anything.
- A change of voice is tried on one or two pieces in the chat before it goes near the rest.
- When he changes a rule, change it here in the same turn, and take out the one it replaces.
