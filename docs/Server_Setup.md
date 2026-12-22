# Hilbert's Wardrobe: Putting It on a Server

Upload the **contents of the `web/` folder** to any folder on your server. That is the whole job.

| Question | Answer |
|---|---|
| What does the server need? | Only to hand out files. No Node, PHP or database. |
| How big is it? | 14 files, about 1.25 MB. A first visit downloads about 0.8 MB, or less if the browser already has part of it. |
| Any web address? | Yes: `example.com/`, `example.com/wardrobe/` or `wardrobe.example.com`. All links inside are relative. |
| Is HTTPS needed? | To play, no. To install it as an app or play offline, yes. |
| Does it send anything out? | No. No accounts, no trackers, and no requests to other sites. Saved outfits stay in the visitor's own browser. |

---

## 1. Try it on your own phone first

With the phone and the Mac on the same Wi-Fi, run this in Terminal from this folder:

```
cd web
python3 -m http.server 8000
```

Then open `http://<your Mac's IP address>:8000` on the phone. The IP address is in System Settings, Wi-Fi, Details. Installing and offline play stay off here, because this address is not HTTPS.

## 2. Copy it up

```
scp -r web/. you@your-server:/var/www/games/wardrobe/
```

Create the folder on the server first. The examples below assume the address `https://example.com/games/wardrobe/`.

## 3. Server settings

The game runs on default settings. These make repeat visits faster, make updates arrive at once, and block outside code.

### Caddy

HTTPS is automatic.

```
example.com {
	root * /var/www
	encode zstd gzip

	header /games/* {
		X-Content-Type-Options "nosniff"
		Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'"
	}
	@pages {
		path /games/*
		not path /games/*/assets/*
	}
	header @pages Cache-Control "no-cache"
	@assets path /games/*/assets/*
	header @assets Cache-Control "public, max-age=31536000, immutable"
	@manifest path *.webmanifest
	header @manifest Content-Type "application/manifest+json"

	file_server
}
```

### nginx

Put this inside your existing HTTPS `server { }` block, where `root` is `/var/www`.

```
gzip on;
gzip_types text/css text/javascript application/javascript application/manifest+json image/svg+xml;

location /games/ {
    index index.html;
    add_header Cache-Control "no-cache";
    add_header X-Content-Type-Options "nosniff";
    add_header Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'";

    location ~ \.webmanifest$ {
        types { }
        default_type application/manifest+json;
        add_header Cache-Control "no-cache";
    }
    location ~ /assets/ {
        add_header Cache-Control "public, max-age=31536000, immutable";
        add_header X-Content-Type-Options "nosniff";
    }
}
```

| Setting | Why |
|---|---|
| Long cache for `assets/` | These file names change with every build, so an old copy is never wrong |
| No cache for the page and `sw.js` | Visitors get a new version on their next visit |
| Content-Security-Policy | The browser refuses any code or connection that is not from your site |

The settings were run on Caddy 2.10.2 and nginx 1.24.0 over HTTPS, with a test certificate. Both games loaded and played.

## 4. Check that it worked

| Do this | You should see |
|---|---|
| Open the address without the last slash | It adds the slash, then the game opens |
| Reload once, turn on flight mode, open it again | It still plays |
| iPhone: Share, Add to Home Screen | The game's own icon, opening full screen |
| Android: menu, Install app | The same |
| Finish an outfit and choose "Send a link" | The link opens the same outfit on another phone |

## 5. Show a picture when the link is shared

Chat apps need the full web address of the preview picture. Build once with your address, then upload `web/` again:

```
cd source
npm install
node build.mjs --site https://example.com/games/wardrobe/
```

## 6. Updating later

1. Change the source and run `node build.mjs` in `source/`.
2. Upload the new `web/`. Files in `assets/` get new names, so old ones can be deleted.
3. Do not rename `sw.js` or `index.html`.

## Good to know

- Saved outfits belong to one web address in one browser. Those saved in the double-click copy do not move to the website. Note a ticket number, and it opens the same outfit anywhere.
- Hilbert's Kitchen and Hilbert's Wardrobe can share one domain. Each keeps its own saves and offline copy.
