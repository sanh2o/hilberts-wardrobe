# Adding Garments, Colours and Cloths

**Before you start:** any change to these lists renumbers the tickets. Copy the folder if you have saved favourites.

## Add a garment

Add one line to the list in `source/data_wardrobe.js`:

```
Name | row | rack | weather+dress | cloth group | shape | clo | dressy | rain | comfort | bold | fact
Jeans|bottom|u|-c|D|pants leg=straight pock=1 stitch=1|.25|1|1|4|1|Indigo coats the outside of each yarn and leaves the core white.
```

| Column | Values |
|---|---|
| row | one, top, bottom, mid, outer, feet, legs, head, eyes, neck, waist, hands, carry, drape, pin |
| rack | u everyone, m menswear, w womenswear |
| weather+dress | Two letters. First: h hot only, c cold only, - any. Second: d dressy only, c casual only, - any |
| cloth group | C cloth, T festive textile, K knit, J jersey, D denim, W tailoring, R rain and sport, L leather, H hats, M metal |
| shape | Copy the shape from a similar garment and change the numbers |
| clo | How warm it is. A business suit is about 1 clo in total |
| scores | 0 to 5 each |

### Common shape settings

| Setting | Meaning |
|---|---|
| `len` | Hem: crop, waist, hip, thigh, knee, calf, ankle, floor |
| `sl` | Sleeve length. 0 none, .27 short, 1 full |
| `neck` | crew, collar, camp, v, scoop, boat, turtle, mandarin, strap, off |
| `flare`, `folds`, `tiers` | How wide, how many folds, how many layers |
| `leg` | straight, slim, skinny, wide, flare, loose, jogger, shorts, palazzo, churidar, patiala, dhoti |
| `lap` | Lapel: 1 notch, 2 peak, 3 shawl |

## Add a colour, pattern or cloth

| To add | Where |
|---|---|
| A colour | `COLOURS` in `source/data_wardrobe.js`: a name and a hex value. The first 12 are neutrals. |
| A pattern to a cloth group | The `pat` list of that group. The name must be one that `source/cloth.js` knows. |
| A new pattern | One line in the `weave` function of `source/cloth.js`, plus its name in `PAT` |

## Rebuild and test

```
cd source
npm install
node build.mjs
cd ..
node tests/engine_test.mjs
```

`models_test.mjs` needs the `three` package where Node can find it, and `playthrough_test.mjs` needs `playwright-core` and Chrome.
