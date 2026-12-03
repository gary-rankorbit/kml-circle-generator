# Rank Orbit · KML Generator

Private, password-protected multi-circle KML / Excel generator.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | **Deploy this.** Password screen + the encrypted tool (AES-256-GCM). |
| `assets/` | **Deploy this.** Rank Orbit logos. |
| `.htaccess` | Optional (Apache hosting): sends a `noindex` header to search engines. |
| `src/app.html` | Editable source of the tool (not encrypted, do not upload). |
| `src/lock.html` | Source of the password screen. |
| `build.mjs` | Encrypts `src/app.html` into `index.html`. |

## Change the password / rebuild after editing

Requires Node.js 18+.

```bash
KML_PASSWORD='your-new-password' node build.mjs
```

Then upload the new `index.html`. Anyone who chose "Remember on this device"
will be asked for the password again.

## Search engines

Every page has `<meta name="robots" content="noindex, nofollow, …">`, and
`.htaccess` adds the same `X-Robots-Tag` header on Apache. There is deliberately
no `robots.txt` block, because that would stop Google from seeing the noindex tag.
