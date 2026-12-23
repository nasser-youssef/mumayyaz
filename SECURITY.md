# Security notes

## Hosting model
GitHub Pages serves static files. There is no server, no database, no session, and no code running on the host. Nothing on this page stores or transmits visitor input.

## What the page does with data
- No analytics, no trackers, no third-party scripts, no external fonts, no CDN. Every asset is served from this repository.
- No cookies, no localStorage, no fingerprinting.
- The contact form never sends anything over the network. On submit, it builds a `mailto:` URL with `encodeURIComponent` on every field and hands it to the visitor's mail client. The visitor sends the message themselves, from their own account. The page cannot see whether they did.
- No secrets, keys or tokens exist in this repository.

## Content Security Policy
`index.html` carries a CSP in a `<meta>` tag (GitHub Pages cannot set response headers):

```
default-src 'none'; img-src 'self' data:; media-src 'self';
style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline';
font-src 'self'; connect-src 'none'; form-action 'none';
base-uri 'none'; frame-ancestors 'none'
```

`connect-src 'none'` means the page cannot make network requests even if a script tried. `form-action 'none'` means no form can post anywhere. `base-uri 'none'` blocks base-tag hijacking.

`'unsafe-inline'` is required because the page is a single file with inline style and script and no build step. A stricter policy (hashes or nonces) needs control of response headers, which GitHub Pages does not offer. If this ever moves to Netlify, Cloudflare Pages or a real server, move the policy to a header, drop `'unsafe-inline'`, and serve `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `Permissions-Policy` and HSTS there.

## If you want stored submissions later
A static host cannot store anything. Options, cheapest first:
1. A form service (Formspree, Basin, Netlify Forms) - a hosted endpoint, one line of config, no server of your own.
2. A small serverless function (Cloudflare Worker, Netlify/Vercel function) that receives the POST and writes to email or a database. Needs spam protection (honeypot plus a captcha or rate limit).
3. Your own endpoint on a VPS or PaaS with a database. That is a real backend: it needs HTTPS, rate limiting, input validation, spam control and a retention policy.

Whichever you pick, the form gets a `method="post" action="..."`, the CSP `form-action` and `connect-src` must allow that origin, and the visitor must be told what happens to their data.
