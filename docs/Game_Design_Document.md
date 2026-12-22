# Hilbert's Wardrobe: Game Design Document

## Idea

Getting dressed is a choice everyone makes daily. Each piece you put on leaves fewer outfits, yet a small rail already holds more outfits than you could wear. The game makes both visible, and shows that a huge set does not need storing if you can number it.

It is the second room in the same hotel as Hilbert's Kitchen.

## One round

| Step | What the player sees | What happens underneath |
|---|---|---|
| 1. Pick a piece | A wall of alcoves. Each row is a part of the outfit. | The garment, colour, pattern, cloth and cut become one pick. |
| 2. Look in the mirror | The figure wears everything so far, plus the lit piece. | The outfit is sewn again in 3D, layer over layer. |
| 3. Put it on, walk right | The next wall has another lacquer colour. Closed rows are struck out. | Outfits left = the exact number of ways to finish. |
| 4. The curtain | Velvet curtains part on a turning plinth. The alcoves behind show your pieces. | The outfit becomes a ticket number. |

## What narrows the choices

| Rule | Effect |
|---|---|
| A filled place closes its row | One hat, one coat, one pair of shoes. A one-piece fills the top and the bottoms. |
| An outfit must be whole | Top and bottoms, or a one-piece, plus shoes. With few picks left, the wall only offers what is missing. |
| Weather | The first cold-day piece puts beach things away. The first hot-day piece puts winter things away. |
| Dress code | A dinner jacket puts gym things away, and the reverse. |
| Colours that go together | 48 colours, then 16, 10, 7, 5, 4, and 3 from then on, chosen to suit what is already worn |
| Badges never run out | There is always room for one more badge, so the count never reaches zero. |

## Counting

Small example: 2 tops × 2 bottoms × 3 pairs of shoes = 12 outfits from 7 garments.

The full wardrobe needs care because two rules are either-or (hot or cold, dressy or casual). The count uses inclusion and exclusion:

> hot-day outfits + cold-day outfits − outfits that suit any day

Without the last term, an outfit with no weather-bound piece would be counted twice. The dress code works the same way. The order of picks counts too, so shirt then jeans is a different path from jeans then shirt, though it ends in the same clothes.

All counts use whole-number arithmetic. Nothing is estimated.

## Numbering

1. Two-piece outfits come first, then three, then four, without end.
2. Within a length, whole blocks of tickets are skipped using the counts above.
3. What is left over gives the colour, pattern, cloth and cut.

Every counting number is one path to an outfit, and every path has one number. Numbering always uses the whole wardrobe, so a ticket means the same clothes in every setting.

## How the clothes are made

| Part | Method |
|---|---|
| The figure | A jointed wooden mannequin with a linen body, in four builds: Straight, Curved, Broad, Full |
| Fit | Each garment stands off the body by a set distance and hangs from the widest point above it |
| Layers | A height map around the body records how thick the clothes already are, so a coat goes over a jumper |
| Dressing order | Socks, then shirts that tuck in, then trousers, and so on, whatever order you picked them in |
| Patterns | More than 30 patterns drawn by formula on the graphics card: tartan, ikat, bandhani, fair isle, houndstooth and more |
| Cloth | 56 named cloths and materials share 23 surface types: satin shines, velvet glows at the edge, knit has stitches, denim has a twill line |

No picture files and no 3D model files are used.

## Look

| Element | Choice | Reason |
|---|---|---|
| Setting | Hotel cloakroom, 1920s | Same hotel as the kitchen. A cloakroom already gives you a number for your clothes. |
| Wall | Fluted lacquer, brass sunbursts, stepped arches, quilted lining | Pale padded alcoves let any cloth colour stand out |
| Mirror | A tall arched glass, always in view | People judge clothes on a body, not on a hanger |
| Ending | Velvet curtain and turning plinth | A reveal, like the cloche in the kitchen |
| Type | Federo for titles, Jost for text and numbers | Shared with the kitchen |

## Screens

| Window | Layout |
|---|---|
| Tall desktop | Ticket with two rows of dials, mirror and three sample outfits on the right |
| Laptop height (840 px or less) | One row of four dials, so the lit alcove stays in view |
| Phone | Ticket at the bottom, small mirror beside "See 5 paths" |

## Limits

- Names are assembled by rule, so some are odd.
- The temperature is an estimate from clo values, for a gentle walk in dry, still air.
- Tickets go up to 300 digits, which is about 70 pieces, mostly badges.
- Some layered outfits still show small overlaps, for example a hood under a poncho.
