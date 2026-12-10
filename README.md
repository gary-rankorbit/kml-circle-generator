# Rank Orbit · Geo Tools

Private, password-protected geo tools. Opening the link shows two options:

- **GEO Fencing**: multi-circle KML / Excel generator (`fencing.html`)
- **GEO Tagging**: geo pins KML generator (`tagging.html`)

One password unlocks all pages.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | **Deploy this.** Password screen + tool chooser (encrypted, AES-256-GCM). |
| `fencing.html` | **Deploy this.** GEO Fencing tool (encrypted). |
| `tagging.html` | **Deploy this.** GEO Tagging tool (encrypted). |
| `assets/` | **Deploy this.** Rank Orbit logos. |
| `.htaccess` | Optional (Apache hosting): sends a `noindex` header to search engines. |
| `src/home.html` | Source of the chooser page (not encrypted, do not upload). |
| `src/fencing.html` | Source of GEO Fencing (not encrypted, do not upload). |
| `src/tagging.html` | Source of GEO Tagging (not encrypted, do not upload). |
| `src/lock.html` | Source of the password screen. |
| `build.mjs` | Encrypts the `src/` pages into `index.html`, `fencing.html` and `tagging.html`. |

## Change the password / rebuild after editing

Requires Node.js 18+.

```bash
KML_PASSWORD='your-new-password' node build.mjs
```

Then upload the new `index.html`, `fencing.html` and `tagging.html`. Anyone who chose "Remember on this device"
will be asked for the password again.

## Search engines

Every page has `<meta name="robots" content="noindex, nofollow, …">`, and
`.htaccess` adds the same `X-Robots-Tag` header on Apache. There is deliberately
no `robots.txt` block, because that would stop Google from seeing the noindex tag.
