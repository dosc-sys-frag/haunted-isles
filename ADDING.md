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
| `data/crops.json`, `data/trails.json`, `data/ancient.json` | Read by the site as they are |

## From finding to publishing

1. **Find.** Start with the gaps: places a long way from a story, or a kind of story there are few of. Look in local papers, folklore collections, council and heritage pages, society journals and Wikipedia. The Paranormal Database does not allow automated collection. Ask first, or leave it.
2. **Check it is new.** The tool refuses anything within 300 m of another place.
3. **Gather two sources or more, from different places.** One can be a retelling. Real people, dates and visiting details need the better one.
4. **List the claims.** Every name, date and visiting fact goes in `claims` with its own link where there is one. The tool points out any year in the story that no claim covers.
5. **Write it.** See below.
6. **Grade it.** See below.
7. **Run `add.py --dry`,** read what it says, then run it for real.
8. **Look at it** on a phone-sized screen, then commit.

## Credit

Credit whoever made or told it, with a link, for every story, picture, sound and film. Go out of your way to find them.

- **A missing credit never keeps something out.** Some of the best things have no link and no name. They go in, and the page says the maker or source is not known.
- Where something is missing, write in `looked` where it was searched for, such as "reverse image search, Commons, the parish site". The tool asks for that line and nothing more.
- A source with no link is `["Told by a reader in Deal", ""]`.
- `check.py` lists every gap under "credit", so they can be tried again later.
- When the owner is known and has not agreed, link to it or use their own player instead of copying it.

## The words

Told as a story, in plain British English. Set the place first, let one thing lead to the next, and let the frightening part arrive when it arrives. Three to six paragraphs, 150 to 350 words. Stone circles and thin tales can be shorter.

- The tale and other explanations stand side by side. Nobody is told what is real.
- A detail that belongs to the tale can stay if somebody tells it that way. "People say" and "in some tellings" are fine.
- A real person gets only what a source says. No thoughts, words or feelings added.
- The site never talks about itself, its research or its evidence.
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
| 1 | Bring the children. Easy to reach, daylight, a gentle story |
| 2 | Bring a friend |
| 3 | Be gone by dark |
| 4 | Don't go alone. Remote, dark or known for frightening people |
| 5 | Think again. All of that, or real danger on the ground |
| 0 | Private. A home, or shut |

Leave `last` and `by` empty and both numbers at 0 for a real killing where any of this would be cruel.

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
