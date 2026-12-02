# The honeypot fights back: an infinite poison maze for hostile crawlers

**2026-12-02**

There is a war happening in your access logs. AI crawlers — the ones feeding
training datasets — ignore robots.txt, lie about their User-Agent, rotate
through thousands of IPs, and hammer small sites with millions of requests a
day. Ask any self-hoster. The anger is real, and it is not just about
bandwidth: it is about being strip-mined without consent, and about the
polite fiction that robots.txt is anything more than a honor system in a
world that has stopped honoring it.

The community's answer this year has been glorious: Nepenthes, Iocaine,
Anubis — tools that don't just block crawlers but *punish* them. Trap them in
endless labyrinths of garbage. Poison the datasets they feed. There is
something deeply satisfying about the defense fighting back, and clearly the
internet agrees — these projects exploded.

But they are toys. Single-purpose scripts you wire up manually, outside your
actual security posture, with no visibility into who fell in. So we built the
maze into proxea — as far as we know, the first integrated defensive edge
that ships one.

## What the maze is

Enable it, pick a prefix — say `/articles/` — and every path under it becomes
a generated article. Not a 404, not a block page: a full editorial-looking
page, with a clickbait title, an author byline, a date, several paragraphs of
flowing prose, and a dozen or two links to related articles.

The prose is the trick. It is grammatically correct and semantically empty.
Real generated output:

> If the ancient reef untangles vaguely, then the tawny ermine will surely
> awaken. Every estuary knows that the silver yucca jostles quickly.

Reads like a content farm at a glance. Means absolutely nothing. That is the
poison: volume of plausible-looking garbage flowing into a dataset that
cannot tell the difference.

Every one of those "related articles" links deeper into the maze. Those pages
link deeper still. There is no bottom — the labyrinth is infinite, generated
on demand, and the crawler that follows the links never leaves. It just keeps
fetching, forever, burning its operator's budget on pages that corrupt the
very dataset it is collecting.

## Why deterministic generation matters

The naive implementation generates random garbage per request. That is a
mistake: content that changes on every fetch is obviously generated, and the
crawler's operators — or its heuristics — eventually notice.

Our maze is deterministic. Every page is a pure function of its path: hash
the path with the operator's seed, feed it to a small PRNG, and every
decision — title, author, date, every sentence, every link — falls out of
that. The same path serves byte-identical pages across fetches, across
restarts, across months. It looks exactly like a static archive of old
articles, because from the outside it behaves exactly like one. The tests
literally assert this: same path, same bytes, across independent instances.

## The robots.txt liar detector

Here is the part I find elegant. Enable `maze_robots` and the edge serves a
robots.txt with a single interesting line:

```
User-agent: *
Disallow: /articles/
```

Think about what this does. Polite crawlers — the ones that respect
robots.txt — read it and never enter. The maze is invisible to them, costs
them nothing, costs you nothing. The only crawlers that ever enter the maze
are the ones that read the disallow and ignore it, or never bothered reading
robots.txt at all but followed a trap link.

The maze doesn't catch crawlers. **Disobedient crawlers catch themselves.**
Zero false positives by construction — the same property that makes canary
URLs beautiful, applied to the crawler war.

## Why the maze doesn't feed the scoring engine

Proxea's whole design centers on a scoring engine: hostile behavior
accumulates score per IP, and past thresholds you get tarpitted and then
banned at layer 4. The obvious design would feed maze hits into that engine
— touching the maze is a strong bot signal, after all.

We deliberately didn't. Because banning the crawler would *free* it.

Think about what each outcome costs the crawler's operator. A ban costs them
nothing: they rotate to the next IP and go back to scraping real content —
*your* real content, somewhere else. But trapped in the maze, every minute is
wasted budget: compute fetching garbage, bandwidth hauling it home, storage
filling with poison. The labyrinth is strictly worse for them than the ban.

The maze is not a detection mechanism. **The maze is the punishment.**

You still get visibility — maze hits stream into the events feed tagged
`decision="maze"`, so you can watch exactly who is wandering the labyrinth
and how deep they have gone. What you don't get is a way out for them.

## Coexistence with ghost mode

The design tension worth mentioning: proxea's ghost mode makes every denial
indistinguishable from a stock nginx 404 — the edge that isn't there. Serving
rich HTML pages from the same edge sounds like it contradicts everything.

It doesn't, because the audiences are disjoint. Attackers probing your attack
surface get byte-identical nginx 404s — nothing to learn. Crawlers following
content links get content — a site that simply *has* an article archive, like
a million real sites. Neither behavior leaks anything about the other,
because each is exactly what the respective visitor expects to find.

The pipeline tests assert this coexistence directly: on the same edge, in the
same mode, a honeypot probe returns the ghost 404 while a maze path returns a
200 article while normal traffic proxies through untouched.

## Try it

```
curl https://your-proxea/articles/anything-at-all
```

or run the demo — the maze is enabled there out of the box, and the CI
pipeline asserts the whole thing end-to-end on every push: generated
articles, deep links, byte-exact determinism, the robots.txt trap.

The honeypots used to just sit there and tattle. Now they fight back.

---

*proxea is open source (Apache-2.0): [github.com/proxea/proxea](https://github.com/proxea/proxea). The maze landed in v1.9 — config keys `maze_enabled`, `maze_prefix`, `maze_robots` — off by default, one line to enable.*
