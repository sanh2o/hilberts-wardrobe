# Hilbert's Wardrobe

**Play live:** https://sanh2o.github.io/hilberts-wardrobe/

An endless cloakroom of lit alcoves, each holding something to wear. Pick a piece, see it on a figure in the mirror, and walk right until the curtain opens on a finished 3D outfit.

Every outfit has a single exact **ticket number** (up to 300 digits) that deterministically rebuilds the garments, colours, patterns, cloths, and cuts — no outfit database and no image sprites.

## By the numbers (v1.1)

- **189 garments**, **48 colours**, procedural cloth patterns, weaves, and shine
- **5-piece outfits:** 11.7 octillion (all), 10.6 octillion (womenswear), 2.35 octillion (menswear)
- **Zero-dependency client-side WebGL app:** 14 files (~1.25 MB), offline-capable PWA over HTTPS

## Controls

- Drag, scroll, or arrow keys to move along the wall (each row is a garment slot)
- `Space` spins to a random alcove; `Enter` or click puts it on and walks right
- `Backspace` goes back; `1`–`4` + `←`/`→` adjusts dials; `P` opens Five Paths; `/` searches

## Rebuild from source

```bash
cd source
npm install
node build.mjs --site https://sanh2o.github.io/hilberts-wardrobe/
```

Outputs `Hilberts_Wardrobe.html` (single self-contained offline file) and `web/` (hosted site).

## Run tests

```bash
node tests/engine_test.mjs
node tests/models_test.mjs
```

See [00_Master_Index.md](00_Master_Index.md) and [docs/Game_Design_Document.md](docs/Game_Design_Document.md) for full design and verification notes.

## License

MIT License (see `LICENSE`).
