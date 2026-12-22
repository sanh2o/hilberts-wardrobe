// The wardrobe. One line per garment:
// Name | row | rack | weather+dress | cloth group | shape | clo | dressy | rain | comfort | bold | fact
//
// row     : which part of the outfit it fills (see ROWS)
// rack    : u everyone, m mostly menswear, w mostly womenswear (only used by the rack filter)
// weather : h hot only, c cold only, - any    dress: d dressy only, c casual only, - any
// clo     : how warm it is. 1 clo is roughly a business suit
// scores  : 0 to 5

export const ROWS = [
  { id: 'one',    name: 'One-piece',   phrase: 'Slip into',            icon: 'dress',   light: '#ffe3ea', ink: '#9c2450' },
  { id: 'top',    name: 'Top',         phrase: 'Put on',               icon: 'tee',     light: '#fff1d6', ink: '#8a5a10' },
  { id: 'bottom', name: 'Bottoms',     phrase: 'Step into',            icon: 'legs',    light: '#dfe8ff', ink: '#2b4a94' },
  { id: 'mid',    name: 'Layer',       phrase: 'Layer on',             icon: 'jumper',  light: '#ffdcc4', ink: '#a2461a' },
  { id: 'outer',  name: 'Coat',        phrase: 'Throw on',             icon: 'coat',    light: '#e2dcf4', ink: '#54408c' },
  { id: 'feet',   name: 'Shoes',       phrase: 'Walk out in',          icon: 'shoe',    light: '#e6f2d8', ink: '#4c6c1c' },
  { id: 'legs',   name: 'Socks',       phrase: 'Pull up',              icon: 'sock',    light: '#d8f0ec', ink: '#1c6c64' },
  { id: 'head',   name: 'Hat',         phrase: 'Top it with',          icon: 'hat',     light: '#fff3c4', ink: '#846404' },
  { id: 'eyes',   name: 'Eyewear',     phrase: 'Look through',         icon: 'specs',   light: '#e4ecf0', ink: '#3c5464' },
  { id: 'neck',   name: 'Neck',        phrase: 'Knot at the neck',     icon: 'tie',     light: '#ffd9dc', ink: '#a0202c' },
  { id: 'waist',  name: 'Waist',       phrase: 'Cinch with',           icon: 'belt',    light: '#efe2d0', ink: '#6c4418' },
  { id: 'hands',  name: 'Hands',       phrase: 'Finish the hands with', icon: 'glove',  light: '#f0dcf0', ink: '#7c347c' },
  { id: 'carry',  name: 'Bag',         phrase: 'Carry',                icon: 'bag',     light: '#dcecdc', ink: '#2c6440' },
  { id: 'drape',  name: 'Wrap',        phrase: 'Drape on',             icon: 'shawl',   light: '#d6ecf8', ink: '#1c5c84' },
  { id: 'pin',    name: 'Badge',       phrase: 'Pin on',               icon: 'badge',   light: '#fbeecb', ink: '#94680c' },
];

const FIT = ['slim', 'regular', 'relaxed', 'oversized', 'cropped', 'long'];
// Each group says what the pattern, cloth and cut dials offer.
export const GROUPS = {
  C: { pat: ['plain', 'pinstripe', 'wide-stripe', 'gingham', 'tartan', 'windowpane', 'polka-dot', 'floral', 'paisley', 'ikat', 'block-print', 'tie-dye', 'chevron', 'star', 'leopard', 'colour-block'],
       fab: ['cotton', 'linen', 'silk', 'satin', 'flannel', 'velvet', 'khadi', 'seersucker', 'chambray', 'sequin'], fit: FIT, labels: ['Pattern', 'Cloth', 'Cut'] },
  T: { pat: ['plain', 'gold-bordered', 'bandhani', 'block-print', 'ikat', 'paisley', 'floral', 'leheriya', 'brocade', 'wide-stripe', 'polka-dot', 'temple-bordered'],
       fab: ['silk', 'cotton', 'khadi', 'chiffon', 'georgette', 'linen', 'velvet', 'satin', 'organza'], fit: ['slim', 'regular', 'relaxed', 'flowing', 'short', 'long'], labels: ['Pattern', 'Cloth', 'Cut'] },
  K: { pat: ['plain', 'breton-stripe', 'argyle', 'fair-isle', 'colour-block', 'chevron', 'polka-dot', 'star', 'marled'],
       fab: ['lambswool', 'merino', 'cashmere', 'mohair', 'cotton-knit', 'alpaca', 'acrylic'], fit: FIT, labels: ['Pattern', 'Yarn', 'Cut'] },
  J: { pat: ['plain', 'breton-stripe', 'wide-stripe', 'colour-block', 'camo', 'tie-dye', 'polka-dot', 'star', 'chevron', 'leopard'],
       fab: ['cotton-jersey', 'fleece', 'polyester', 'bamboo-jersey', 'mesh', 'towelling'], fit: FIT, labels: ['Pattern', 'Cloth', 'Cut'] },
  D: { pat: ['raw', 'stonewashed', 'bleached', 'acid-washed', 'embroidered', 'patchwork', 'pinstripe', 'painted'],
       fab: ['denim', 'stretch-denim', 'selvedge-denim', 'corduroy', 'canvas'], fit: FIT, labels: ['Finish', 'Cloth', 'Cut'] },
  W: { pat: ['plain', 'pinstripe', 'windowpane', 'houndstooth', 'herringbone', 'tartan', 'gingham', 'wide-stripe', 'floral'],
       fab: ['worsted-wool', 'tweed', 'wool-flannel', 'linen', 'velvet', 'cashmere', 'cotton-drill', 'camel-hair'], fit: FIT, labels: ['Pattern', 'Cloth', 'Cut'] },
  R: { pat: ['plain', 'colour-block', 'camo', 'polka-dot', 'wide-stripe', 'tartan', 'star', 'leopard'],
       fab: ['nylon', 'waxed-cotton', 'rubberised-cotton', 'recycled-polyester', 'ripstop'], fit: FIT, labels: ['Pattern', 'Cloth', 'Cut'] },
  L: { pat: ['smooth', 'polished', 'two-tone', 'croc-embossed', 'stitched', 'woven', 'painted', 'metallic'],
       fab: ['leather', 'suede', 'canvas', 'vegan-leather', 'patent-leather'], fit: ['slim', 'classic', 'chunky', 'tall'], labels: ['Finish', 'Material', 'Shape'] },
  H: { pat: ['plain', 'wide-stripe', 'tartan', 'houndstooth', 'floral', 'polka-dot', 'herringbone', 'colour-block'],
       fab: ['felt', 'straw', 'cotton', 'wool', 'velvet', 'raffia'], fit: ['small', 'classic', 'wide', 'tall'], labels: ['Pattern', 'Material', 'Shape'] },
  M: { pat: ['polished', 'brushed', 'enamelled', 'hammered', 'two-tone', 'antique'],
       fab: ['gold', 'silver', 'brass', 'copper', 'steel', 'resin', 'wood'], fit: ['small', 'medium', 'large', 'oversized'], labels: ['Finish', 'Material', 'Size'] },
};

export const COLOURS = [ // the first twelve go with everything
  ['white', '#f6f5f1'], ['ivory', '#ece3cd'], ['stone', '#c3b8a4'], ['camel', '#b98a55'], ['chocolate', '#4e3122'], ['silver-grey', '#a9adb1'],
  ['slate', '#5c6670'], ['charcoal', '#36383d'], ['black', '#17171a'], ['navy', '#1c2a4a'], ['taupe', '#857565'], ['denim-blue', '#4a6a92'],
  ['scarlet', '#cf2027'], ['crimson', '#9e1b34'], ['burgundy', '#5e1526'], ['rust', '#a6431f'], ['coral', '#ee6a50'], ['salmon', '#f0957e'],
  ['blush', '#ecbcb4'], ['rose', '#d65f7e'], ['fuchsia', '#c91f74'], ['magenta', '#9a1f6c'], ['plum', '#5c2450'], ['orchid', '#b678b4'],
  ['lilac', '#c0aad8'], ['violet', '#6b3fa0'], ['indigo', '#34307c'], ['cobalt', '#1f4db0'], ['royal-blue', '#2f6bd0'], ['sky-blue', '#86bbe0'],
  ['powder-blue', '#bcd4e4'], ['teal', '#147078'], ['turquoise', '#27a8a8'], ['peacock', '#0c5468'], ['mint', '#a4d8bc'], ['emerald', '#127a4c'],
  ['bottle-green', '#14432f'], ['forest-green', '#2f5a30'], ['olive', '#6b6b2c'], ['sage', '#9caa84'], ['lime', '#a8c82c'], ['pistachio', '#c6d49a'],
  ['mustard', '#cf9a1e'], ['saffron', '#ee9a1a'], ['marigold', '#f4b41e'], ['lemon', '#f2dc4a'], ['tangerine', '#ec6f1c'], ['terracotta', '#b8593a'],
];
// How many colours are still offered at each pick.
export const COLOURS_OPEN = [48, 16, 10, 7, 5, 4, 3];

const RAW = `
Wrap dress|one|w|--|C|dress len=midi sl=.72 neck=v nd=.17 wrap=1 flare=.11 folds=9|.35|3|0|4|3|Diane von Furstenberg made it famous in 1974. One long tie closes it, so it fits a body that changes size.
Shirt dress|one|w|--|C|dress len=knee sl=.5 neck=collar btn=9 belt=1 flare=.07 folds=8|.3|2|0|4|2|A shirt that kept going. The belt makes a waist where the cloth has none.
Sundress|one|w|hc|C|dress len=knee sl=0 neck=strap flare=.17 folds=11|.2|1|0|5|3|Bare shoulders lose heat fast, because skin there is close to large blood vessels.
Cocktail dress|one|w|-d|C|dress len=knee sl=0 neck=scoop flare=.02 folds=0 fit=1|.25|4|0|2|3|Cocktail hour needed its own dress in the 1920s: too late for daywear, too early for a gown.
Evening gown|one|w|-d|C|dress len=floor sl=0 neck=strap nd=.12 flare=.15 folds=7 fit=1|.35|5|0|2|4|Cut diagonally across the weave, woven cloth stretches. That bias cut is why a silk gown clings and swings.
Ball gown|one|w|-d|C|dress len=floor sl=0 neck=boat flare=.44 folds=15 wide=1|.5|5|0|1|5|The bell shape needs layers of stiff net underneath. The outer skirt only rides on top.
Maxi dress|one|w|h-|C|dress len=ankle sl=.18 neck=scoop flare=.18 folds=10 tiers=3|.28|2|0|5|3|Long and loose is cooler than it looks. Each step pumps air up under the hem.
Sari|one|w|--|T|sari|.45|4|0|3|4|One unstitched length of five to nine metres. Around a hundred ways to drape it have been recorded.
Nauvari sari|one|w|--|T|sari nine=1|.5|4|0|4|5|Nine yards, draped in Maharashtra so that it divides between the legs. You can ride, dance or fight in it.
Lehenga choli|one|w|-d|T|lehenga wide=1|.5|5|0|2|5|The skirt is cut from many tapering panels. More panels mean a fuller circle when you spin.
Anarkali|one|w|-d|T|dress len=calf sl=.92 neck=scoop flare=.26 folds=16 high=1 churi=1|.45|4|0|4|4|It flares from above the waist through long triangular panels called kalis.
Jumpsuit|one|w|--|C|jumpsuit neck=v nd=.13 sl=.22 leg=wide belt=1|.4|3|0|3|3|Made for people who jumped out of aeroplanes. A single piece cannot come untucked in the wind.
Dungarees|one|u|-c|D|dungarees|.45|0|1|5|2|Named after dungri, a coarse cotton cloth once traded through Mumbai.
Boiler suit|one|u|-c|D|jumpsuit neck=collar sl=1 leg=straight btn=8 pock=1 belt=1|.6|0|1|4|2|Worn by the men who climbed into boilers to clean them. With no gap at the waist, soot stays out.
Yukata|one|u|h-|T|robe obi=1|.35|3|0|4|4|A cotton summer kimono. Wrap the left side over the right. The other way round is for dressing the dead.
Qipao|one|w|-d|T|dress len=calf sl=.14 neck=mandarin flare=-.01 folds=0 fit=1 slit=1 diag=1|.3|5|0|2|4|The fitted form took shape in 1920s Shanghai. The side slits are there so you can walk.
Kaftan|one|u|h-|T|dress len=ankle sl=.8 bell=1 neck=v nd=.12 flare=.13 folds=7 loose=1|.3|2|0|5|4|A loose robe keeps a layer of moving air against the skin, which helps sweat dry.
Wetsuit|one|u|cc|R|jumpsuit neck=mandarin sl=1 leg=skinny zip=1 tight=1|.8|0|5|1|3|The rubber is full of gas bubbles. They insulate, and your body warms the thin film of water inside.
Onesie|one|u|cc|J|jumpsuit neck=mandarin sl=1 leg=jogger zip=1 hood=1 loose=1|.9|0|0|5|4|One zip, no waistband, no decisions.
T-shirt|top|u|--|J|top len=hip sl=.22 neck=crew|.1|0|0|5|1|The US Navy issued it as underwear in 1913. It took a few decades to be seen on its own.
Oxford shirt|top|u|--|C|top len=hip sl=1 neck=collar btn=7 pock=1 cuff=1 tuck=1|.25|3|0|3|1|The story goes that polo players pinned their collars down so they would not flap.
Tuxedo shirt|top|u|-d|C|top len=hip sl=1 neck=collar btn=6 bib=1 cuff=1 tuck=1|.25|5|0|2|2|Studs replace the buttons, and pleats stiffen the front so it stays flat all evening.
Flannel shirt|top|u|c-|C|top len=hip sl=1 neck=collar btn=7 pock=2 cuff=1 loose=1|.35|1|0|5|2|Brushing raises tiny fibres that hold still air. Still air, not the cloth itself, keeps you warm.
Polo shirt|top|u|--|J|top len=hip sl=.24 neck=collar btn=3 short=1|.15|1|0|4|1|Tennis champion René Lacoste wore his short-sleeved version on court in 1926.
Breton top|top|u|--|K|top len=hip sl=.74 neck=boat stripe=1|.2|1|0|5|2|An 1858 French navy order fixed the stripes: 21 white ones, and 20 or 21 blue.
Aloha shirt|top|u|hc|C|top len=hip sl=.28 neck=camp btn=6 pock=1 loose=1|.12|0|0|5|5|Early ones, in 1930s Honolulu, were often sewn from Japanese kimono cloth.
Tank top|top|u|h-|J|top len=hip sl=0 neck=scoop nd=.08 arm=1|.06|0|0|5|2|"Tank" was an old word for a swimming pool. The top took its name from the tank suit.
Turtleneck|top|u|c-|K|top len=hip sl=1 neck=turtle slimf=1 tuck=1|.3|2|0|3|1|The folded collar warms the neck, where a lot of blood runs close to the skin.
Rugby shirt|top|u|-c|J|top len=hip sl=1 neck=collar btn=3 short=1 hoop=1|.3|0|0|4|2|The cloth is thick because it gets pulled. Rubber buttons do less harm in a tackle.
Football shirt|top|u|-c|J|top len=hip sl=.28 neck=v nd=.04 num=1 loose=1|.1|0|0|5|3|Polyester hardly absorbs water. Sweat spreads along the fibres and dries from there.
Silk blouse|top|w|-d|C|top len=hip sl=1 neck=v nd=.12 bow=1 cuff=1 loose=1 tuck=1|.18|4|0|3|2|Silk fibre is roughly triangular in section, so it bends light like a prism. That is the shine.
Peasant blouse|top|w|h-|C|top len=waist sl=.7 bell=1 neck=off gather=1|.15|1|0|5|3|A straight strip of cloth pulled up on a cord fits almost anyone.
Camisole|top|w|h-|C|top len=waist sl=0 neck=strap nd=.05 tuck=1|.05|2|0|4|2|It began as underwear and moved outside in stages, as many clothes do.
Crop top|top|w|h-|J|top len=crop sl=.16 neck=crew slimf=1|.06|0|0|4|3|Pair it with something high at the waist and the gap nearly disappears.
Kurta|top|u|--|T|top len=thigh sl=1 neck=mandarin btn=4 short=1 slit=1 loose=1|.25|3|0|5|2|Cut mostly from rectangles, so little cloth is wasted. The side slits let you sit cross-legged.
Dashiki|top|u|h-|T|top len=hip sl=.4 neck=v nd=.08 yoke=1 bell=1 loose=1|.18|2|0|5|5|A loose West African pullover. The name comes from Yoruba, which took it from Hausa.
Guayabera|top|m|h-|C|top len=hip sl=.28 neck=collar btn=6 pock=4 tucks=1 loose=1|.12|3|0|5|2|Four pockets and rows of tiny pleats. In much of the Caribbean it is formal wear.
Jeans|bottom|u|-c|D|pants leg=straight pock=1 stitch=1|.25|1|1|4|1|Indigo coats the outside of each yarn and leaves the core white. That is why jeans fade.
Skinny jeans|bottom|u|-c|D|pants leg=skinny pock=1 stitch=1|.22|1|1|3|2|One to three per cent elastane is enough to turn stiff denim into something that bends.
Flares|bottom|u|-c|D|pants leg=flare pock=1 stitch=1|.25|1|0|4|4|Sailors wore wide legs that rolled up easily when they washed the deck.
Chinos|bottom|u|--|C|pants leg=slim pock=1|.24|2|0|4|1|A hard-wearing cotton twill worn by armies first and offices later.
Suit trousers|bottom|u|-d|W|pants leg=straight crease=1|.25|4|0|3|1|The crease draws one long vertical line, which the eye reads as height.
Wide-leg trousers|bottom|w|--|W|pants leg=wide crease=1 high=1|.27|3|0|5|2|Width at the hem balances width at the shoulder.
Corduroys|bottom|u|c-|D|pants leg=straight pock=1 cord=1|.3|1|0|4|2|The ridges are called wales and are counted per inch. A low number means fat ridges.
Cargo trousers|bottom|u|-c|C|pants leg=loose cargo=1|.27|0|1|5|2|British soldiers had the first big thigh pocket in 1938. It held maps.
Joggers|bottom|u|-c|J|pants leg=jogger draw=1|.28|0|0|5|1|The ribbed cuff keeps the hem off the ground and out of a bicycle chain.
Leggings|bottom|w|-c|J|pants leg=tights|.15|0|0|5|2|Elastane can stretch to about five times its length and still spring back.
Shorts|bottom|u|h-|C|pants leg=shorts pock=1|.1|1|0|5|1|In Bermuda, knee-length shorts with long socks count as business dress.
Swim shorts|bottom|u|hc|R|pants leg=short2 draw=1|.06|0|3|5|3|The mesh lining and small eyelets let water drain and trapped air escape.
Cycling shorts|bottom|u|-c|J|pants leg=cycle|.08|0|0|3|2|A long inner leg stops the thigh rubbing on the saddle.
Palazzo trousers|bottom|w|h-|T|pants leg=palazzo high=1|.2|3|0|5|3|At a standstill they look like a skirt. The surprise comes when you walk.
Churidar|bottom|u|-d|T|pants leg=churidar|.2|3|0|3|2|Cut longer than the leg, so the extra gathers in rings at the ankle like a stack of bangles.
Patiala salwar|bottom|u|--|T|pants leg=patiala|.28|2|0|5|4|Deep pleats fall from a band at the hip. It takes about twice the cloth of a plain salwar.
Dhoti|bottom|m|h-|T|pants leg=dhoti|.15|3|0|5|4|One length of about four and a half metres, folded and tucked. No seams, no pins.
Lungi|bottom|m|hc|T|skirt len=calf flare=.02 folds=3 front=1|.12|0|0|5|3|A tube of cloth knotted at the waist. Fold it to the knee when there is work to do.
Pencil skirt|bottom|w|-d|W|skirt len=knee flare=-.015 folds=0|.18|4|0|2|1|The slit at the back is not decoration. Without it, the stride would be too short.
A-line skirt|bottom|w|--|W|skirt len=knee flare=.13 folds=5|.2|2|0|4|1|Christian Dior named the shape in 1955: narrow at the top, wide at the hem, like the letter.
Pleated skirt|bottom|w|--|W|skirt len=calf flare=.12 folds=26 sharp=1|.22|3|0|4|3|Full pleats use about three times the hem width in cloth.
Mini skirt|bottom|w|--|D|skirt len=mini flare=.05 folds=3 pock=1|.1|1|0|3|3|Mary Quant said she named it after her favourite car.
Maxi skirt|bottom|w|h-|T|skirt len=ankle flare=.2 folds=13 tiers=3|.2|2|0|5|4|Tiers add fullness without weight at the waist.
Kilt|bottom|m|-d|W|skirt len=knee flare=.07 folds=22 sharp=1 back=1 kilt=1|.35|4|0|4|5|About seven metres of cloth, pleated so carefully that the pattern still lines up.
Jumper|mid|u|c-|K|top len=hip sl=1 neck=crew rib=1|.36|1|0|5|1|Wool can take up nearly a third of its own weight in water before it feels wet.
Cable-knit jumper|mid|u|c-|K|top len=hip sl=1 neck=crew rib=1 cable=1 loose=1|.45|1|1|5|3|Crossing the stitches makes the fabric thicker, so it holds more air.
Cardigan|mid|u|--|K|top len=hip sl=1 neck=v nd=.2 btn=5 rib=1 open=1|.35|2|0|5|1|Named after the Earl of Cardigan, who led the charge of the Light Brigade.
Waistcoat|mid|u|-d|W|top len=waist sl=0 neck=v nd=.2 btn=5 open=1 point=1 arm=1|.13|4|0|3|2|The bottom button stays undone. King Edward VII usually gets the blame.
Hoodie|mid|u|-c|J|top len=hip sl=1 neck=crew hood=1 kanga=1 rib=1 loose=1|.35|0|0|5|1|First made in the 1930s for people working in cold warehouses in New York State.
Sweatshirt|mid|u|-c|J|top len=hip sl=1 neck=crew rib=1 loose=1|.3|0|0|5|1|The small V under some collars was there to stretch and to catch sweat.
Nehru jacket|mid|u|-d|T|top len=hip sl=0 neck=mandarin btn=5 arm=1 pock=1|.15|4|0|4|3|A sleeveless cousin of the achkan: a stand collar and no lapels.
Sweater vest|mid|u|c-|K|top len=hip sl=0 neck=v nd=.13 rib=1 arm=1|.22|2|0|4|3|Warm the chest and the hands follow, because the body stops holding heat back.
Puffer gilet|mid|u|cc|R|top len=hip sl=0 neck=mandarin zip=1 puff=1 arm=1|.3|0|3|5|2|It leaves the arms free and heats the part that matters most.
Fleece|mid|u|cc|J|top len=hip sl=1 neck=mandarin zip=1 rib=1 loose=1|.4|0|1|5|1|It is spun from polyester, and much of it now comes from old drink bottles.
Blazer|outer|u|-d|W|jacket len=long lap=1 btn=2|.36|4|0|3|1|The first blazers were the blazing red coats of a Cambridge rowing club.
Double-breasted jacket|outer|u|-d|W|jacket len=long lap=2 btn=3 dbl=1|.42|5|0|3|3|Two layers of cloth cross the chest. Sailors wore it for the wind.
Dinner jacket|outer|u|-d|W|jacket len=long lap=3 btn=1 satin=1|.38|5|0|2|3|Shiny lapels were said to let cigar ash slide off.
Tailcoat|outer|u|-d|W|jacket len=long lap=2 btn=0 tails=1 satin=1|.4|5|0|2|5|The front is cut away because gentlemen wore it on horseback.
Sherwani|outer|u|-d|T|top len=knee sl=1 neck=mandarin btn=9 slit=1 gold=1|.45|5|0|3|5|A long court coat of northern India, now mostly seen on grooms.
Trench coat|outer|u|--|R|jacket len=knee lap=2 btn=4 dbl=1 belt=1 epau=1 shut=1|.5|3|4|3|2|Made for officers in the First World War. The shoulder straps held badges of rank.
Overcoat|outer|u|cd|W|jacket len=calf lap=1 btn=3 shut=1|.7|4|2|3|1|Weight is part of the warmth: a heavy hem stops the wind lifting it.
Peacoat|outer|u|c-|W|jacket len=long lap=2 btn=4 dbl=1 shut=1|.6|3|2|4|2|The name probably comes from pij, a Dutch word for coarse wool cloth.
Duffle coat|outer|u|cc|W|jacket len=thigh lap=0 tog=4 hood=1 shut=1|.7|1|2|4|2|You can fasten toggles with gloves on. The cloth was named after Duffel in Belgium.
Puffer coat|outer|u|cc|R|top len=thigh sl=1 neck=mandarin zip=1 puff=1 hood=1 loose=1|.9|0|3|5|2|Eddie Bauer patented quilted down in 1940, after nearly freezing on a fishing trip.
Parka|outer|u|cc|R|top len=thigh sl=1 neck=mandarin zip=1 hood=1 fur=1 loose=1 pock=1|.9|0|4|4|1|Arctic peoples invented it. A fur ruff breaks the wind before it reaches the face.
Raincoat|outer|u|-c|R|top len=thigh sl=1 neck=mandarin btn=5 hood=1 loose=1 pock=1|.3|1|5|3|3|In 1823 Charles Macintosh put rubber between two layers of cloth. It smelled, but it worked.
Denim jacket|outer|u|-c|D|top len=waist sl=1 neck=collar btn=6 pock=2 stitch=1 open=1|.35|0|1|4|2|The V-shaped seams on the chest shape a stiff cloth around a curved body.
Biker jacket|outer|u|-c|L|jacket len=waist lap=2 zipd=1 btn=0 shut=1|.4|1|3|2|5|The zip runs at an angle so it does not dig in when you lean over the handlebars.
Bomber jacket|outer|u|-c|R|top len=waist sl=1 neck=mandarin zip=1 rib=1 loose=1|.45|0|2|4|2|Some had orange linings. A pilot who came down could turn it inside out and be seen.
Varsity jacket|outer|u|-c|K|top len=waist sl=1 neck=mandarin btn=6 rib=1 loose=1 sleeve2=1 letter=1|.45|0|1|4|3|It grew from the letter sweaters given to Harvard baseball players in 1865.
Windbreaker|outer|u|-c|R|top len=hip sl=1 neck=mandarin zip=1 loose=1|.2|0|3|4|2|Stop the wind and a jumper works again. Moving air strips heat from loose knits.
Faux fur coat|outer|w|cd|K|jacket len=thigh lap=0 furry=1 btn=0 shut=1|.8|4|1|4|5|Fur of any kind works the same way: thousands of hairs, and the air held between them.
Lab coat|outer|u|--|C|jacket len=knee lap=1 btn=4 pock=1|.2|2|1|3|2|White was chosen to show stains, not to hide them.
Dressing gown|outer|u|-c|J|jacket len=calf lap=3 btn=0 belt=1 shut=1|.5|0|0|5|4|Technically a coat. Nobody can stop you.
Ankle socks|legs|u|--|K|socks top=.17|.02|0|0|5|1|Feet have around 250,000 sweat glands. Socks give the sweat somewhere to go.
Knee socks|legs|u|--|K|socks top=.46|.06|1|0|4|3|Bands of rib hold them up, so the leg does not need a garter.
Tights|legs|w|c-|J|socks top=.95 thin=1|.1|2|0|3|2|Nylon stockings went on sale across America in 1940. Four million pairs sold in days.
Leg warmers|legs|w|c-|K|socks top=.42 warm=1|.1|0|0|5|4|Dancers wear them because cold muscles tear more easily.
Football socks|legs|u|-c|J|socks top=.46 hoop=1|.07|0|0|4|3|Pulled over shin pads, they stop two teams looking alike from the knee down.
Trainers|feet|u|--|L|shoe toe=round sole=white st=.026 lace=1 side=1|.03|1|1|5|1|Rubber became usable for soles only after vulcanising made it stop melting in the heat.
High-tops|feet|u|-c|L|shoe toe=cap sole=white st=.026 lace=1 shaft=.17|.04|0|1|4|2|Basketball boots from 1917. The tall sides were meant to steady the ankle.
Running shoes|feet|u|-c|R|shoe toe=round sole=wave st=.04 lace=1 side=1|.03|0|1|5|3|The foam squashes and springs back, returning part of each step's energy.
Oxford shoes|feet|u|-d|L|shoe toe=cap sole=dark st=.013 lace=1 heel=.02|.03|5|1|3|1|The flaps that hold the laces are sewn shut at the bottom. That is all that makes it an Oxford.
Brogues|feet|u|--|L|shoe toe=wing sole=dark st=.016 lace=1 heel=.02 holes=1|.04|3|1|3|2|The holes once went right through, to let bog water drain out in Ireland and Scotland.
Loafers|feet|u|--|L|shoe toe=round sole=dark st=.013 band=1 heel=.018|.03|3|1|4|1|No laces, so nothing to come undone.
Chelsea boots|feet|u|--|L|shoe toe=round sole=dark st=.018 shaft=.2 elastic=1 heel=.024|.06|3|3|4|2|Queen Victoria's shoemaker patented the elastic sides in 1851.
Hiking boots|feet|u|-c|L|shoe toe=cap sole=lug st=.036 lace=1 shaft=.2|.07|0|4|4|1|Deep lugs bite into mud. The gaps between them throw it back out.
Wellington boots|feet|u|-c|R|shoe toe=round sole=lug st=.02 shaft=.42 wide=1 plain=1|.06|0|5|2|2|Named after the Duke. His were leather, and the rubber ones came in the 1850s.
Snow boots|feet|u|cc|R|shoe toe=round sole=lug st=.04 shaft=.3 puffs=1 lace=1|.1|0|4|4|2|Air trapped around the foot matters more than thick soles. Tight boots are cold boots.
Cowboy boots|feet|u|--|L|shoe toe=point sole=dark st=.014 shaft=.38 heel=.045 west=1|.06|2|2|3|4|The tall heel stops the foot sliding through a stirrup.
Stiletto heels|feet|w|-d|L|shoe toe=point sole=dark st=.006 heel=.095 thinh=1 low=1|.02|5|0|0|4|The heel tip is so small that it presses harder on the floor than an elephant's foot.
Block heels|feet|w|--|L|shoe toe=round sole=dark st=.01 heel=.06 strap=1 low=1|.02|3|0|3|2|A wider heel spreads the load, so it wobbles less.
Ballet flats|feet|w|--|L|shoe toe=round sole=dark st=.006 low=1 bowt=1|.02|2|0|4|1|Dance shoes with a thicker sole, made for the street in the 1940s.
Sandals|feet|u|h-|L|sandal straps=3 st=.018|.01|1|1|5|2|A pair found in an Oregon cave is about 10,000 years old. The idea needed no improving.
Flip-flops|feet|u|hc|R|sandal thong=1 st=.018|.01|0|2|4|2|The toes grip with every step. That is what tires the feet, and what makes the noise.
Kolhapuri chappals|feet|u|h-|L|sandal kol=1 st=.013|.01|3|0|4|3|Vegetable-tanned leather, stitched with leather cord and no nails. They mould to the wearer.
Juttis|feet|u|-d|T|shoe toe=curl sole=dark st=.007 low=1 gold=1|.02|4|0|3|5|Traditionally there is no left or right. The shoe learns the difference.
Espadrilles|feet|u|h-|C|shoe toe=round sole=rope st=.024 low=1 plain=1|.02|1|0|5|2|The sole is a coil of plant-fibre rope. It is light, cheap and hates rain.
Slippers|feet|u|cc|K|shoe toe=round sole=dark st=.012 low=1 fluffy=1|.04|0|0|5|3|Good to the front gate and not much further.
Roller skates|feet|u|-c|L|shoe toe=cap sole=white st=.02 lace=1 shaft=.19 wheels=1|.05|0|0|2|5|The four-wheeled skate of 1863 could turn when you leaned. Earlier ones went only straight.
Baseball cap|head|u|-c|C|hat kind=cap|.02|0|1|5|1|The stiff peak shades the eyes. Turned round, it shades the neck.
Beanie|head|u|c-|K|hat kind=beanie|.05|0|0|5|1|You do not lose most of your heat through your head. It is about a tenth, much like its share of skin.
Fedora|head|u|--|H|hat kind=fedora|.04|3|2|4|3|Named after a play from 1882, whose heroine wore a hat like it.
Sun hat|head|u|h-|H|hat kind=sun|.03|1|0|5|3|A brim of about 7.5 centimetres shades the face, ears and neck.
Bucket hat|head|u|-c|C|hat kind=bucket|.02|0|2|5|2|Irish farmers and fishermen wore it first. The sloping brim sheds rain.
Beret|head|u|--|H|hat kind=beret|.04|2|0|5|3|Knitted, then felted in hot water until it shrinks and sheds rain.
Flat cap|head|u|c-|W|hat kind=flat|.04|2|1|5|2|A law of 1571 made most English people wear a wool cap on Sundays, to help the wool trade.
Top hat|head|u|-d|H|hat kind=top|.04|5|0|2|5|Its height adds nothing to warmth. It was always about being seen.
Cowboy hat|head|u|--|H|hat kind=cowboy|.04|1|2|4|5|The first famous one, in 1865, was sold as the Boss of the Plains.
Turban|head|u|--|T|hat kind=turban|.08|3|0|4|4|Several metres of cloth, wound fresh each time. The style can tell you where someone is from.
Pheta|head|u|-d|T|hat kind=pheta|.08|5|0|3|5|The Maharashtrian turban of weddings and welcomes, with one end left to fall.
Gandhi cap|head|u|--|C|hat kind=topi|.02|2|0|5|2|White khadi, folded flat to fit a pocket. Mumbai's lunch carriers still wear it.
Flower crown|head|w|h-|T|hat kind=flowers|.01|2|0|4|5|Most cut flowers last a few hours without water. Wear it early.
Headscarf|head|u|--|C|hat kind=scarf|.04|2|1|5|2|A square folded into a triangle. It keeps off sun, dust and wind for almost no weight.
Earmuffs|head|u|cc|K|hat kind=muffs|.03|0|0|5|4|Chester Greenwood of Maine was fifteen when he made his first pair, in 1873.
Ushanka|head|u|cc|K|hat kind=ushanka|.1|1|1|4|4|The flaps tie on top in the open and under the chin in a gale.
Mortarboard|head|u|-d|C|hat kind=mortar|.02|4|0|2|5|Named after the flat board a bricklayer holds.
Round glasses|eyes|u|--|M|specs kind=round|0|3|0|4|2|The simplest lens to grind is a round one, so early glasses were round.
Aviators|eyes|u|--|M|specs kind=aviator dark=1|0|2|0|4|3|The teardrop shape covers the eye even when a pilot looks down at the dials.
Cat-eye glasses|eyes|w|--|M|specs kind=cat|0|3|0|4|4|The upswept corners lift the line of the face.
Chunky frames|eyes|u|--|M|specs kind=chunky|0|2|0|4|2|Moulded plastic let frames get thick, which metal never could without weight.
Sports shades|eyes|u|-c|M|specs kind=sport dark=1|0|0|1|4|4|The lens wraps round to stop wind and grit coming in at the sides.
Ski goggles|eyes|u|cc|M|specs kind=ski dark=1|.02|0|3|3|5|Two lenses with air between them, like a double-glazed window, so they do not fog.
Monocle|eyes|u|-d|M|specs kind=mono|0|5|0|1|5|Held in place by the muscles around the eye, and by confidence.
Necktie|neck|u|-d|C|neck kind=tie|.01|4|0|2|2|Croatian soldiers in Paris wore knotted neckcloths in the 1600s. "Cravat" comes from "Croat".
Bow tie|neck|u|-d|C|neck kind=bow|.01|5|0|2|4|It is tied with the same knot as your shoelaces.
Winter scarf|neck|u|c-|K|neck kind=scarf|.12|1|0|5|2|Two turns trap a pocket of air. One tight turn does not.
Neckerchief|neck|u|--|C|neck kind=kerchief|.02|2|0|5|3|Cowhands pulled it up over the nose when the herd raised dust.
Pearls|neck|w|-d|M|neck kind=pearls|0|5|0|4|2|An oyster coats a speck of grit in thin layers. Light bounces between them, and that is the glow.
Chain|neck|u|--|M|neck kind=chain|0|2|0|4|3|Links let a hard metal move like cloth.
Flower garland|neck|u|h-|T|neck kind=garland|.01|3|0|4|5|Marigolds are used because they are cheap, bright and last a day in the heat.
Bolo tie|neck|u|--|L|neck kind=bolo|0|3|0|4|4|It is the official neckwear of the state of Arizona.
Bead necklace|neck|w|--|M|neck kind=beads|0|2|0|4|4|Shell beads more than 100,000 years old have been found. Jewellery is older than writing by far.
Belt|waist|u|--|L|waist kind=belt|.01|2|0|4|1|It splits a figure in two. Match it to the trousers and the split disappears.
Cummerbund|waist|u|-d|C|waist kind=cummer|.03|5|0|3|3|From the Persian and Hindi kamarband. The pleats face up and were handy for theatre tickets.
Obi sash|waist|u|--|T|waist kind=obi|.05|3|0|2|5|A formal one is over four metres long and is tied at the back.
Chain belt|waist|w|--|M|waist kind=chainb|0|3|0|4|4|Weight at the hip makes a loose dress hang straighter.
Bum bag|waist|u|-c|R|waist kind=bum|.01|0|1|5|3|Skiers wore it so they would not fall on a rucksack.
Tool belt|waist|u|-c|L|waist kind=tool|.02|0|1|2|4|The weight sits on the hips, where the skeleton can take it.
Leather gloves|hands|u|c-|L|glove kind=glove|.05|3|2|4|1|Fingers are nearly all surface, so they lose heat faster than any other part.
Mittens|hands|u|cc|K|glove kind=mitten|.07|0|1|4|3|Fingers together share their warmth. That is why mittens beat gloves.
Opera gloves|hands|w|-d|C|glove kind=opera|.05|5|0|1|5|Small buttons at the wrist free the hand at dinner without taking the glove off.
Wristwatch|hands|u|--|L|glove kind=watch|0|3|1|4|1|Men thought it was jewellery, until soldiers needed both hands free in the First World War.
Glass bangles|hands|w|--|M|glove kind=bangles|0|3|0|3|4|Most of India's come from one city, Firozabad. They are worn in sets so that they ring.
Fingerless gloves|hands|u|-c|K|glove kind=fless|.04|0|0|5|3|Warm palms, working fingertips. Market traders have always known.
Cuff bracelet|hands|u|--|M|glove kind=cuff|0|3|0|4|3|Open at the back, so it springs on over the wrist.
Tote bag|carry|u|--|C|bag kind=tote|0|1|1|4|2|Heavy cotton needs many uses to beat a plastic bag. So use it for years.
Backpack|carry|u|-c|R|bag kind=pack|.03|0|3|5|2|Two straps keep the load over the spine instead of pulling one shoulder down.
Handbag|carry|w|--|L|bag kind=hand|0|4|1|3|2|It took over when dresses lost their hidden pockets.
Briefcase|carry|u|-d|L|bag kind=brief|0|5|1|2|1|A brief is a lawyer's summary. The case was for carrying it.
Umbrella|carry|u|--|R|bag kind=brolly|0|3|5|3|3|The word means little shadow. It was for sun long before it was for rain.
Satchel|carry|u|--|L|bag kind=satchel|0|2|2|4|2|Worn across the body, it leaves both hands free.
Clutch|carry|w|-d|L|bag kind=clutch|0|5|0|2|3|Room for a phone, a key and nothing else. That is the point.
Jhola|carry|u|h-|T|bag kind=jhola|0|1|0|5|3|A cloth shoulder bag, long linked with Indian students, poets and journalists.
Suitcase|carry|u|--|L|bag kind=case|0|2|2|2|3|A suitcase with wheels was patented in 1972, three years after people walked on the Moon.
Walking stick|carry|u|--|M|bag kind=stick|0|4|0|4|4|Hold it in the hand opposite the sore leg.
Bouquet|carry|u|--|T|bag kind=flowers|0|4|0|4|5|Cut the stems at an angle, so they cannot sit flat and block the water.
Shawl|drape|u|c-|T|drape kind=shawl|.25|3|0|5|2|Pashmina fibres are about a fifth as thick as a human hair.
Dupatta|drape|w|--|T|drape kind=dupatta|.08|3|0|4|3|About two and a half metres of light cloth that is veil, scarf and sun shade in one.
Poncho|drape|u|cc|K|drape kind=poncho|.45|0|2|5|4|A blanket with a hole in it, from the Andes. Nothing to fasten and nothing to outgrow.
Cape|drape|u|cd|W|drape kind=cape|.5|5|2|3|5|A cape needs no armholes, so one size fits nearly everyone.
Silk stole|drape|w|-d|C|drape kind=stole|.06|5|0|4|3|Silk feels cool at first touch and warm soon after.
Enamel badge|pin|u|--|M|pin kind=enamel|0|1|0|5|2|Powdered glass, melted onto metal in a furnace.
Brooch|pin|u|--|M|pin kind=brooch|0|4|0|4|3|Before buttons, a pin like this was how you closed your clothes.
Buttonhole flower|pin|u|--|T|pin kind=flower|0|4|0|5|3|The slit in a jacket lapel once met a button on the other side. Now it holds a stem.
Safety pin|pin|u|--|M|pin kind=safety|0|0|0|4|3|Walter Hunt invented it in 1849 to pay a debt, and sold the patent for a few hundred dollars.
Rosette|pin|u|--|C|pin kind=rosette|0|1|0|4|4|First prize for getting dressed.
Feather|pin|u|--|H|pin kind=feather|0|2|0|5|4|A feather is made of keratin, from the same family of protein as your fingernails.
Name tag|pin|u|--|M|pin kind=tag|0|1|0|4|1|People remember a name better when they can read it as well as hear it.
Medal|pin|u|--|M|pin kind=medal|0|4|0|3|4|Worn on the left, over the heart.
Sew-on patch|pin|u|--|D|pin kind=patch|0|0|0|5|3|It started as a way to hide a hole. Now people patch clothes that have none.
Button badge|pin|u|--|M|pin kind=button|0|0|0|5|3|Patented in 1896, just in time for an American election.
`;

export const LEN = { crop: 1.13, waist: 1.03, hip: .93, long: .84, mini: .72, thigh: .70, knee: .5, calf: .32, midi: .34, ankle: .13, floor: .03 };
function parseShape(s) {
  const [kind, ...rest] = s.trim().split(/\s+/), o = { kind };
  for (const r of rest) { const [k, v] = r.split('='); o[k] = k === 'kind' ? v : v === undefined ? 1 : (/^-?\.?\d/.test(v) ? parseFloat(v) : v); if (k === 'kind') { o.kind = kind; o.sub = v; } }
  return o;
}
const rowIx = Object.fromEntries(ROWS.map((r, i) => [r.id, i]));
export const GARMENTS = RAW.trim().split('\n').map((line, id) => {
  const c = line.split('|'); if (c.length !== 12) throw new Error('Wardrobe line has ' + c.length + ' columns: ' + line);
  const [name, row, rack, ax, group, shape, clo, dressy, rain, comfort, bold, note] = c, g = GROUPS[group];
  if (!(row in rowIx) || !g || !/^[-hc][-dc]$/.test(ax)) throw new Error('Bad line: ' + line);
  return { id, name, row: rowIx[row], rack, w: '-hc'.indexOf(ax[0]), f: '-dc'.indexOf(ax[1]), group, shape: parseShape(shape), clo: +clo, dressy: +dressy, rain: +rain, comfort: +comfort, bold: +bold, note, forms: g.pat.length * g.fab.length * g.fit.length };
});
