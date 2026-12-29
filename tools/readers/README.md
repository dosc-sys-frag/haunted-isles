# How stories are written and read

**Since 27 December 2026, about 20:30, every place's story is done this way.** James read five Galway stories made like this and said that they were "all really good", with "barely any changes apart from the first lines". The way before it, five passes and two readers with pages of questions, kept letting bad lines through and made some of its own.

1. **Two decisions, before any writing.** Who do we follow? What's the one strange thing? One line each. If they can't both be filled in, it isn't ready, or it isn't a story for the site.
2. **A new writer** gets `writer.md` with those two lines filled in, the original account, and three pieces that James has passed: `burtonlincoln`, `aranslip`, `renvyle`, `kilchreest`, `mcdonagh` or `whitetrout`. Nothing else: no skill, no rules, no list of faults.
3. **Two new readers tell it back.** Each gets `tell-back.md` and the piece, and not the other's answers. **It's a NO if both of them quote the same sentence,** or if either can't say how one thing led to the next, or why somebody did something that the story turns on. A mystery that's meant to be there isn't a fault. A sentence that only one of them quotes is left alone.
4. **Another new reader reacts.** They get `react.md` and the piece. YES, or NO with the first place that stops them. This comes second, because somebody who likes a story forgives what doesn't make sense: on 27 December one said YES to the night boats, and James said that it was "absolute gobbledygook". Both of the readers who told it back had quoted the same three sentences.
5. **After a NO, a new writer starts again.** Change the two lines first if the story was being told from the wrong side. Never patch it, and never tell the next writer to explain something: that's how the night boats got worse. If a part of the account doesn't hold together, leave that part out. **After three goes, don't stop: tell it another way.** Look at what the readers tripped on in all three. It's nearly always one thing: it's told out of order, two people can't be told apart, or a part of the account doesn't fit. Change that, and go again until it passes. A good story isn't left unfinished for James to find (James, 27 December, 21:55, on four in Meath: "I'm a little bit baffled as to why you didn't just write these up properly if you knew that they weren't quite right").
6. **The line under the title is written last,** by somebody who isn't the writer, and is tried with `top-line.md` on a reader who sees only the titles and the lines.
7. **The facts are checked last,** against the account, and only to put right what's wrong.
8. **A batch is read side by side,** to see if they've begun to sound the same.

**A hollow way with a story is a place's story too,** however short it is, and goes through all of this. On 29 December 2026 James found that nearly all of them were two or three facts stuck together. They'd been written without the readers. The two lines still have to be filled in: if a lane has no one strange thing, it stays a measured lane with no story.

**Headings, buttons, messages, the line at the top of a page and the text for sharing** go to one new reader with `labels.md`, each with where it is and what comes after it. A heading that's used on many pages is tried with what comes after it on three different ones. James, 29 December 2026, on "Where it's done": "horrible language".

**If you catch yourself patching, stop.** Changing a sentence to answer a complaint is patching, whoever made the complaint, James included. Each patch makes the sentence shorter and simpler, until the piece is squeezed flat or sounds as if it's for a child. One slip in a piece that works can be put right by writing its paragraph again. The second time you go back to the same piece, put it away, go back to the account and write it again from the top, for an adult. The fairy boats was mended four times and James said that it had become "almost baby-like language" (27 December, 21:00). Written again from nothing, it passed.

A piece can make perfect sense and still be babyish, because the simplest sentences are the easiest to tell back. So both kinds of reader are needed.

What James says goes into `react.md` in his own words, and never into `writer.md`.

**The two pages of questions below are for everything that isn't a place's story:** ley lines and roads, old stones, county openings, captions and short lines.

---

# The two readers

Every new or rewritten piece is read by two people who have never seen it, each with their own page of questions. A reader gets the finished words (name, place, top line, text) and the questions, and nothing else: no sources, no conversation.

1. `1-story.md`, when the draft holds together. Is it strange, and does it finish what it starts?
2. `2-sentences.md`, after the last change of all. One sentence at a time, then the paragraph openings in a row. If anything it marks BAD is mended, those lines are read once more. SMALL ones are a matter of judgement.

The same two read everything on the site. The sentence questions never vary. In the story questions, number 2 has a line for each kind of piece. A GAP is something to look into, and not everything it lists needs filling. OPEN is meant to be there.

`python3 tools/readers/gather.py KIND OUTDIR` lays the site's words out in files for them, eight pieces to a file.

A page of questions is changed only when a fault gets past it. Then try both on `test.md`, which is eight old versions with these faults left in:

- Eastwell: never says who won the battle; nothing in it is strange.
- Burton: "it agreed".
- Chertsey: nothing in it is strange; "There was one hope for him."
- Carhampton: "The tree that matters is the oldest one."
- Mag's Well: the top line; "The well took her name, unless the name was there already."
- Gibbet Oak: the top line; "It's called wassailing, and it outlived the commissioners."
- Combwell: three paragraphs running that start with "The".
- The old opening of Patterns: "you keep meeting the same sort of people", which sounds clever and says nothing, and "Most of them have no idea that we're here. A few of them do", which is one thought said twice.

- Galway, three lines that got through on 27 December: "An old woman saw something when the horses were brought down to the boat, and she kept it to herself", "He looked, and there it was, and after that he believed that it really was his son", and "County Galway has cattle country on one side of it and the bare rocks of Connemara and the islands on the other, and all over it people used to say that the dead don't go far". The first and the last were written to answer a reader: one had said that a top line gave too much away, and one that the opening had no scenery in it. A reader's complaint is a reason to look, not an order.

- Bruce Castle, the old version, which was live until 27 December. "Every November Lady Coleraine is up on the balcony again" means nothing to somebody who hasn't read the story. In "It's the local museum now", "it" has nothing to point to. It ends on dummies falling over, which has nothing to do with her. The line that nearly replaced it was no better: "a note of the noises", when nobody had been told of any.

- County Galway, the next opening, which James stopped at 19:07: one man's story told from start to finish (the match, the message, the desk, the paper, the match again). Both readers had passed it, because the question asked for one thing told at its own pace and to the end. It asks now if the opening is an overview.

**Mend the paragraph, not the sentence.** On 27 December most of the bad lines in Galway had been put in while mending one sentence to answer a reader. Write the paragraph again, read it through with the ones on either side, and have it read once more by somebody new.

On 26 December 2026 the two of them found all of the first eight. They have also been tried on ley lines and old roads, old stones, a told story, and the openings of nine county pages. Both readers let the first nine of those through, and James called them "terrible", because nobody had been asked if they read like something squeezed down. The question for a county asks that now. If a change to the questions makes them miss one, put the questions back.
