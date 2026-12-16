# Don't block AI bots. Block the ones that ignore you.

**2026-12-16**

Most advice about AI crawlers comes in two flavours: "block them all" and "you
can't do anything, buy a bigger server". Both are wrong for most sites, and the
reason is in your access log, not in a policy debate.

## Two very different kinds of AI traffic

Some AI bots are polite. GPTBot, ClaudeBot, OAI-SearchBot and Meta's crawler
fetch robots.txt, follow it, and identify themselves. Blocking all of them has a
real cost now: AI assistants are a discovery channel, and a site that blocks
every AI bot can disappear from the answers people read instead of search
results. Several managed WordPress hosts learned this the hard way when their
platform-level blocks quietly cut customer sites out of AI search
([Search Engine Land covered one case](https://searchengineland.com/managed-wordpress-blocking-ai-bots-476510)).

The other kind is the problem. Crawlers that never read robots.txt. Scrapers that
send a Chrome User-Agent from a datacenter range and never load a stylesheet.
Bots that walk every search result, filter combination and author archive. WP
Engine reported that across the sites it hosts, most bot activity comes from
*unverified* bots
([2025 Website Traffic Trends](https://wpengine.com/blog/website-traffic-trends-findings/)),
and Kinsta has published infrastructure data on bots requesting add-to-cart
URLs millions of times a day
([Kinsta on bot traffic and hosting cost](https://kinsta.com/blog/bot-traffic-hosting-cost-wordpress/)).

## Why the bad tail costs more than its size

On a WordPress site with a page cache, a polite crawler reading `/blog/post/`
mostly hits the cache. Cheap. The expensive traffic is everything the cache
can't hold:

- internal search (`/?s=...`), often disallowed in robots.txt for exactly this reason
- paginated archives, author pages and feeds with query strings
- the REST API (`/wp-json/...`)
- `wp-login.php` and `xmlrpc.php` probes, which run PHP on every hit

Each of those requests boots WordPress, loads plugins and queries the database.
That is where "the site feels slow but analytics shows normal traffic" comes from.
In the [sample audit](/sample-audit) every uncacheable request in the week came
from a bot, while the polite AI crawlers stayed in the cache.

## The policy that actually works

1. **Keep** humans, search engines and the AI search bots you want to appear in.
2. **Trap** the disobedient: put a path in robots.txt that only a crawler ignoring
   it would ever request. Anything that walks into it has identified itself, with
   no false positives from compliant bots.
3. **Score** behaviour, not User-Agents: a "browser" that never loads assets and
   enumerates archives is not a browser.
4. **Drop repeat offenders before PHP runs**, at the firewall, so they stop
   costing CPU at all.
5. **Decide on training crawlers on purpose**: allow, throttle or block. It is a
   business choice, not a reflex.

This is the model [proxea](https://github.com/proxea/proxea) implements: an
open-source edge (Apache-2.0) that sits in front of your existing server, scores
behaviour, keeps the robots.txt trap, and bans at layer 4.

## Find out which kind you have

You don't need to guess. Paste a slice of your access log into the
[analyzer](/analyze); it runs entirely in your browser. If you'd rather have a
person read it, [the audit is free](/services): one week of logs in, a written
report in 48 hours, and an honest answer, including "you don't need anything"
when that's the truth.
