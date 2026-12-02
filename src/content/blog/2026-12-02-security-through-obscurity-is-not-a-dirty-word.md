# Security through obscurity is not a dirty word

**2026-12-02**

Every security community has its incantations — phrases repeated so often
they stop meaning anything. Near the top of the list: *"security through
obscurity is not security."* It gets deployed the moment anyone suggests
hiding, renaming, or camouflaging any part of a system, usually to end the
conversation. I build a product whose entire premise is camouflage, so let
me make the case that the incantation is not just incomplete — applied the
way people apply it, it is actively wrong.

## What Kerckhoffs actually said

The principle everyone is half-remembering is Kerckhoffs's, from 1883: a
cryptosystem should remain secure even if everything about it, *except the
key*, is public. It is a statement about **keys**. It says your safety must
not depend on the adversary not knowing your design — because designs leak,
and you cannot rotate an architecture the way you rotate a key.

Notice what it does not say. It does not say information is free for the
attacker. It does not say you should help the attacker measure you. It does
not say feedback should be accurate. Kerckhoffs describes a floor — the
worst case you must survive — not a ceiling on how much friction you are
allowed to add above that floor.

## Attackers run on measurements

Think about what an attack actually is, mechanically. A scanner sends a probe
and reads the response. The response is a measurement: does this path exist?
Is this login real? Was I blocked, or is there nothing here? Every
measurement feeds the next decision. Automated attacks are not magical —
they are feedback loops, and feedback loops die without feedback.

This is the economy of the internet's background radiation. Scanning a
million hosts is cheap because the scanner learns something decisive from
each one in milliseconds: a login page, a version string, a branded block
page, an interesting error. When a probe returns something indistinguishable
from nothing, the loop has no input. The scanner does not get angry or
curious — it does the economically rational thing and moves on to the next
host, because there is always a next host.

That is what camouflage buys in the real world: not invisibility against a
determined human, but the collapse of the attacker's signal-to-noise ratio.
You are not hiding the fact that a server exists — it answers connections,
after all. You are erasing the oracle that tells the attacker what their
probe meant.

## Everyone already does this — they just don't admit it

The strange thing about the incantation is how selectively it is applied,
because working defenders use obscurity constantly and proudly:

- **Canary tokens** — the entire mechanism is obscurity. A URL or credential
  that exists only to be touched. Its value is literally zero if the attacker
  knows it exists, and nobody calls Thinkst "security through obscurity"
  as an insult.
- **Honeypots** — same mechanism, bigger. Their value is that attackers
  cannot tell them apart from real assets.
- **Unlisted hostnames, nonstandard control panels, undisclosed
  infrastructure layouts** — standard practice in every serious ops team.
- **Uniform error responses** — the reason your login says "invalid
  credentials" instead of "wrong password" is explicitly to deny the
  attacker a measurement. Nobody objects to this one either.

So the debate was never whether obscurity is a valid layer. It obviously is.
The real question — the one worth having — is whether it is your *only*
layer. And that is a completely different conversation.

## The honest limits

Camouflage is not armor, and I sell neither magic nor excuses:

- A targeted human attacker with time and motivation will eventually probe
  through any uniform response. Timing analysis, behavioral edges, sheer
  persistence — a determined adversary is a different threat model, and
  obscurity alone loses there.
- Nothing here patches your application, rotates your secrets, or writes
  your access control rules. If your auth is broken, a nice 404 page saves
  you from nothing.
- Obscurity that you depend on is fragile. Obscurity that you merely
  *benefit from* is free margin.

Which is why in proxea the camouflage is the outermost layer, not the
foundation. Behind the uniform nginx 404 there is a real WAF running OWASP
CRS rules, a scoring engine watching behavior per IP, and nftables bans
that do not care what the attacker believes — a dropped packet is a dropped
packet whether or not it was misleading-looking. The camouflage denies the
attacker information; the layers behind it deny them access. Neither is a
substitute for the other, and neither needs to be.

Militaries figured this out a century ago: nobody argues that soldiers
should wear bright orange because camouflage is "obscurity, not security."
Camouflage is what you do *in addition to* armor, cover, and training —
because making the enemy's measurements useless is obviously, trivially,
worth doing. The only place anyone ever forgot that is internet security,
and it is time to unforget it.

---

*If this argument annoys you, the [threat model](https://proxea.dev/docs/03-threat-model)
is the most precise version of the counterargument — it says exactly what
proxea does not protect against, in writing.*
